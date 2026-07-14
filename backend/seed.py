from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
import schemas
import crud

models.Base.metadata.create_all(bind=engine)

def seed():
    db = SessionLocal()
    
    # Check if we already seeded
    if db.query(models.Environment).count() > 0:
        print("Already seeded.")
        return

    # Environments
    env1 = crud.create_environment(db, schemas.EnvironmentCreate(
        name="Production",
        variables=[
            schemas.VariableSchema(key="baseUrl", value="https://httpbin.org", enabled=True),
            schemas.VariableSchema(key="token", value="super-secret-token", enabled=True)
        ]
    ))
    
    env2 = crud.create_environment(db, schemas.EnvironmentCreate(
        name="Development",
        variables=[
            schemas.VariableSchema(key="baseUrl", value="http://localhost:8000", enabled=True),
        ]
    ))

    # Collections
    col1 = crud.create_collection(db, schemas.CollectionCreate(name="JSON Placeholder API"))
    col2 = crud.create_collection(db, schemas.CollectionCreate(name="HttpBin API"))

    # Requests
    crud.create_saved_request(db, schemas.SavedRequestCreate(
        collection_id=col1.id,
        name="Get Todos",
        method="GET",
        url="https://jsonplaceholder.typicode.com/todos",
    ))

    crud.create_saved_request(db, schemas.SavedRequestCreate(
        collection_id=col2.id,
        name="Post Data",
        method="POST",
        url="{{baseUrl}}/post",
        headers=[schemas.KeyValuePair(key="Content-Type", value="application/json", enabled=True)],
        body_type="raw",
        body_content='{\n  "hello": "world"\n}'
    ))

    print("Seeded successfully!")

if __name__ == "__main__":
    seed()
