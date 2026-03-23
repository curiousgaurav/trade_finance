
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.routes import auth, users, organization, documents, transactions, integrity, analytics, trade_data
from app.database import engine, Base
from dotenv import load_dotenv

load_dotenv()
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "ok"}

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(organization.router)
app.include_router(documents.router)
app.include_router(transactions.router)
app.include_router(integrity.router)
app.include_router(analytics.router)
app.include_router(trade_data.router)

# Serve uploaded files
if os.path.exists("uploads"):
    app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Automatically create tables on startup for easier deployment
# Base.metadata.create_all(bind=engine)  # Tables already created manually