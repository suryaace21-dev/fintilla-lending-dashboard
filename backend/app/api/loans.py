"""API routes for loans, dashboard summary, statistics, customers and health."""

import math

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.loan import (
    CustomerSummary,
    DashboardSummary,
    HealthResponse,
    LoanCreate,
    LoanListResponse,
    LoanRead,
    LoanStatistics,
)
from app.services import loan_service

router = APIRouter(prefix="/api")


@router.get("/health", response_model=HealthResponse, tags=["health"])
def health_check():
    return {"status": "ok"}


@router.get("/dashboard/summary", response_model=DashboardSummary, tags=["dashboard"])
def dashboard_summary(db: Session = Depends(get_db)):
    try:
        return loan_service.get_dashboard_summary(db)
    except HTTPException:
        raise
    except Exception as exc:  # pragma: no cover - defensive fallback
        raise HTTPException(status_code=500, detail="Failed to load dashboard summary") from exc


@router.get("/loans", response_model=LoanListResponse, tags=["loans"])
def list_loans(
    search: str | None = Query(default=None, description="Search by loan ID or customer name"),
    status: str | None = Query(default=None, description="Filter by status: approved, pending, rejected"),
    page: int = Query(default=1, description="1-indexed page number"),
    limit: int = Query(default=10, description="Number of items per page"),
    db: Session = Depends(get_db),
):
    if page < 1:
        raise HTTPException(status_code=400, detail="page must be a positive integer")
    if limit < 1 or limit > 100:
        raise HTTPException(status_code=400, detail="limit must be between 1 and 100")

    normalized_status = loan_service.validate_status(status) if status is not None else None

    try:
        items, total = loan_service.get_loans(
            db, search=search, status=normalized_status, page=page, limit=limit
        )
    except HTTPException:
        raise
    except Exception as exc:  # pragma: no cover - defensive fallback
        raise HTTPException(status_code=500, detail="Failed to load loans") from exc

    pages = math.ceil(total / limit) if total else 0

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


@router.post("/loans", response_model=LoanRead, status_code=201, tags=["loans"])
def create_loan(loan: LoanCreate, db: Session = Depends(get_db)):
    try:
        return loan_service.create_loan(db, loan)
    except HTTPException:
        raise
    except Exception as exc:  # pragma: no cover - defensive fallback
        raise HTTPException(status_code=500, detail="Failed to create loan") from exc


@router.get("/loans/statistics", response_model=LoanStatistics, tags=["loans"])
def loan_statistics(db: Session = Depends(get_db)):
    try:
        return loan_service.get_loan_statistics(db)
    except Exception as exc:  # pragma: no cover - defensive fallback
        raise HTTPException(status_code=500, detail="Failed to load loan statistics") from exc


@router.get("/customers", response_model=list[CustomerSummary], tags=["customers"])
def customers(db: Session = Depends(get_db)):
    try:
        return loan_service.get_customer_summaries(db)
    except Exception as exc:  # pragma: no cover - defensive fallback
        raise HTTPException(status_code=500, detail="Failed to load customers") from exc
