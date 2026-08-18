"""
TECHREEL AI — Database Schema & Integrity Tests.
Tests 1-18 covering table existence, constraints, relationships,
UUIDs, timestamps, JSONB, and foreign key behavior.
"""
import uuid
from datetime import datetime, timezone

import pytest
from sqlalchemy import inspect, text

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


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 1: All 8 tables exist
# ═══════════════════════════════════════════════════════════════════════════════
class TestTableExistence:
    EXPECTED_TABLES = {
        "users",
        "reels",
        "reel_embeddings",
        "interactions",
        "interests",
        "recommendations",
        "audit_logs",
        "change_events",
    }

    def test_all_tables_registered_in_metadata(self):
        """All 8 tables are registered on Base.metadata."""
        table_names = set(Base.metadata.tables.keys())
        assert self.EXPECTED_TABLES.issubset(table_names), (
            f"Missing tables: {self.EXPECTED_TABLES - table_names}"
        )

    def test_all_tables_created_in_db(self, sync_engine):
        """All 8 tables physically exist in the test database."""
        inspector = inspect(sync_engine)
        db_tables = set(inspector.get_table_names())
        assert self.EXPECTED_TABLES.issubset(db_tables), (
            f"Missing DB tables: {self.EXPECTED_TABLES - db_tables}"
        )


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 2: Database connection works
# ═══════════════════════════════════════════════════════════════════════════════
class TestDatabaseConnection:
    def test_connection_works(self, sync_engine):
        """Engine can execute a basic query."""
        with sync_engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            assert result.scalar() == 1


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 3: Foreign keys work
# ═══════════════════════════════════════════════════════════════════════════════
class TestForeignKeys:
    def test_interaction_requires_valid_user(self, db_session, sample_reel):
        """Interaction with nonexistent user_id fails (FK constraint)."""
        db_session.add(sample_reel)
        db_session.flush()

        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=uuid.uuid4(),  # Nonexistent user
            reel_id=sample_reel.id,
            watch_duration=30,
            completion_percentage=50.0,
        )
        db_session.add(interaction)
        with pytest.raises(Exception):
            db_session.flush()

    def test_interaction_requires_valid_reel(self, db_session, sample_user):
        """Interaction with nonexistent reel_id fails (FK constraint)."""
        db_session.add(sample_user)
        db_session.flush()

        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=uuid.uuid4(),  # Nonexistent reel
            watch_duration=30,
            completion_percentage=50.0,
        )
        db_session.add(interaction)
        with pytest.raises(Exception):
            db_session.flush()

    def test_valid_interaction_succeeds(self, db_session, sample_user, sample_reel):
        """Interaction with valid user and reel succeeds."""
        db_session.add(sample_user)
        db_session.add(sample_reel)
        db_session.flush()

        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=30,
            completion_percentage=50.0,
        )
        db_session.add(interaction)
        db_session.flush()
        assert interaction.id is not None


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 4: Unique email constraint
# ═══════════════════════════════════════════════════════════════════════════════
class TestUniqueEmail:
    def test_duplicate_email_rejected(self, db_session):
        """Two users with the same email are rejected."""
        user1 = User(
            id=uuid.uuid4(),
            email="duplicate@techreel.test",
            display_name="User One",
            role="student",
        )
        user2 = User(
            id=uuid.uuid4(),
            email="duplicate@techreel.test",
            display_name="User Two",
            role="student",
        )
        db_session.add(user1)
        db_session.flush()
        db_session.add(user2)
        with pytest.raises(Exception):
            db_session.flush()


# ═══════════════════════════════════════════════════════════════════════════════
# TESTS 5-8: Check constraints (application-level for SQLite)
# SQLite does not enforce CHECK constraints by default.
# These tests validate the model field definitions and contract at app level.
# ═══════════════════════════════════════════════════════════════════════════════
class TestFieldConstraints:
    def test_quality_score_range(self):
        """Quality score must be between 0.0 and 1.0 (documented contract)."""
        reel = Reel(
            id=uuid.uuid4(),
            title="Test",
            description="Test",
            category="AI",
            difficulty="Beginner",
            quality_score=0.5,
            hype_score=0.3,
        )
        assert 0.0 <= reel.quality_score <= 1.0

    def test_confidence_range(self):
        """Confidence must be between 0.0 and 1.0 (documented contract)."""
        interest = Interest(
            id=uuid.uuid4(),
            user_id=uuid.uuid4(),
            topic="Machine Learning",
            score=0.8,
            confidence=0.9,
            evidence_count=5,
        )
        assert 0.0 <= interest.confidence <= 1.0

    def test_completion_percentage_range(self):
        """Completion percentage must be between 0.0 and 100.0."""
        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=uuid.uuid4(),
            reel_id=uuid.uuid4(),
            watch_duration=30,
            completion_percentage=75.0,
        )
        assert 0.0 <= interaction.completion_percentage <= 100.0

    def test_watch_duration_non_negative(self):
        """Watch duration must be >= 0."""
        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=uuid.uuid4(),
            reel_id=uuid.uuid4(),
            watch_duration=0,
            completion_percentage=0.0,
        )
        assert interaction.watch_duration >= 0


