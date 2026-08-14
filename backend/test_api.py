import unittest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.api import app
from backend.database import Base, get_db


class ApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=cls.engine)
        cls.session_factory = sessionmaker(bind=cls.engine)

        def override_db():
            database = cls.session_factory()
            try:
                yield database
            finally:
                database.close()

        app.dependency_overrides[get_db] = override_db
        cls.client = TestClient(app)

    @classmethod
    def tearDownClass(cls):
        app.dependency_overrides.clear()
        cls.engine.dispose()

    def test_create_redirect_and_count_visit(self):
        created = self.client.post(
            "/api/shorten",
            json={"original_url": "https://example.com/integration-test"},
        )
        self.assertEqual(created.status_code, 201)
        payload = created.json()
        self.assertEqual(payload["visit_count"], 0)

        redirected = self.client.get(
            f"/r/{payload['short_id']}",
            follow_redirects=False,
        )
        self.assertEqual(redirected.status_code, 307)
        self.assertEqual(
            redirected.headers["location"],
            "https://example.com/integration-test",
        )

        stats = self.client.get(f"/api/links/{payload['short_id']}/stats")
        self.assertEqual(stats.status_code, 200)
        self.assertEqual(stats.json()["visit_count"], 1)

    def test_docs_allow_only_the_assets_required_by_swagger(self):
        response = self.client.get("/docs")

        self.assertEqual(response.status_code, 200)
        self.assertIn("Swagger UI", response.text)
        policy = response.headers["content-security-policy"]
        self.assertIn("script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net", policy)
        self.assertIn("style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net", policy)
        self.assertIn("img-src 'self' data: https://fastapi.tiangolo.com", policy)

    def test_rejects_local_and_credentialed_destinations(self):
        for unsafe_url in (
            "http://localhost/private",
            "http://127.0.0.1/admin",
            "https://user:password@example.com/private",
        ):
            with self.subTest(unsafe_url=unsafe_url):
                response = self.client.post(
                    "/api/shorten",
                    json={"original_url": unsafe_url},
                )
                self.assertEqual(response.status_code, 422)

    def test_missing_link_serves_friendly_page_for_browsers(self):
        response = self.client.get(
            "/r/does-not-exist",
            headers={"Accept": "text/html"},
        )
        self.assertEqual(response.status_code, 404)
        self.assertIn('<div id="root"></div>', response.text)

        api_response = self.client.get(
            "/r/does-not-exist",
            headers={"Accept": "application/json"},
        )
        self.assertEqual(api_response.status_code, 404)
        self.assertEqual(api_response.json()["detail"], "El enlace solicitado no existe.")


if __name__ == "__main__":
    unittest.main()
