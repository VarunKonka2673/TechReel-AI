"""
Alembic environment configuration.
Reads DATABASE_URL from environment — never hardcoded.
"""
import os
import sys
from logging.config import fileConfig
from pathlib import Path

from alembic import context
from sqlalchemy import engine_from_config, pool

# Add backend root to path so we can import app
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.config import get_settings
from app.database import Base
from app.models import (
    User,
    Reel,
    ReelEmbedding,
    Interaction,
    Interest,
    Recommendation,
    AuditLog,
    ChangeEvent,
)

# Alembic Config object
config = context.config

# Interpret the config file for Python logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Set target metadata from our ORM Base
target_metadata = Base.metadata


def get_url() -> str:
    """Load database URL from settings — never from alembic.ini."""
    settings = get_settings()
    return settings.database_url_sync


def run_migrations_offline() -> None:
    url = get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    configuration = config.get_section(config.config_ini_section, {})
    configuration["sqlalchemy.url"] = get_url()
    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
