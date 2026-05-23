from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey
from .database import Base
from datetime import datetime
import random
import string

def generate_invite_code():
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))

class Group(Base):
    __tablename__ = "groups"
    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String, nullable=False)
    invite_code = Column(String, unique=True, index=True, nullable=False)
    created_by  = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at  = Column(DateTime, default=datetime.utcnow)

class GroupMember(Base):
    __tablename__ = "group_members"
    id         = Column(Integer, primary_key=True, index=True)
    group_id   = Column(Integer, ForeignKey("groups.id"), nullable=False)
    user_id    = Column(Integer, ForeignKey("users.id"), nullable=False)
    role       = Column(String, default="member")
    joined_at  = Column(DateTime, default=datetime.utcnow)

class Transaction(Base):
    __tablename__ = "transactions"
    id           = Column(Integer, primary_key=True, index=True)
    user_id      = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    date         = Column(Date, nullable=False)
    merchant     = Column(String, nullable=False)
    amount       = Column(Float, nullable=False)
    category     = Column(String, nullable=True)
    cluster_id   = Column(Integer, nullable=True)
    cluster_name = Column(String, nullable=True)
    is_anomaly   = Column(Integer, default=0)
    transaction_type = Column(String, default="expense")
    created_at   = Column(DateTime, default=datetime.utcnow)

class User(Base):
    __tablename__ = "users"
    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String, nullable=False)
    email      = Column(String, unique=True, index=True, nullable=False)
    password   = Column(String, nullable=False)
    avatar     = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)