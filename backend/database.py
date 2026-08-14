import os
from pathlib import Path

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATABASE = PROJECT_ROOT / "data" / "shorturl.db"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DATABASE.as_posix()}")

engine_options = {"pool_pre_ping": True}

if DATABASE_URL.startswith("sqlite"):
    DEFAULT_DATABASE.parent.mkdir(parents=True, exist_ok=True)
    engine_options["connect_args"] = {"check_same_thread": False}
else:
    engine_options["pool_recycle"] = 300

engine = create_engine(DATABASE_URL, **engine_options)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def ensure_schema():
    """Create the database and apply the small additive migrations used by the app."""
    Base.metadata.create_all(bind=engine)
    columns = {column["name"] for column in inspect(engine).get_columns("urls")}

    with engine.begin() as connection:
        if "visit_count" not in columns:
            connection.execute(
                text("ALTER TABLE urls ADD COLUMN visit_count INTEGER NOT NULL DEFAULT 0")
            )
        if "created_at" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE urls ADD COLUMN created_at TIMESTAMP "
                    "NOT NULL DEFAULT CURRENT_TIMESTAMP"
                )
            )
        connection.execute(
            text(
                "CREATE UNIQUE INDEX IF NOT EXISTS "
                "ix_urls_original_url_unique ON urls (original_url)"
            )
        )


def get_db():
    database = SessionLocal()
    try:
        yield database
    finally:
        database.close()
