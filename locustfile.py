"""
Locust load test for the Job Portal API.

Simulates login, job search, and application submission with response-time
assertions (< 500 ms per request).

Run with 200 concurrent users:
    locust -f locustfile.py --headless -u 200 -r 20 -t 60s --host http://localhost:3000
"""

from __future__ import annotations

import os
import random

from locust import HttpUser, between, task

RESPONSE_TIME_THRESHOLD_MS = int(os.getenv("LOCUST_RESPONSE_THRESHOLD_MS", "500"))
DEFAULT_HOST = os.getenv("LOCUST_HOST", "http://localhost:3000")
TEST_EMAIL = os.getenv("LOCUST_TEST_EMAIL", "candidate@example.com")
TEST_PASSWORD = os.getenv("LOCUST_TEST_PASSWORD", "password123")
TARGET_USERS = int(os.getenv("LOCUST_USERS", "200"))


def assert_response_time(response, endpoint: str, threshold_ms: int = RESPONSE_TIME_THRESHOLD_MS) -> bool:
    """Fail the request in Locust stats when response time exceeds the threshold."""
    elapsed_ms = response.elapsed.total_seconds() * 1000
    if elapsed_ms >= threshold_ms:
        response.failure(
            f"{endpoint} response time {elapsed_ms:.2f}ms exceeded threshold of {threshold_ms}ms"
        )
        return False
    return True


class UserBehavior(HttpUser):
    """Simulates a job seeker logging in, searching jobs, and submitting applications."""

    host = DEFAULT_HOST
    wait_time = between(1, 3)

    def on_start(self) -> None:
        self.token: str | None = None
        self.job_ids: list[str] = []

    def _auth_headers(self) -> dict[str, str]:
        if not self.token:
            return {}
        return {"Authorization": f"Bearer {self.token}"}

    @task(3)
    def login(self) -> None:
        with self.client.post(
            "/login",
            json={"email": TEST_EMAIL, "password": TEST_PASSWORD},
            name="/login",
            catch_response=True,
        ) as response:
            if not assert_response_time(response, "/login"):
                return

            if response.status_code != 200:
                response.failure(f"/login failed with status {response.status_code}")
                return

            try:
                payload = response.json()
            except ValueError:
                response.failure("/login returned invalid JSON")
                return

            self.token = payload.get("token") or payload.get("accessToken")
            if not self.token:
                response.failure("/login response missing token")
                return

            response.success()

    @task(5)
    def jobs(self) -> None:
        search_terms = ["engineer", "developer", "analyst", "manager", "designer"]
        with self.client.get(
            "/jobs",
            params={
                "q": random.choice(search_terms),
                "page": random.randint(1, 3),
                "limit": 10,
            },
            headers=self._auth_headers(),
            name="/jobs",
            catch_response=True,
        ) as response:
            if not assert_response_time(response, "/jobs"):
                return

            if response.status_code != 200:
                response.failure(f"/jobs failed with status {response.status_code}")
                return

            try:
                payload = response.json()
            except ValueError:
                response.failure("/jobs returned invalid JSON")
                return

            jobs = payload if isinstance(payload, list) else payload.get("jobs", payload.get("data", []))
            self.job_ids = [
                str(job.get("id") or job.get("jobId"))
                for job in jobs
                if isinstance(job, dict) and (job.get("id") or job.get("jobId"))
            ]
            response.success()

    @task(2)
    def apply(self) -> None:
        if not self.job_ids:
            job_id = os.getenv("LOCUST_DEFAULT_JOB_ID", "1")
        else:
            job_id = random.choice(self.job_ids)

        with self.client.post(
            "/apply",
            json={
                "jobId": job_id,
                "coverLetter": "Interested in this role and ready to contribute.",
            },
            headers=self._auth_headers(),
            name="/apply",
            catch_response=True,
        ) as response:
            if not assert_response_time(response, "/apply"):
                return

            if response.status_code not in (200, 201):
                response.failure(f"/apply failed with status {response.status_code}")
                return

            response.success()


# Document the expected load profile for operators and CI runners.
EXPECTED_CONCURRENT_USERS = TARGET_USERS
