from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime

class VariableSchema(BaseModel):
    key: str
    value: str
    enabled: bool

class EnvironmentBase(BaseModel):
    name: str
    variables: List[VariableSchema] = []

class EnvironmentCreate(EnvironmentBase):
    pass

class Environment(EnvironmentBase):
    id: int

    class Config:
        orm_mode = True

class KeyValuePair(BaseModel):
    key: str
    value: str
    enabled: bool

class AuthSchema(BaseModel):
    type: str
    token: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None

class SavedRequestBase(BaseModel):
    name: str
    method: str
    url: str
    headers: List[KeyValuePair] = []
    query_params: List[KeyValuePair] = []
    body_type: str = "none"
    body_content: Optional[str] = None
    auth: AuthSchema = AuthSchema(type="none")

class SavedRequestCreate(SavedRequestBase):
    collection_id: int

class SavedRequest(SavedRequestBase):
    id: int
    collection_id: int

    class Config:
        orm_mode = True

class CollectionBase(BaseModel):
    name: str
    parent_id: Optional[int] = None

class CollectionCreate(CollectionBase):
    pass

class Collection(CollectionBase):
    id: int
    requests: List[SavedRequest] = []
    children: List['Collection'] = []

    class Config:
        orm_mode = True

class HistoryBase(BaseModel):
    method: str
    url: str
    headers: List[KeyValuePair] = []
    query_params: List[KeyValuePair] = []
    body_type: str = "none"
    body_content: Optional[str] = None
    response_status: Optional[int] = None
    response_time: Optional[int] = None
    response_size: Optional[int] = None

class HistoryCreate(HistoryBase):
    pass

class History(HistoryBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

class ProxyRequest(BaseModel):
    method: str
    url: str
    headers: List[KeyValuePair] = []
    body_type: str = "none"
    body_content: Optional[str] = None

class ProxyResponse(BaseModel):
    status: int
    time: int
    size: int
    headers: Dict[str, str]
    data: Any
