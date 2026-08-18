"""
TECHREEL AI — Centralized Configuration
All settings are loaded exclusively from environment variables.
Secrets are NEVER hardcoded. Configuration is validated at startup.
"""
from functools import lru_cache
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Application ───────────────────────────────────────────────────────────
    app_env: Literal["development", "staging", "production"] = "development"
    app_debug: bool = False
    app_version: str = "1.0.0"
    app_secret_key: str  # Required — no default

    # ── Database ──────────────────────────────────────────────────────────────
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    postgres_db: str = "techreel"
    postgres_user: str  # Required — no default
    postgres_password: str  # Required — no default

    # ── pgvector ──────────────────────────────────────────────────────────────
    pgvector_dimensions: int = 384

    # ── Firebase ─────────────────────────────────────────────────────────────
    firebase_project_id: str = ""
    firebase_service_account_path: str = ""

    # ── CORS ──────────────────────────────────────────────────────────────────
    cors_origins_raw: str = "http://localhost:5173,http://localhost:3000"

    @property
    def cors_origins(self) -> list[str]:
        origins = [o.strip() for o in self.cors_origins_raw.split(",") if o.strip()]
        return origins

    # ── ML ────────────────────────────────────────────────────────────────────
    ml_model_name: str = "all-MiniLM-L6-v2"
    ml_similarity_threshold: float = 0.65
    ml_hype_threshold: float = 0.70
    ml_max_recommendations: int = 8
    ml_embedding_batch_size: int = 32

    # ── Logging ───────────────────────────────────────────────────────────────
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"
    log_format: Literal["json", "text"] = "json"

    # ── Rate Limiting ─────────────────────────────────────────────────────────
    rate_limit_per_minute: int = 60

    # ── Computed ──────────────────────────────────────────────────────────────
    @property
    def database_url(self) -> str:
        return (
            f"postgresql+asyncpg://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    @property
    def database_url_sync(self) -> str:
        """Synchronous URL used by Alembic migrations."""
        return (
            f"postgresql+psycopg2://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    # ── Validators ────────────────────────────────────────────────────────────
    @field_validator("app_secret_key")
    @classmethod
    def secret_key_must_not_be_empty(cls, v: str) -> str:
        if not v or len(v) < 32:
            raise ValueError(
                "APP_SECRET_KEY must be at least 32 characters. "
                "Generate one with: python -c \"import secrets; print(secrets.token_hex(32))\""
            )
        return v

    @field_validator("cors_origins_raw")
    @classmethod
    def no_wildcard_in_production(cls, v: str, info) -> str:
        # NOTE: production CORS wildcard check is done in model_validator
        # because we need access to app_env
        return v

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        if self.app_env == "production":
            if "*" in self.cors_origins_raw:
                raise ValueError(
                    "Wildcard CORS origins are NOT allowed in production. "
                    "Set CORS_ORIGINS_RAW to an explicit comma-separated list."
                )
            if self.app_debug:
                raise ValueError("APP_DEBUG must be false in production.")
        return self


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """
    Returns a cached Settings instance.
    Raises ValueError at startup if any required env var is missing or invalid.
    """
    return Settings()
