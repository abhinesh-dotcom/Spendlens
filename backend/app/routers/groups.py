from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from ..database import get_db
from ..models import Group, GroupMember, User, Transaction
from ..ml.clustering import run_clustering
import pandas as pd
from pydantic import BaseModel
import random
import string

router = APIRouter(prefix="/api/groups", tags=["groups"])

def generate_invite_code(db: Session) -> str:
    while True:
        code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        existing = db.query(Group).filter(Group.invite_code == code).first()
        if not existing:
            return code

class CreateGroupSchema(BaseModel):
    name: str
    user_id: int

class JoinGroupSchema(BaseModel):
    invite_code: str
    user_id: int

# Create a group
@router.post("/create")
def create_group(data: CreateGroupSchema, db: Session = Depends(get_db)):
    # Check user not already in a group
    existing = db.query(GroupMember).filter(GroupMember.user_id == data.user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="You are already in a group")

    code = generate_invite_code(db)
    group = Group(
        name=data.name,
        invite_code=code,
        created_by=data.user_id,
    )
    db.add(group)
    db.flush()

    # Add creator as admin member
    member = GroupMember(
        group_id=group.id,
        user_id=data.user_id,
        role="admin",
    )
    db.add(member)
    db.commit()
    db.refresh(group)

    return {
        "id": group.id,
        "name": group.name,
        "invite_code": group.invite_code,
        "created_by": group.created_by,
        "role": "admin",
    }

# Join a group
@router.post("/join")
def join_group(data: JoinGroupSchema, db: Session = Depends(get_db)):
    # Check user not already in a group
    existing = db.query(GroupMember).filter(GroupMember.user_id == data.user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="You are already in a group")

    group = db.query(Group).filter(Group.invite_code == data.invite_code.upper()).first()
    if not group:
        raise HTTPException(status_code=404, detail="Invalid invite code")

    member = GroupMember(
        group_id=group.id,
        user_id=data.user_id,
        role="member",
    )
    db.add(member)
    db.commit()

    return {
        "id": group.id,
        "name": group.name,
        "invite_code": group.invite_code,
        "role": "member",
    }

# Get my group info
@router.get("/me")
def get_my_group(user_id: int = Query(...), db: Session = Depends(get_db)):
    membership = db.query(GroupMember).filter(GroupMember.user_id == user_id).first()
    if not membership:
        return None

    group = db.query(Group).filter(Group.id == membership.group_id).first()
    members = db.query(GroupMember).filter(GroupMember.group_id == group.id).all()

    members_data = []
    for m in members:
        user = db.query(User).filter(User.id == m.user_id).first()
        txns = db.query(Transaction).filter(Transaction.user_id == m.user_id).all()
        total = sum(t.amount for t in txns)
        txn_count = len(txns)

        # Get clusters for this member
        cluster_summary = {}
        for t in txns:
            if t.cluster_name:
                if t.cluster_name not in cluster_summary:
                    cluster_summary[t.cluster_name] = 0
                cluster_summary[t.cluster_name] += t.amount

        members_data.append({
            "user_id": m.user_id,
            "name": user.name if user else "Unknown",
            "role": m.role,
            "total_spent": round(total, 2),
            "transaction_count": txn_count,
            "clusters": [{"name": k, "total": round(v, 2)} for k, v in cluster_summary.items()],
            "joined_at": m.joined_at.isoformat() if m.joined_at else None,
        })

    # Combined group stats
    all_txns = []
    for m in members:
        txns = db.query(Transaction).filter(Transaction.user_id == m.user_id).all()
        all_txns.extend(txns)

    group_total = sum(t.amount for t in all_txns)

    # Group clusters
    group_clusters = {}
    for t in all_txns:
        if t.cluster_name:
            if t.cluster_name not in group_clusters:
                group_clusters[t.cluster_name] = 0
            group_clusters[t.cluster_name] += t.amount

    # Group anomalies count
    anomaly_count = sum(1 for t in all_txns if t.is_anomaly == 1)

    return {
        "id": group.id,
        "name": group.name,
        "invite_code": group.invite_code,
        "created_by": group.created_by,
        "my_role": membership.role,
        "member_count": len(members),
        "total_spent": round(group_total, 2),
        "transaction_count": len(all_txns),
        "anomaly_count": anomaly_count,
        "clusters": [{"name": k, "total": round(v, 2)} for k, v in group_clusters.items()],
        "members": members_data,
    }

# Leave group
@router.post("/leave")
def leave_group(user_id: int = Query(...), db: Session = Depends(get_db)):
    membership = db.query(GroupMember).filter(GroupMember.user_id == user_id).first()
    if not membership:
        raise HTTPException(status_code=404, detail="Not in a group")
    db.delete(membership)
    db.commit()
    return {"success": True}

# Preview group by code (before joining)
@router.get("/preview/{code}")
def preview_group(code: str, db: Session = Depends(get_db)):
    group = db.query(Group).filter(Group.invite_code == code.upper()).first()
    if not group:
        raise HTTPException(status_code=404, detail="Invalid invite code")
    member_count = db.query(GroupMember).filter(GroupMember.group_id == group.id).count()
    return {
        "id": group.id,
        "name": group.name,
        "member_count": member_count,
    }