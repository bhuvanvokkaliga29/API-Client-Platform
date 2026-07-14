from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, JSON
from sqlalchemy.orm import relationship
import datetime
from database import Base

class Environment(Base):
    __tablename__ = "environments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    variables = Column(JSON, default=[]) # [{"key": "url", "value": "https://api.example.com", "enabled": True}]

class Collection(Base):
    __tablename__ = "collections"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    parent_id = Column(Integer, ForeignKey("collections.id"), nullable=True)

    parent = relationship("Collection", remote_side=[id], backref="children")
    requests = relationship("SavedRequest", back_populates="collection", cascade="all, delete-orphan")

class SavedRequest(Base):
    __tablename__ = "saved_requests"

    id = Column(Integer, primary_key=True, index=True)
    collection_id = Column(Integer, ForeignKey("collections.id"))
    name = Column(String, index=True)
    method = Column(String)
    url = Column(String)
    headers = Column(JSON, default=[])
    query_params = Column(JSON, default=[])
    body_type = Column(String, default="none") # none, raw, form-data, x-www-form-urlencoded
    body_content = Column(Text, nullable=True)
    auth = Column(JSON, default={"type": "none"})

    collection = relationship("Collection", back_populates="requests")

class History(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    method = Column(String)
    url = Column(String)
    headers = Column(JSON, default=[])
    query_params = Column(JSON, default=[])
    body_type = Column(String, default="none")
    body_content = Column(Text, nullable=True)
    response_status = Column(Integer, nullable=True)
    response_time = Column(Integer, nullable=True) # in ms
    response_size = Column(Integer, nullable=True) # in bytes
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