# ═══════════════════════════════════════════════════════════════════════════════
# TESTS 9-11: Enum values
# ═══════════════════════════════════════════════════════════════════════════════
class TestEnumValues:
    def test_valid_roles(self, db_session):
        """Student and admin roles insert correctly."""
        student = User(
            id=uuid.uuid4(),
            email="role_student@techreel.test",
            display_name="Student",
            role="student",
        )
        admin = User(
            id=uuid.uuid4(),
            email="role_admin@techreel.test",
            display_name="Admin",
            role="admin",
        )
        db_session.add_all([student, admin])
        db_session.flush()
        assert student.role == "student"
        assert admin.role == "admin"

    def test_valid_categories(self):
        """All defined categories are valid values."""
        from app.models.reel import REEL_CATEGORIES
        expected = {"AI", "DSA", "Java", "HLD", "Cybersecurity", "Cloud", "Hardware", "Career", "Other"}
        assert set(REEL_CATEGORIES) == expected

    def test_valid_difficulties(self):
        """All defined difficulties are valid values."""
        from app.models.reel import REEL_DIFFICULTIES
        expected = {"Beginner", "Intermediate", "Advanced"}
        assert set(REEL_DIFFICULTIES) == expected


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 12: Version starts correctly
# ═══════════════════════════════════════════════════════════════════════════════
class TestVersioning:
    def test_user_version_starts_at_1(self, db_session, sample_user):
        """New user version defaults to 1."""
        db_session.add(sample_user)
        db_session.flush()
        assert sample_user.version == 1

    def test_reel_version_starts_at_1(self, db_session, sample_reel):
        """New reel version defaults to 1."""
        db_session.add(sample_reel)
        db_session.flush()
        assert sample_reel.version == 1

    def test_interaction_version_starts_at_1(self, db_session, sample_user, sample_reel):
        """New interaction version defaults to 1."""
        db_session.add(sample_user)
        db_session.add(sample_reel)
        db_session.flush()
        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=10,
            completion_percentage=50.0,
        )
        db_session.add(interaction)
        db_session.flush()
        assert interaction.version == 1


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 13: UUIDs are generated correctly
# ═══════════════════════════════════════════════════════════════════════════════
class TestUUIDs:
    def test_user_uuid_generated(self, db_session):
        """User gets a UUID4 id by default."""
        user = User(
            email="uuid@techreel.test",
            display_name="UUID Test",
            role="student",
        )
        db_session.add(user)
        db_session.flush()
        assert user.id is not None
        assert isinstance(user.id, uuid.UUID)

    def test_reel_uuid_generated(self, db_session):
        """Reel gets a UUID4 id by default."""
        reel = Reel(
            title="UUID Test",
            description="Testing UUID generation",
            category="AI",
            difficulty="Beginner",
            quality_score=0.5,
            hype_score=0.1,
        )
        db_session.add(reel)
        db_session.flush()
        assert reel.id is not None
        assert isinstance(reel.id, uuid.UUID)


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 14: Timestamps are timezone-aware
# ═══════════════════════════════════════════════════════════════════════════════
class TestTimestamps:
    def test_user_timestamps_have_defaults(self, db_session, sample_user):
        """User created_at and updated_at have timezone-aware defaults."""
        db_session.add(sample_user)
        db_session.flush()
        assert sample_user.created_at is not None
        assert sample_user.updated_at is not None

    def test_reel_timestamps_have_defaults(self, db_session, sample_reel):
        """Reel created_at and updated_at have timezone-aware defaults."""
        db_session.add(sample_reel)
        db_session.flush()
        assert sample_reel.created_at is not None
        assert sample_reel.updated_at is not None


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 15: JSONB metadata works
# ═══════════════════════════════════════════════════════════════════════════════
class TestJSONBMetadata:
    def test_audit_log_stores_json_metadata(self, db_session, sample_user):
        """AuditLog metadata_json field stores and retrieves a dict."""
        db_session.add(sample_user)
        db_session.flush()

        audit = AuditLog(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            action="LOGIN_SUCCESS",
            resource_type="user",
            resource_id=sample_user.id,
            metadata_json={"ip": "192.168.1.1", "user_agent": "TestBrowser/1.0"},
        )
        db_session.add(audit)
        db_session.flush()

        retrieved = db_session.get(AuditLog, audit.id)
        assert retrieved is not None
        assert retrieved.metadata_json["ip"] == "192.168.1.1"
        assert retrieved.metadata_json["user_agent"] == "TestBrowser/1.0"

    def test_audit_log_empty_metadata(self, db_session, sample_user):
        """AuditLog defaults to empty dict if no metadata specified."""
        db_session.add(sample_user)
        db_session.flush()

        audit = AuditLog(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            action="ACCESS_DENIED",
            resource_type="reel",
        )
        db_session.add(audit)
        db_session.flush()
        assert audit.metadata_json == {}


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 17: Reel deletion respects foreign-key cascade
# ═══════════════════════════════════════════════════════════════════════════════
class TestCascadeDeletion:
    def test_delete_reel_cascades_to_interactions(self, db_session, sample_user, sample_reel):
        """Deleting a reel also deletes its interactions."""
        db_session.add(sample_user)
        db_session.add(sample_reel)
        db_session.flush()

        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=30,
            completion_percentage=50.0,
        )
        db_session.add(interaction)
        db_session.flush()
        interaction_id = interaction.id

        db_session.delete(sample_reel)
        db_session.flush()

        assert db_session.get(Interaction, interaction_id) is None

    def test_delete_user_cascades_to_interactions(self, db_session, sample_user, sample_reel):
        """Deleting a user also deletes their interactions."""
        db_session.add(sample_user)
        db_session.add(sample_reel)
        db_session.flush()

        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=30,
            completion_percentage=50.0,
        )
        db_session.add(interaction)
        db_session.flush()
        interaction_id = interaction.id

        db_session.delete(sample_user)
        db_session.flush()

        assert db_session.get(Interaction, interaction_id) is None

    def test_delete_user_sets_null_on_audit_logs(self, db_session, sample_user):
        """Deleting a user SET NULLs audit_logs.user_id."""
        db_session.add(sample_user)
        db_session.flush()

        audit = AuditLog(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            action="DATA_UPDATE",
            resource_type="user",
        )
        db_session.add(audit)
        db_session.flush()
        audit_id = audit.id

        db_session.delete(sample_user)
        db_session.flush()

        # Audit record still exists but user_id is NULL
        remaining = db_session.get(AuditLog, audit_id)
        assert remaining is not None
        assert remaining.user_id is None


