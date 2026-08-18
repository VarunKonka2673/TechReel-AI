"""
Tests for centralized error handling — AppError subclasses and HTTP responses.
"""
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.errors import (
    AppError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
    UnauthorizedError,
    ValidationError,
)
from app.main import create_app


def _make_error_client(exc: Exception) -> TestClient:
    """Helper: create a test app with a route that raises the given exception."""
    import os
    from app.config import get_settings
    get_settings.cache_clear()
    app = create_app()

    @app.get("/test-error")
    async def raise_error():
        raise exc

    return TestClient(app, raise_server_exceptions=False)


def test_not_found_error():
    client = _make_error_client(NotFoundError("Reel", "abc-123"))
    response = client.get("/test-error")
    assert response.status_code == 404
    data = response.json()
    assert data["error"]["code"] == "NOT_FOUND"
    assert "abc-123" in data["error"]["message"]


def test_unauthorized_error():
    client = _make_error_client(UnauthorizedError())
    response = client.get("/test-error")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "UNAUTHORIZED"


def test_forbidden_error():
    client = _make_error_client(ForbiddenError())
    response = client.get("/test-error")
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "FORBIDDEN"


def test_conflict_error():
    client = _make_error_client(ConflictError("Resource already exists."))
    response = client.get("/test-error")
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "CONFLICT"


def test_validation_error():
    client = _make_error_client(ValidationError("Bad input"))
    response = client.get("/test-error")
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_unhandled_exception_returns_500():
    """Unhandled exceptions must return 500 without exposing internals."""
    client = _make_error_client(RuntimeError("This is a secret internal error"))
    response = client.get("/test-error")
    assert response.status_code == 500
    data = response.json()
    assert data["error"]["code"] == "INTERNAL_ERROR"
    # The internal error message must NOT be exposed
    assert "This is a secret internal error" not in data["error"]["message"]


def test_app_error_structure():
    """AppError must have code, message, status_code attributes."""
    err = AppError(code="TEST_ERROR", message="Test message", status_code=400)
    assert err.code == "TEST_ERROR"
    assert err.message == "Test message"
    assert err.status_code == 400
