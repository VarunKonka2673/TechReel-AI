"""
Tests for GET /api/v1/health endpoint.
"""


def test_health_returns_200(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200


def test_health_json_shape(client):
    """Verify the exact required JSON shape from the spec."""
    response = client.get("/api/v1/health")
    data = response.json()

    assert "status" in data
    assert "service" in data
    assert "version" in data


def test_health_correct_values(client):
    response = client.get("/api/v1/health")
    data = response.json()

    assert data["status"] == "ok"
    assert data["service"] == "techreel-api"
    assert data["version"] == "1.0.0"


def test_health_content_type(client):
    response = client.get("/api/v1/health")
    assert "application/json" in response.headers["content-type"]
