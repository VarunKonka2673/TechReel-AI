"""
TECHREEL AI — Demo Data Isolation Tests.
Verifies that production queries ignore demo/sandbox data when requested.
"""
import uuid

import pytest

from app.models import Reel


class TestDemoDataIsolation:
    def test_production_queries_isolate_demo_data(self, db_session, sample_reel, sample_demo_reel):
        """Standard queries using filter(is_demo_data==False) ignore demo records."""
        db_session.add(sample_reel)
        db_session.add(sample_demo_reel)
        db_session.flush()

        # Query all reels
        all_reels = db_session.query(Reel).all()
        assert len(all_reels) >= 2

        # Production query: explicitly filter out demo data
        prod_reels = db_session.query(Reel).filter(Reel.is_demo_data == False).all()

        # Check that the demo reel is excluded and prod reel is included
        assert sample_reel in prod_reels
        assert sample_demo_reel not in prod_reels
        for reel in prod_reels:
            assert reel.is_demo_data is False
