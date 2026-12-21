"""FastAPI backend endpoint and validation tests for API-Client-Platform."""

import sys
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock, patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main
import models


class TestAPIClientPlatformBackend(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        self.TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        models.Base.metadata.create_all(bind=self.engine)

        def override_get_db():
            db = self.TestingSessionLocal()
            try:
                yield db
            finally:
                db.close()

        main.app.dependency_overrides[main.get_db] = override_get_db
        self.client = TestClient(main.app)

    def tearDown(self):
        main.app.dependency_overrides.clear()
        models.Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()

    def test_root_and_health_endpoints(self):
        root = self.client.get("/")
        self.assertEqual(root.status_code, 200)
        self.assertIn("message", root.json())

        health = self.client.get("/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json(), {"status": "ok"})

    def test_environments_crud_and_404_handling(self):
        created = self.client.post(
            "/api/environments",
            json={"name": "Staging", "variables": [{"key": "BASE_URL", "value": "https://api.example.com", "enabled": True}]},
        )
        self.assertEqual(created.status_code, 200)
        env_id = created.json()["id"]

        listed = self.client.get("/api/environments")
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(len(listed.json()), 1)

        updated = self.client.put(
            f"/api/environments/{env_id}",
            json={"name": "Production", "variables": []},
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["name"], "Production")

        missing_update = self.client.put("/api/environments/9999", json={"name": "Ghost", "variables": []})
        self.assertEqual(missing_update.status_code, 404)

        deleted = self.client.delete(f"/api/environments/{env_id}")
        self.assertEqual(deleted.status_code, 200)

        missing_delete = self.client.delete(f"/api/environments/{env_id}")
        self.assertEqual(missing_delete.status_code, 404)

    def test_collections_and_saved_requests_crud(self):
        col = self.client.post("/api/collections", json={"name": "Auth APIs"})
        self.assertEqual(col.status_code, 200)
        col_id = col.json()["id"]

        req = self.client.post(
            "/api/saved_requests",
            json={
                "collection_id": col_id,
                "name": "Get Users",
                "method": "GET",
                "url": "https://jsonplaceholder.typicode.com/users",
                "headers": [],
                "query_params": [],
                "body_type": "none",
                "body_content": "",
                "auth": {"type": "none"},
            },
        )
        self.assertEqual(req.status_code, 200)
        self.assertEqual(req.json()["name"], "Get Users")

        self.assertEqual(self.client.delete(f"/api/collections/{col_id}").status_code, 200)
        self.assertEqual(self.client.delete(f"/api/collections/{col_id}").status_code, 404)

    def test_proxy_rejects_invalid_url_scheme_and_records_mocked_response(self):
        bad = self.client.post(
            "/api/proxy",
            json={"method": "GET", "url": "file:///etc/passwd", "headers": [], "body_type": "none", "body_content": ""},
        )
        self.assertEqual(bad.status_code, 400)

        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.content = b'{"ok": true}'
        mock_resp.headers = {"content-type": "application/json"}
        mock_resp.json.return_value = {"ok": True}

        mock_client = AsyncMock()
        mock_client.__aenter__.return_value = mock_client
        mock_client.request.return_value = mock_resp

        with patch("main.httpx.AsyncClient", return_value=mock_client):
            ok = self.client.post(
                "/api/proxy",
                json={"method": "GET", "url": "https://api.example.com/status", "headers": [], "body_type": "none", "body_content": ""},
            )
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(ok.json()["status"], 200)
        self.assertEqual(ok.json()["data"], {"ok": True})


if __name__ == "__main__":
    unittest.main()
