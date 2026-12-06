#!/bin/bash
set -euo pipefail
set -a
source "${ECORAEE_ENV_FILE:-/etc/ecoraee/runtime.env}"
set +a
exec .venv/bin/python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
