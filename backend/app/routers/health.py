"""
TECHREEL AI — Health Router
GET /api/v1/health — public, no auth required.
"""
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health check",
    description="Returns service health status. No authentication required.",
)
async def health_check() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="techreel-api",
        version="1.0.0",
    )
