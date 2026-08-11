"""Pydantic schemas used for request/response validation."""

from datetime import date
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class LoanStatus(str, Enum):
    approved = "approved"
    pending = "pending"
    rejected = "rejected"


class LoanBase(BaseModel):
    loan_id: str
    customer_name: str
    loan_type: str
    amount: float
    interest_rate: float
    status: LoanStatus
    application_date: date


class LoanCreate(BaseModel):
    """Request body for creating a loan. `id` is excluded - SQLAlchemy/SQLite
    generates it."""

    loan_id: str = Field(..., min_length=1)
    customer_name: str = Field(..., min_length=1)
    loan_type: str
    amount: float = Field(..., gt=0)
    interest_rate: float = Field(..., ge=0)
    status: LoanStatus
    application_date: date


class LoanRead(LoanBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class LoanListResponse(BaseModel):
    items: list[LoanRead]
    total: int
    page: int
    limit: int
    pages: int


class DashboardSummary(BaseModel):
    total_loans: int
    active_loans: int
    pending_loans: int
    total_disbursed: float


class LoanStatistics(BaseModel):
    approved: int
    pending: int
    rejected: int


class CustomerSummary(BaseModel):
    customer_name: str
    loans: int
    total_amount: float
    status: str


class HealthResponse(BaseModel):
    status: str
