from sqlalchemy.orm import Session
import models, schemas

def get_environments(db: Session):
    return db.query(models.Environment).all()

def create_environment(db: Session, env: schemas.EnvironmentCreate):
    db_env = models.Environment(name=env.name, variables=[v.dict() for v in env.variables])
    db.add(db_env)
    db.commit()
    db.refresh(db_env)
    return db_env

def update_environment(db: Session, env_id: int, env: schemas.EnvironmentCreate):
    db_env = db.query(models.Environment).filter(models.Environment.id == env_id).first()
    if db_env:
        db_env.name = env.name
        db_env.variables = [v.dict() for v in env.variables]
        db.commit()
        db.refresh(db_env)
    return db_env

def delete_environment(db: Session, env_id: int):
    db_env = db.query(models.Environment).filter(models.Environment.id == env_id).first()
    if db_env:
        db.delete(db_env)
        db.commit()
    return db_env

def get_collections(db: Session):
    return db.query(models.Collection).filter(models.Collection.parent_id == None).all()

def create_collection(db: Session, collection: schemas.CollectionCreate):
    db_col = models.Collection(name=collection.name, parent_id=collection.parent_id)
    db.add(db_col)
    db.commit()
    db.refresh(db_col)
    return db_col

def delete_collection(db: Session, collection_id: int):
    db_col = db.query(models.Collection).filter(models.Collection.id == collection_id).first()
    if db_col:
        db.delete(db_col)
        db.commit()
    return db_col

def create_saved_request(db: Session, req: schemas.SavedRequestCreate):
    db_req = models.SavedRequest(
        collection_id=req.collection_id,
        name=req.name,
        method=req.method,
        url=req.url,
        headers=[h.dict() for h in req.headers],
        query_params=[q.dict() for q in req.query_params],
        body_type=req.body_type,
        body_content=req.body_content,
        auth=req.auth.dict()
    )
    db.add(db_req)
    db.commit()
    db.refresh(db_req)
    return db_req

def get_history(db: Session):
    return db.query(models.History).order_by(models.History.created_at.desc()).limit(100).all()

def create_history(db: Session, history: schemas.HistoryCreate):
    db_history = models.History(
        method=history.method,
        url=history.url,
        headers=[h.dict() for h in history.headers],
        query_params=[q.dict() for q in history.query_params],
        body_type=history.body_type,
        body_content=history.body_content,
        response_status=history.response_status,
        response_time=history.response_time,
        response_size=history.response_size
    )
    db.add(db_history)
    db.commit()
    db.refresh(db_history)
    return db_history
