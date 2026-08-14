import os
import time
import uuid
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, HttpUrl
from sqlalchemy import text
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import URL
from .observability import RateLimiter, configure_logging
from .utils import generate_short_id


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DIST_DIRECTORY = PROJECT_ROOT / "dist"
Base.metadata.create_all(bind=engine)
logger = configure_logging()
rate_limiter = RateLimiter(
    requests=int(os.getenv("RATE_LIMIT_REQUESTS", "20")),
    window_seconds=int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60")),
)

app = FastAPI(
    title="ShortURL API",
    description="API para crear y resolver enlaces cortos.",
    version="1.0.0",
)

allowed_origins = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def production_controls(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))[:64]
    started_at = time.perf_counter()

    if request.method == "POST" and request.url.path == "/api/shorten":
        client = request.client.host if request.client else "unknown"
        allowed, retry_after = rate_limiter.check(client)
        if not allowed:
            response = JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"detail": "Demasiadas solicitudes. Inténtalo nuevamente en unos segundos."},
                headers={"Retry-After": str(retry_after)},
            )
        else:
            response = await call_next(request)
    else:
        response = await call_next(request)

    duration_ms = round((time.perf_counter() - started_at) * 1000, 2)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    logger.info(
        "request_completed",
        extra={
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "status": response.status_code,
            "duration_ms": duration_ms,
        },
    )
    return response


class URLRequest(BaseModel):
    original_url: HttpUrl


class URLResponse(BaseModel):
    short_url: str
    original_url: str


@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}


@app.post("/api/shorten", response_model=URLResponse, status_code=status.HTTP_201_CREATED)
def shorten_url(payload: URLRequest, request: Request, db: Session = Depends(get_db)):
    original_url = str(payload.original_url)
    existing_url = db.query(URL).filter(URL.original_url == original_url).first()

    if existing_url:
        short_url = request.url_for("redirect_url", short_id=existing_url.short_id)
        return URLResponse(short_url=str(short_url), original_url=original_url)

    for _ in range(5):
        short_id = generate_short_id()
        if not db.query(URL).filter(URL.short_id == short_id).first():
            break
    else:
        raise HTTPException(status_code=503, detail="No fue posible generar un enlace único.")

    new_url = URL(original_url=original_url, short_id=short_id)
    db.add(new_url)
    db.commit()
    db.refresh(new_url)

    short_url = request.url_for("redirect_url", short_id=new_url.short_id)
    return URLResponse(short_url=str(short_url), original_url=original_url)


@app.get("/r/{short_id}", name="redirect_url")
def redirect_url(short_id: str, db: Session = Depends(get_db)):
    url_entry = db.query(URL).filter(URL.short_id == short_id).first()
    if not url_entry:
        raise HTTPException(status_code=404, detail="El enlace solicitado no existe.")
    return RedirectResponse(url=url_entry.original_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)


if (DIST_DIRECTORY / "assets").exists():
    app.mount("/assets", StaticFiles(directory=DIST_DIRECTORY / "assets"), name="assets")


@app.get("/", include_in_schema=False)
def serve_frontend():
    index_file = DIST_DIRECTORY / "index.html"
    if not index_file.exists():
        raise HTTPException(
            status_code=503,
            detail="Frontend no compilado. Ejecuta `npm run build`.",
        )
    return FileResponse(index_file)


@app.get("/favicon.svg", include_in_schema=False)
def serve_favicon():
    favicon_file = DIST_DIRECTORY / "favicon.svg"
    if not favicon_file.exists():
        raise HTTPException(status_code=404, detail="Favicon no disponible.")
    return FileResponse(favicon_file, media_type="image/svg+xml")
