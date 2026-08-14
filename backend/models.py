from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Integer, String, text

from .database import Base


class URL(Base):
    __tablename__ = "urls"

    id = Column(Integer, primary_key=True, index=True)
    original_url = Column(String(2048), unique=True, nullable=False, index=True)
    short_id = Column(String(10), unique=True, nullable=False, index=True)
    visit_count = Column(Integer, nullable=False, default=0, server_default="0")
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=text("CURRENT_TIMESTAMP"),
    )
