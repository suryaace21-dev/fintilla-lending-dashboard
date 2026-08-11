"""FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.loans import router as loans_router
from app.database import Base, SessionLocal, engine
from app.services.loan_service import seed_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create the database/tables if they don't exist yet, then seed sample
    # data only if the loans table is empty (no duplicate inserts on
    # subsequent restarts).
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Fintilla Lending Dashboard API",
    description="REST API powering the Fintilla Lending Dashboard frontend.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(loans_router)
