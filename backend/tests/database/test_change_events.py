"""
TECHREEL AI — Change Event Transactional Tests.
Verifies that interactions and their corresponding change outbox events
are committed atomically.
"""
import uuid

import pytest

from app.models import Interaction, ChangeEvent, User, Reel


class TestChangeEvents:
    def test_atomic_transaction_success(self, db_session, sample_user, sample_reel):
        """If both interaction and change event are valid, both commit successfully."""
        db_session.add(sample_user)
        db_session.add(sample_reel)
        db_session.flush()

        # Start a transaction block
        interaction = Interaction(
            id=uuid.uuid4(),
            user_id=sample_user.id,
            reel_id=sample_reel.id,
            watch_duration=120,
            completion_percentage=100.0,
            liked=True,
        )
        change_event = ChangeEvent(
            id=uuid.uuid4(),
            entity_type="interaction",
            entity_id=interaction.id,
            operation="CREATE",
            actor_id=sample_user.id,
            is_demo_data=False,
        )

        db_session.add(interaction)
        db_session.add(change_event)
        db_session.commit()

        # Both exist in the DB
        assert db_session.get(Interaction, interaction.id) is not None
        assert db_session.get(ChangeEvent, change_event.id) is not None

    def test_atomic_transaction_rollback_on_failure(self, db_session_factory, sample_user, sample_reel):
        """If the interaction transaction fails, the change event must NOT be committed."""
        # Setup clean records
        setup_session = db_session_factory()
        setup_session.add(sample_user)
        setup_session.add(sample_reel)
        setup_session.commit()
        user_id = sample_user.id
        reel_id = sample_reel.id
        setup_session.close()

        # Try transactional save with invalid interaction (invalid user reference)
        test_session = db_session_factory()
        invalid_interaction_id = uuid.uuid4()
        change_event_id = uuid.uuid4()

        try:
            # We try to create an interaction with a non-existent user_id
            interaction = Interaction(
                id=invalid_interaction_id,
                user_id=uuid.uuid4(),  # INVALID
                reel_id=reel_id,
                watch_duration=120,
                completion_percentage=100.0,
            )
            change_event = ChangeEvent(
                id=change_event_id,
                entity_type="interaction",
                entity_id=invalid_interaction_id,
                operation="CREATE",
                actor_id=user_id,
                is_demo_data=False,
            )

            test_session.add(interaction)
            test_session.add(change_event)
            test_session.commit()
        except Exception:
            test_session.rollback()

        # Verify: neither should exist in the database
        verify_session = db_session_factory()
        assert verify_session.get(Interaction, invalid_interaction_id) is None
        assert verify_session.get(ChangeEvent, change_event_id) is None
        verify_session.close()

        # Cleanup
        cleanup_session = db_session_factory()
        u = cleanup_session.get(User, user_id)
        r = cleanup_session.get(Reel, reel_id)
        if u:
            cleanup_session.delete(u)
        if r:
            cleanup_session.delete(r)
        cleanup_session.commit()
        cleanup_session.close()
