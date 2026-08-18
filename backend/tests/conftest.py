"""
Test fixtures and shared configuration.
Uses a dedicated test .env so secrets are NEVER hardcoded.
"""
import os
import uuid
from datetime import datetime, timezone
from collections.abc import AsyncGenerator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event, text
from sqlalchemy.orm import sessionmaker

# Set test environment BEFORE importing app
os.environ.setdefault("APP_ENV", "development")
os.environ.setdefault("APP_DEBUG", "true")
os.environ.setdefault("APP_SECRET_KEY", "test-secret-key-that-is-at-least-32-characters-long")
os.environ.setdefault("POSTGRES_USER", "techreel_test_user")
os.environ.setdefault("POSTGRES_PASSWORD", "test-password")
os.environ.setdefault("POSTGRES_DB", "techreel_test")
os.environ.setdefault("CORS_ORIGINS_RAW", "http://localhost:5173")

# Import Base and models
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


@pytest.fixture(scope="session")
def client():
    """
    Synchronous TestClient for FastAPI.
    """
    from app.config import get_settings
    get_settings.cache_clear()

    from app.main import create_app
    app = create_app()

    with TestClient(app, raise_server_exceptions=True) as c:
        yield c


# ── SQLite Test Engine & DB Session ───────────────────────────────────────────
TEST_DB_URL = "sqlite:///:memory:"


@pytest.fixture
def sync_engine():
    """Create a test engine with all tables (function-scoped for isolation)."""
    engine = create_engine(TEST_DB_URL, echo=False)

    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session(sync_engine):
    """Create a fresh database session for each test, rolled back after."""
    connection = sync_engine.connect()
    transaction = connection.begin()
    session = sessionmaker(bind=connection)()

    yield session

    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture
def db_session_factory(sync_engine):
    """Provides a session factory for tests that need multiple sessions."""
    return sessionmaker(bind=sync_engine)


# ── Helper Fixtures ───────────────────────────────────────────────────────────
@pytest.fixture
def sample_user():
    """Create a sample User instance."""
    return User(
        id=uuid.uuid4(),
        email="test_student@techreel.test",
        display_name="Test Student",
        role="student",
    )


@pytest.fixture
def sample_admin():
    """Create a sample admin User instance."""
    return User(
        id=uuid.uuid4(),
        email="test_admin@techreel.test",
        display_name="Test Admin",
        role="admin",
    )


@pytest.fixture
def sample_reel():
    """Create a sample Reel instance."""
    return Reel(
        id=uuid.uuid4(),
        title="Understanding Neural Networks",
        description="A beginner-friendly overview of neural network architectures.",
        transcript="Today we're going to learn about neural networks...",
        category="AI",
        difficulty="Beginner",
        quality_score=0.85,
        hype_score=0.3,
        is_demo_data=False,
    )


@pytest.fixture
def sample_demo_reel():
    """Create a sample demo Reel instance."""
    return Reel(
        id=uuid.uuid4(),
        title="Demo: Java Collections",
        description="Demo data — Java collections framework overview.",
        transcript="Welcome to this demo about Java collections...",
        category="Java",
        difficulty="Intermediate",
        quality_score=0.7,
        hype_score=0.2,
        is_demo_data=True,
    )
