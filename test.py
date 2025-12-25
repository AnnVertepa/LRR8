from fastapi.testclient import TestClient
from beauty_salon.main import app
from datetime import datetime, timedelta

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "работает" in response.json()["message"]

def test_create_appointment():
    test_date = datetime.now() + timedelta(days=1)

    test_data = {
        "client_name": "тестовый клиент",
        "service_type": "реснички",
        "appointment_date": test_date.isoformat(),
        "phone_number": "89988988998",
        "notes": "тестовая запись"
    }

    response = client.post("/appointments/", json=test_data)

    assert response.status_code == 200

    data = response.json()
    assert data["client_name"] == test_data["client_name"]
    assert data["service_type"] == test_data["service_type"]