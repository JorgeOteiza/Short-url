import os
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, HttpUrl
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import URL
from .utils import generate_short_id


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DIST_DIRECTORY = PROJECT_ROOT / "dist"
Base.metadata.create_all(bind=engine)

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


class URLRequest(BaseModel):
    original_url: HttpUrl


class URLResponse(BaseModel):
    short_url: str
    original_url: str


@app.get("/api/health")
def health_check():
    return {"status": "ok"}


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
