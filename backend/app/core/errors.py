"""
TECHREEL AI — Centralized Error Handling
All application errors flow through AppError for consistent API responses.
Internal details are never exposed to clients.
"""
from typing import Any


class AppError(Exception):
    """
    Base application error.
    Raised anywhere in the service layer; caught by the global exception handler
    in main.py and serialized into a standard error response.
    """

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 400,
        details: list[dict[str, Any]] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or []


class NotFoundError(AppError):
    def __init__(self, resource: str, resource_id: str | None = None) -> None:
        msg = f"{resource} not found"
        if resource_id:
            msg = f"{resource} '{resource_id}' not found"
        super().__init__(code="NOT_FOUND", message=msg, status_code=404)


class UnauthorizedError(AppError):
    def __init__(self, message: str = "Authentication required.") -> None:
        super().__init__(code="UNAUTHORIZED", message=message, status_code=401)


class ForbiddenError(AppError):
    def __init__(self, message: str = "Insufficient permissions.") -> None:
        super().__init__(code="FORBIDDEN", message=message, status_code=403)


class ValidationError(AppError):
    def __init__(self, message: str, details: list[dict[str, Any]] | None = None) -> None:
        super().__init__(
            code="VALIDATION_ERROR",
            message=message,
            status_code=422,
            details=details,
        )


class ConflictError(AppError):
    def __init__(self, message: str) -> None:
        super().__init__(code="CONFLICT", message=message, status_code=409)


class ServiceUnavailableError(AppError):
    def __init__(self, service: str) -> None:
        super().__init__(
            code="SERVICE_UNAVAILABLE",
            message=f"Service '{service}' is currently unavailable.",
            status_code=503,
        )
