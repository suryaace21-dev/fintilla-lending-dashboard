"""Business logic for loans, dashboard stats and customer summaries.

Kept as plain functions operating on a SQLAlchemy session, so the API
layer stays thin and the logic is easy to unit test.
"""

from datetime import date

from fastapi import HTTPException
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.models.loan import Loan
from app.schemas.loan import LoanCreate

VALID_STATUSES = {"approved", "pending", "rejected"}

# Realistic sample data mirroring the frontend's mock loans, used to seed
# the database on first run.
SAMPLE_LOANS = [
    {
        "loan_id": "LN-1001",
        "customer_name": "Ravi Kumar",
        "loan_type": "Home Loan",
        "amount": 2500000,
        "interest_rate": 8.5,
        "status": "approved",
        "application_date": date(2026, 6, 12),
    },
    {
        "loan_id": "LN-1002",
        "customer_name": "Ananya Sharma",
        "loan_type": "Personal Loan",
        "amount": 350000,
        "interest_rate": 12.25,
        "status": "pending",
        "application_date": date(2026, 7, 1),
    },
    {
        "loan_id": "LN-1003",
        "customer_name": "Mohammed Farhan",
        "loan_type": "Auto Loan",
        "amount": 800000,
        "interest_rate": 9.75,
        "status": "approved",
        "application_date": date(2026, 5, 28),
    },
    {
        "loan_id": "LN-1004",
        "customer_name": "Priya Nair",
        "loan_type": "Education Loan",
        "amount": 1200000,
        "interest_rate": 7.9,
        "status": "rejected",
        "application_date": date(2026, 6, 20),
    },
    {
        "loan_id": "LN-1005",
        "customer_name": "Suresh Reddy",
        "loan_type": "Business Loan",
        "amount": 4500000,
        "interest_rate": 11.0,
        "status": "pending",
        "application_date": date(2026, 7, 15),
    },
    {
        "loan_id": "LN-1006",
        "customer_name": "Divya Menon",
        "loan_type": "Personal Loan",
        "amount": 250000,
        "interest_rate": 13.5,
        "status": "approved",
        "application_date": date(2026, 4, 10),
    },
    {
        "loan_id": "LN-1007",
        "customer_name": "Arjun Verma",
        "loan_type": "Home Loan",
        "amount": 3200000,
        "interest_rate": 8.25,
        "status": "pending",
        "application_date": date(2026, 7, 22),
    },
    {
        "loan_id": "LN-1008",
        "customer_name": "Kavya Iyer",
        "loan_type": "Auto Loan",
        "amount": 650000,
        "interest_rate": 10.1,
        "status": "rejected",
        "application_date": date(2026, 5, 5),
    },
    {
        "loan_id": "LN-1009",
        "customer_name": "Rahul Deshmukh",
        "loan_type": "Business Loan",
        "amount": 6000000,
        "interest_rate": 10.75,
        "status": "approved",
        "application_date": date(2026, 3, 18),
    },
    {
        "loan_id": "LN-1010",
        "customer_name": "Sneha Pillai",
        "loan_type": "Education Loan",
        "amount": 900000,
        "interest_rate": 7.5,
        "status": "approved",
        "application_date": date(2026, 6, 30),
    },
    {
        "loan_id": "LN-1011",
        "customer_name": "Vikram Singh",
        "loan_type": "Personal Loan",
        "amount": 400000,
        "interest_rate": 12.9,
        "status": "pending",
        "application_date": date(2026, 7, 28),
    },
    {
        "loan_id": "LN-1012",
        "customer_name": "Neha Joshi",
        "loan_type": "Home Loan",
        "amount": 2800000,
        "interest_rate": 8.6,
        "status": "rejected",
        "application_date": date(2026, 5, 14),
    },
]


def seed_database(db: Session) -> None:
    """Insert sample loans only if the table is currently empty."""
    already_seeded = db.query(Loan).first() is not None
    if already_seeded:
        return

    db.bulk_insert_mappings(Loan, SAMPLE_LOANS)
    db.commit()


def validate_status(status: str) -> str:
    """Normalize and validate a status filter, raising 400 if invalid."""
    normalized = status.lower()
    if normalized not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status '{status}'. Must be one of {sorted(VALID_STATUSES)}.",
        )
    return normalized


def get_loans(
    db: Session,
    search: str | None,
    status: str | None,
    page: int,
    limit: int,
) -> tuple[list[Loan], int]:
    query = db.query(Loan)

    if status is not None:
        query = query.filter(Loan.status == status)

    if search:
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Loan.loan_id.ilike(pattern),
                Loan.customer_name.ilike(pattern),
            )
        )

    total = query.count()
    items = (
        query.order_by(Loan.application_date.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return items, total


def create_loan(db: Session, loan_data: LoanCreate) -> Loan:
    """Create a new loan, rejecting duplicate loan_id values with a 409."""
    existing = db.query(Loan).filter(Loan.loan_id == loan_data.loan_id).first()
    if existing is not None:
        raise HTTPException(
            status_code=409,
            detail=f"A loan with loan_id '{loan_data.loan_id}' already exists.",
        )

    loan = Loan(
        loan_id=loan_data.loan_id,
        customer_name=loan_data.customer_name,
        loan_type=loan_data.loan_type,
        amount=loan_data.amount,
        interest_rate=loan_data.interest_rate,
        status=loan_data.status.value,
        application_date=loan_data.application_date,
    )
    db.add(loan)
    db.commit()
    db.refresh(loan)
    return loan


def get_dashboard_summary(db: Session) -> dict:
    total_loans = db.query(Loan).count()
    active_loans = db.query(Loan).filter(Loan.status == "approved").count()
    pending_loans = db.query(Loan).filter(Loan.status == "pending").count()
    total_disbursed = (
        db.query(func.coalesce(func.sum(Loan.amount), 0.0))
        .filter(Loan.status == "approved")
        .scalar()
    )

    return {
        "total_loans": total_loans,
        "active_loans": active_loans,
        "pending_loans": pending_loans,
        "total_disbursed": total_disbursed,
    }


def get_loan_statistics(db: Session) -> dict:
    return {
        "approved": db.query(Loan).filter(Loan.status == "approved").count(),
        "pending": db.query(Loan).filter(Loan.status == "pending").count(),
        "rejected": db.query(Loan).filter(Loan.status == "rejected").count(),
    }


def get_customer_summaries(db: Session) -> list[dict]:
    """Group loans by customer to derive a simple customer list.

    A customer is "active" if they have at least one approved loan,
    "pending" if none are approved but at least one is awaiting a
    decision, otherwise "inactive".
    """
    loans = db.query(Loan).all()

    grouped: dict[str, list[Loan]] = {}
    for loan in loans:
        grouped.setdefault(loan.customer_name, []).append(loan)

    summaries = []
    for customer_name, customer_loans in grouped.items():
        statuses = {loan.status for loan in customer_loans}
        if "approved" in statuses:
            status = "active"
        elif "pending" in statuses:
            status = "pending"
        else:
            status = "inactive"

        summaries.append(
            {
                "customer_name": customer_name,
                "loans": len(customer_loans),
                "total_amount": sum(loan.amount for loan in customer_loans),
                "status": status,
            }
        )

    summaries.sort(key=lambda summary: summary["total_amount"], reverse=True)
    return summaries
