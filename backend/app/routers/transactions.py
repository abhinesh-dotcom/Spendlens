from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from ..models import Transaction
from ..schemas import TransactionCreate, TransactionOut
import csv
import io
from fastapi import UploadFile, File
from datetime import datetime

router = APIRouter(prefix="/api/transactions", tags=["transactions"])

@router.post("/", response_model=TransactionOut)
def create_transaction(
    t: TransactionCreate,
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    txn = Transaction(**t.model_dump(), user_id=user_id)
    db.add(txn)
    db.commit()
    db.refresh(txn)
    return txn

@router.get("/", response_model=List[TransactionOut])
def get_transactions(
    limit: int = 100,
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Transaction)
    if user_id:
        query = query.filter(Transaction.user_id == user_id)
    return query.order_by(Transaction.date.desc()).limit(limit).all()

@router.delete("/{txn_id}")
def delete_transaction(
    txn_id: int,
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    txn = db.query(Transaction).filter(Transaction.id == txn_id).first()
    if not txn:
        return {"error": "Transaction not found"}
    if user_id and txn.user_id != user_id:
        return {"error": "Unauthorized"}
    db.delete(txn)
    db.commit()
    return {"success": True}

@router.post("/upload-csv")
async def upload_csv(
    file: UploadFile = File(...),
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    contents = await file.read()
    text = contents.decode("utf-8")
    reader = csv.DictReader(io.StringIO(text))
    added = 0
    errors = []

    for i, row in enumerate(reader):
        try:
            date_str = row.get("date") or row.get("Date") or row.get("DATE")
            merchant = row.get("merchant") or row.get("Merchant") or row.get("description") or row.get("Description") or "Unknown"
            amount_str = row.get("amount") or row.get("Amount") or row.get("AMOUNT") or "0"
            amount = abs(float(str(amount_str).replace(",", "").replace("₹", "").replace("$", "").strip()))
            parsed_date = datetime.strptime(date_str.strip(), "%Y-%m-%d").date()
            txn = Transaction(
                date=parsed_date,
                merchant=str(merchant).strip(),
                amount=amount,
                user_id=user_id,
            )
            db.add(txn)
            added += 1
        except Exception as e:
            errors.append(f"Row {i+2}: {str(e)}")

    db.commit()
    return {"added": added, "errors": errors}