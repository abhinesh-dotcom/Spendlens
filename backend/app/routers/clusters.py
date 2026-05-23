from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..models import Transaction
from ..ml.clustering import run_clustering
import pandas as pd

router = APIRouter(prefix="/api/clusters", tags=["clusters"])

@router.get("/")
def get_clusters(
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Transaction)
    if user_id:
        query = query.filter(Transaction.user_id == user_id)
    txns = query.all()

    if not txns:
        return []

    df = pd.DataFrame([{
        "id": t.id, "date": t.date,
        "merchant": t.merchant, "amount": t.amount
    } for t in txns])

    df = run_clustering(df)

    for _, row in df.iterrows():
        txn = db.query(Transaction).filter(Transaction.id == row["id"]).first()
        if txn:
            txn.cluster_id = int(row["cluster_id"])
            txn.cluster_name = str(row["cluster_name"])
    db.commit()

    summary = df.groupby("cluster_id").agg(
        total=("amount", "sum"),
        count=("amount", "count"),
        name=("cluster_name", "first")
    ).reset_index()

    return summary.to_dict(orient="records")