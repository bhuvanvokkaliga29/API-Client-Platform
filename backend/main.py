from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from urllib.parse import urlparse
import httpx
import os
import time

import models, schemas, crud, database
from database import engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Postman Clone API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Postman Clone API is running. Visit localhost:3000 for the frontend UI."}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/api/environments", response_model=List[schemas.Environment])
def read_environments(db: Session = Depends(get_db)):
    return crud.get_environments(db)

@app.post("/api/environments", response_model=schemas.Environment)
def create_environment(env: schemas.EnvironmentCreate, db: Session = Depends(get_db)):
    return crud.create_environment(db, env)

@app.put("/api/environments/{env_id}", response_model=schemas.Environment)
def update_environment(env_id: int, env: schemas.EnvironmentCreate, db: Session = Depends(get_db)):
    updated = crud.update_environment(db, env_id, env)
    if updated is None:
        raise HTTPException(status_code=404, detail=f"Environment {env_id} not found")
    return updated

@app.delete("/api/environments/{env_id}")
def delete_environment(env_id: int, db: Session = Depends(get_db)):
    deleted = crud.delete_environment(db, env_id)
    if deleted is None:
        raise HTTPException(status_code=404, detail=f"Environment {env_id} not found")
    return {"message": "Deleted"}

@app.get("/api/collections", response_model=List[schemas.Collection])
def read_collections(db: Session = Depends(get_db)):
    return crud.get_collections(db)

@app.post("/api/collections", response_model=schemas.Collection)
def create_collection(col: schemas.CollectionCreate, db: Session = Depends(get_db)):
    return crud.create_collection(db, col)

@app.post("/api/saved_requests", response_model=schemas.SavedRequest)
def create_saved_request(req: schemas.SavedRequestCreate, db: Session = Depends(get_db)):
    return crud.create_saved_request(db, req)

@app.delete("/api/collections/{col_id}")
def delete_collection(col_id: int, db: Session = Depends(get_db)):
    deleted = crud.delete_collection(db, col_id)
    if deleted is None:
        raise HTTPException(status_code=404, detail=f"Collection {col_id} not found")
    return {"message": "Deleted"}

@app.get("/api/history", response_model=List[schemas.History])
def read_history(db: Session = Depends(get_db)):
    return crud.get_history(db)

def save_to_history(db: Session, history_data: schemas.HistoryCreate):
    crud.create_history(db, history_data)

@app.post("/api/proxy")
async def proxy_request(req: schemas.ProxyRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    parsed_url = urlparse(req.url.strip())
    if parsed_url.scheme not in ("http", "https") or not parsed_url.netloc:
        raise HTTPException(status_code=400, detail="Proxy URL must use http or https with a valid host")

    headers = {h.key: h.value for h in req.headers if h.enabled}
    
    # We might need to handle body parsing based on body_type later
    data = req.body_content if req.body_type == "raw" else None
    verify_ssl = os.environ.get("PROXY_VERIFY_SSL", "true").lower() not in ("0", "false", "no")
    timeout_sec = float(os.environ.get("PROXY_TIMEOUT_SECONDS", "30"))

    start_time = time.time()
    try:
        async with httpx.AsyncClient(verify=verify_ssl, timeout=timeout_sec) as client:
            # Simple wrapper to allow all methods
            resp = await client.request(
                method=req.method,
                url=req.url,
                headers=headers,
                content=data
            )
            
            end_time = time.time()
            duration_ms = int((end_time - start_time) * 1000)
            size_bytes = len(resp.content)
            
            # Save history in background
            history_entry = schemas.HistoryCreate(
                method=req.method,
                url=req.url,
                headers=req.headers,
                body_type=req.body_type,
                body_content=req.body_content,
                response_status=resp.status_code,
                response_time=duration_ms,
                response_size=size_bytes
            )
            background_tasks.add_task(save_to_history, db, history_entry)
            
            try:
                resp_data = resp.json()
            except:
                resp_data = resp.text

            return {
                "status": resp.status_code,
                "time": duration_ms,
                "size": size_bytes,
                "headers": dict(resp.headers),
                "data": resp_data
            }
    except Exception as e:
        # Save failed history in background
        history_entry = schemas.HistoryCreate(
            method=req.method,
            url=req.url,
            headers=req.headers,
            body_type=req.body_type,
            body_content=req.body_content,
            response_status=0,
            response_time=0,
            response_size=0
        )
        background_tasks.add_task(save_to_history, db, history_entry)
        raise HTTPException(status_code=500, detail=str(e))
