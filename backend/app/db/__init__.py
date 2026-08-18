"""
TECHREEL AI — Database and pgvector configuration.
Exposes database session helpers and registers pgvector extension hook.
"""
from sqlalchemy import event, text
from sqlalchemy.orm import DeclarativeBase

from app.database import Base, AsyncSessionLocal, engine, get_db


@event.listens_for(Base.metadata, "before_create")
def create_pgvector_extension(target, connection, **kw) -> None:
    """Auto-create pgvector extension on table creation."""
    connection.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))


__all__ = [
    "Base",
    "engine",
    "AsyncSessionLocal",
    "get_db",
    "create_pgvector_extension",
]