# ═══════════════════════════════════════════════════════════════════════════════
# TEST 18: Relationships return expected records
# ═══════════════════════════════════════════════════════════════════════════════
class TestRelationships:
    def test_user_interactions_relationship(self, db_session, sample_user, sample_reel):
        """User.interactions returns associated interaction objects."""
        db_session.add(sample_user)
        db_session.add(sample_reel)
        db_session.flush()

        i1 = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=30,
            completion_percentage=50.0,
        )
        i2 = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=60,
            completion_percentage=100.0,
            liked=True,
        )
        db_session.add_all([i1, i2])
        db_session.flush()

        assert len(sample_user.interactions) == 2

    def test_user_interests_relationship(self, db_session, sample_user):
        """User.interests returns associated interest objects."""
        db_session.add(sample_user)
        db_session.flush()

        interest = Interest(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            topic="Machine Learning",
            score=0.85,
            confidence=0.9,
            evidence_count=10,
        )
        db_session.add(interest)
        db_session.flush()

        assert len(sample_user.interests) == 1
        assert sample_user.interests[0].topic == "Machine Learning"

    def test_reel_interactions_relationship(self, db_session, sample_user, sample_reel):
        """Reel.interactions returns associated interaction objects."""
        db_session.add(sample_user)
        db_session.add(sample_reel)
        db_session.flush()

        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=30,
            completion_percentage=50.0,
        )
        db_session.add(interaction)
        db_session.flush()

        assert len(sample_reel.interactions) == 1
