"""
Tests for centralized configuration and startup validation.
"""
import os

import pytest


def test_settings_loads_from_env():
    """Settings should load successfully with test env vars."""
    from app.config import get_settings
    get_settings.cache_clear()
    settings = get_settings()
    assert settings.app_env == "development"
    assert settings.app_version == "1.0.0"


def test_settings_secret_key_too_short():
    """Settings should fail if APP_SECRET_KEY < 32 chars."""
    from app.config import Settings

    with pytest.raises(Exception, match="32 characters"):
        Settings(
            app_secret_key="short",
            postgres_user="u",
            postgres_password="p",
        )


def test_settings_no_wildcard_cors_in_production():
    """Production env must reject wildcard CORS origins."""
    from app.config import Settings

    with pytest.raises(Exception, match="Wildcard CORS"):
        Settings(
            app_env="production",
            app_secret_key="a" * 32,
            app_debug=False,
            postgres_user="u",
            postgres_password="p",
            cors_origins_raw="*",
        )


def test_settings_debug_not_allowed_in_production():
    """Production env must reject debug=true."""
    from app.config import Settings

    with pytest.raises(Exception, match="APP_DEBUG must be false"):
        Settings(
            app_env="production",
            app_secret_key="a" * 32,
            app_debug=True,
            postgres_user="u",
            postgres_password="p",
            cors_origins_raw="https://techreel.ai",
        )


def test_database_url_assembled_correctly():
    """Database URL must be constructed from individual env vars."""
    from app.config import Settings

    s = Settings(
        app_secret_key="a" * 32,
        postgres_user="myuser",
        postgres_password="mypass",
        postgres_host="db-host",
        postgres_port=5432,
        postgres_db="mydb",
    )
    assert "myuser" in s.database_url
    assert "mypass" in s.database_url
    assert "db-host" in s.database_url
    assert "mydb" in s.database_url
    # Must use asyncpg driver
    assert "asyncpg" in s.database_url


def test_cors_origins_parsed_from_raw():
    """CORS origins must be split from comma-separated string."""
    from app.config import Settings

    s = Settings(
        app_secret_key="a" * 32,
        postgres_user="u",
        postgres_password="p",
        cors_origins_raw="http://localhost:5173,http://localhost:3000",
    )
    assert "http://localhost:5173" in s.cors_origins
    assert "http://localhost:3000" in s.cors_origins
    assert len(s.cors_origins) == 2
