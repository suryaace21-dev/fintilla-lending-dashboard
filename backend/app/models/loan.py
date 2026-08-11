"""SQLAlchemy ORM model for the loans table."""

from sqlalchemy import Column, Date, Float, Integer, String

from app.database import Base


class Loan(Base):
    __tablename__ = "loans"

    id = Column(Integer, primary_key=True, index=True)
    loan_id = Column(String, unique=True, index=True, nullable=False)
    customer_name = Column(String, index=True, nullable=False)
    loan_type = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    interest_rate = Column(Float, nullable=False)
    # Stored as plain lowercase text ("approved" | "pending" | "rejected");
    # validity is enforced at the API layer via the LoanStatus enum.
    status = Column(String, index=True, nullable=False)
    application_date = Column(Date, nullable=False)
