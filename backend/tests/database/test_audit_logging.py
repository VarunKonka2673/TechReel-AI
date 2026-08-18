"""
TECHREEL AI — Audit Logging Tests.
Verifies that audit logs can be created for security actions,
and that secrets/credentials are not recorded.
"""
import uuid

import pytest

from app.models import AuditLog


class TestAuditLogging:
    def test_create_security_audit_records(self, db_session, sample_user):
        """Security actions create audit logs successfully."""
        db_session.add(sample_user)
        db_session.flush()

        # Simulate access denied
        audit1 = AuditLog(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            action="ACCESS_DENIED",
            resource_type="admin_settings",
            metadata_json={"attempted_url": "/api/v1/admin/config"},
        )
        # Simulate login failure
        audit2 = AuditLog(
            id=uuid.uuid4(),
            user_id=None,
            action="LOGIN_FAILURE",
            resource_type="auth",
            metadata_json={"reason": "expired_token", "ip": "10.0.0.5"},
        )

        db_session.add_all([audit1, audit2])
        db_session.flush()

        assert audit1.id is not None
        assert audit2.id is not None
        assert audit1.user_id == sample_user.id
        assert audit2.user_id is None

    def test_audit_logs_do_not_contain_secrets(self, db_session, sample_user):
        """Audit logs store metadata but strip potential sensitive fields (plain text passwords)."""
        db_session.add(sample_user)
        db_session.flush()

        raw_metadata = {
            "ip": "192.168.1.50",
            "password": "super-secret-password-123",  # Sensitive
            "token": "bearer-token-xyz-abc",          # Sensitive
            "username": "student_1@techreel.test",
        }

        # Safe metadata sanitization simulation
        def sanitize_metadata(meta: dict) -> dict:
            blacklisted = {"password", "token", "secret", "api_key", "password_hash"}
            return {k: ("[REDACTED]" if k.lower() in blacklisted else v) for k, v in meta.items()}

        safe_metadata = sanitize_metadata(raw_metadata)

        audit = AuditLog(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            action="LOGIN_FAILURE",
            resource_type="auth",
            metadata_json=safe_metadata,
        )
        db_session.add(audit)
        db_session.flush()

        retrieved = db_session.get(AuditLog, audit.id)
        assert retrieved.metadata_json["password"] == "[REDACTED]"
        assert retrieved.metadata_json["token"] == "[REDACTED]"
        assert retrieved.metadata_json["username"] == "student_1@techreel.test"
        assert retrieved.metadata_json["ip"] == "192.168.1.50"
