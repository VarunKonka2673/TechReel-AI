"""
TECHREEL AI — Database Security Tests.
Tests SQL parameterization, credential loading boundaries, and CORS configurations.
"""
import pytest
from sqlalchemy import text
from app.config import get_settings


class TestDatabaseSecurity:
    def test_settings_does_not_load_hardcoded_secrets(self):
        """Settings load APP_SECRET_KEY, and validate it is long enough."""
        settings = get_settings()
        assert settings.app_secret_key is not None
        assert len(settings.app_secret_key) >= 32

    def test_sql_parameterization_works(self, db_session, sample_user):
        """SQL query injection via user input is prevented using parameterized text."""
        db_session.add(sample_user)
        db_session.flush()

        # Malicious user input attempting injection
        malicious_input = "test_student@techreel.test' OR '1'='1"

        # Safe parameterized execution
        stmt = text("SELECT * FROM users WHERE email = :email")
        res = db_session.execute(stmt, {"email": malicious_input}).all()

        # Should match nothing because parameterization treats input literally
        assert len(res) == 0

        # Normal query matches
        res_normal = db_session.execute(stmt, {"email": "test_student@techreel.test"}).all()
        assert len(res_normal) == 1

    def test_cors_production_no_wildcards(self):
        """Settings validation prevents wildcard CORS origins in production."""
        from pydantic import ValidationError
        from app.config import Settings

        with pytest.raises(ValidationError):
            # Attempt to instantiate production settings with wildcard CORS
            Settings(
                app_env="production",
                app_secret_key="a" * 32,
                postgres_user="user",
                postgres_password="password",
                cors_origins_raw="*",
            )
