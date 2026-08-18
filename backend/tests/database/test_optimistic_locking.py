"""
TECHREEL AI — Optimistic Locking Tests.
Verifies that concurrent modifications to the same versioned record
are detected and result in a StaleDataError instead of silent overwrites.
"""
import uuid

import pytest
from sqlalchemy.orm.exc import StaleDataError

from app.models import User


class TestOptimisticLocking:
    def test_concurrent_user_update_detected(self, db_session_factory):
        """
        Session A and Session B both read the same user.
        Session A updates and commits first.
        Session B must detect the version conflict.
        """
        # Setup: create a user
        session_setup = db_session_factory()
        user = User(
            id=uuid.uuid4(),
            email="optimistic_lock@techreel.test",
            display_name="Original Name",
            role="student",
        )
        session_setup.add(user)
        session_setup.commit()
        user_id = user.id
        session_setup.close()

        # Session A reads the user
        session_a = db_session_factory()
        user_a = session_a.get(User, user_id)
        assert user_a is not None
        assert user_a.version == 1

        # Session B reads the same user
        session_b = db_session_factory()
        user_b = session_b.get(User, user_id)
        assert user_b is not None
        assert user_b.version == 1

        # Session A updates and commits successfully
        user_a.display_name = "Updated by A"
        session_a.commit()
        assert user_a.version == 2  # Version incremented

        # Session B tries to update — must detect stale version
        user_b.display_name = "Updated by B"
        with pytest.raises(StaleDataError):
            session_b.commit()

        session_a.close()
        session_b.close()

        # Verify final state — Session A's update persists
        session_verify = db_session_factory()
        final = session_verify.get(User, user_id)
        assert final.display_name == "Updated by A"
        assert final.version == 2
        session_verify.close()

        # Cleanup
        session_cleanup = db_session_factory()
        to_delete = session_cleanup.get(User, user_id)
        if to_delete:
            session_cleanup.delete(to_delete)
            session_cleanup.commit()
        session_cleanup.close()
