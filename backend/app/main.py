from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from .models import Base
from .routers import transactions, clusters, anomalies, users, groups

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SpendLens API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transactions.router)
app.include_router(clusters.router)
app.include_router(anomalies.router)
app.include_router(users.router)
app.include_router(groups.router)

@app.get("/")
def root():
    return {"status": "SpendLens API running"}