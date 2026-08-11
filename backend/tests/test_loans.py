"""Pytest tests for the loans API, using an isolated in-memory SQLite DB."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.services.loan_service import seed_database

TEST_DATABASE_URL = "sqlite://"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="module", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    seed_database(db)
    db.close()
    yield
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_dashboard_summary():
    response = client.get("/api/dashboard/summary")
    assert response.status_code == 200

    data = response.json()
    assert data["total_loans"] == 12
    assert data["active_loans"] == 5
    assert data["pending_loans"] == 4
    assert data["total_disbursed"] == pytest.approx(10_450_000.0)


def test_list_loans_default_pagination():
    response = client.get("/api/loans")
    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 12
    assert data["page"] == 1
    assert data["limit"] == 10
    assert data["pages"] == 2
    assert len(data["items"]) == 10


def test_list_loans_second_page():
    response = client.get("/api/loans", params={"page": 2, "limit": 10})
    assert response.status_code == 200

    data = response.json()
    assert len(data["items"]) == 2


def test_search_loans_by_customer_name():
    response = client.get("/api/loans", params={"search": "Ravi"})
    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["customer_name"] == "Ravi Kumar"


def test_search_loans_by_loan_id():
    response = client.get("/api/loans", params={"search": "LN-1002"})
    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["loan_id"] == "LN-1002"


def test_filter_loans_by_status():
    response = client.get("/api/loans", params={"status": "approved"})
    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 5
    assert all(item["status"] == "approved" for item in data["items"])


def test_filter_loans_invalid_status_returns_400():
    response = client.get("/api/loans", params={"status": "bogus"})
    assert response.status_code == 400


def test_invalid_page_returns_400():
    response = client.get("/api/loans", params={"page": 0})
    assert response.status_code == 400


def test_invalid_limit_returns_400():
    response = client.get("/api/loans", params={"limit": 0})
    assert response.status_code == 400


def test_loan_statistics():
    response = client.get("/api/loans/statistics")
    assert response.status_code == 200
    assert response.json() == {"approved": 5, "pending": 4, "rejected": 3}


def test_customers_summary():
    response = client.get("/api/customers")
    assert response.status_code == 200

    data = response.json()
    assert len(data) == 12

    names = {customer["customer_name"] for customer in data}
    assert "Ravi Kumar" in names

    for customer in data:
        assert customer["status"] in {"active", "pending", "inactive"}


# --- POST /api/loans -------------------------------------------------------
# These run after all the GET tests above, since they mutate the dataset
# (the fixture's DB is shared for the whole module) and would otherwise
# throw off the exact counts asserted earlier.


def test_create_loan_success():
    payload = {
        "loan_id": "LN-2001",
        "customer_name": "Test Customer",
        "loan_type": "Personal Loan",
        "amount": 500000,
        "interest_rate": 9.5,
        "status": "pending",
        "application_date": "2026-08-01",
    }
    response = client.post("/api/loans", json=payload)
    assert response.status_code == 201

    data = response.json()
    assert data["loan_id"] == "LN-2001"
    assert data["customer_name"] == "Test Customer"
    assert data["status"] == "pending"
    assert isinstance(data["id"], int)


def test_create_loan_duplicate_loan_id_returns_409():
    payload = {
        "loan_id": "LN-2001",  # created in test_create_loan_success above
        "customer_name": "Another Customer",
        "loan_type": "Auto Loan",
        "amount": 300000,
        "interest_rate": 8.0,
        "status": "approved",
        "application_date": "2026-08-02",
    }
    response = client.post("/api/loans", json=payload)
    assert response.status_code == 409


def test_create_loan_invalid_amount_rejected():
    payload = {
        "loan_id": "LN-2002",
        "customer_name": "Test Customer",
        "loan_type": "Personal Loan",
        "amount": 0,
        "interest_rate": 9.5,
        "status": "pending",
        "application_date": "2026-08-01",
    }
    response = client.post("/api/loans", json=payload)
    assert response.status_code == 422


def test_create_loan_invalid_status_rejected():
    payload = {
        "loan_id": "LN-2003",
        "customer_name": "Test Customer",
        "loan_type": "Personal Loan",
        "amount": 500000,
        "interest_rate": 9.5,
        "status": "bogus",
        "application_date": "2026-08-01",
    }
    response = client.post("/api/loans", json=payload)
    assert response.status_code == 422


def test_create_loan_empty_customer_name_rejected():
    payload = {
        "loan_id": "LN-2004",
        "customer_name": "",
        "loan_type": "Personal Loan",
        "amount": 500000,
        "interest_rate": 9.5,
        "status": "pending",
        "application_date": "2026-08-01",
    }
    response = client.post("/api/loans", json=payload)
    assert response.status_code == 422
