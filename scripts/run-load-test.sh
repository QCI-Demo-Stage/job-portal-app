#!/usr/bin/env bash
set -euo pipefail

HOST="${LOCUST_HOST:-http://localhost:3000}"
USERS="${LOCUST_USERS:-200}"
SPAWN_RATE="${LOCUST_SPAWN_RATE:-20}"
RUN_TIME="${LOCUST_RUN_TIME:-60s}"
THRESHOLD_MS="${LOCUST_RESPONSE_THRESHOLD_MS:-500}"

echo "Running Locust load test against ${HOST}"
echo "Users: ${USERS}, spawn rate: ${SPAWN_RATE}, duration: ${RUN_TIME}, threshold: ${THRESHOLD_MS}ms"

locust -f locustfile.py \
  --headless \
  --host "${HOST}" \
  --users "${USERS}" \
  --spawn-rate "${SPAWN_RATE}" \
  --run-time "${RUN_TIME}" \
  --exit-code-on-error 1 \
  --only-summary
