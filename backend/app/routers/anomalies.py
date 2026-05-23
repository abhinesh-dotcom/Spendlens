from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..models import Transaction
from ..ml.anomaly import detect_anomalies
import pandas as pd

router = APIRouter(prefix="/api/anomalies", tags=["anomalies"])

@router.get("/")
def get_anomalies(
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
        "id": t.id, "date": str(t.date),
        "merchant": t.merchant, "amount": t.amount
    } for t in txns])

    df = detect_anomalies(df)

    for _, row in df.iterrows():
        txn = db.query(Transaction).filter(
            Transaction.id == row["id"]).first()
        if txn:
            txn.is_anomaly = int(row["is_anomaly"])
    db.commit()

    anomalies = df[df["is_anomaly"] == 1]
    return anomalies[["id", "date", "merchant", "amount"]].to_dict(orient="records")