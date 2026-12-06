#!/bin/bash
set -euo pipefail

checkout="${ECORAEE_CHECKOUT:-$HOME/ecoraee}"
repo="git@github.com:JosueRBorja/EcoRAEE-Cloud.git"
env_file="${ECORAEE_ENV_FILE:-/etc/ecoraee/runtime.env}"
test -r "$env_file" || { echo "Falta el archivo de entorno de la API: $env_file" >&2; exit 1; }
command -v pm2 >/dev/null

if [[ ! -d "$checkout/.git" ]]; then
    git clone --branch main --single-branch "$repo" "$checkout"
fi
cd "$checkout"
[[ "$(git remote get-url origin)" == "$repo" ]] || { echo "El repositorio de origen no coincide." >&2; exit 1; }
[[ "$(git branch --show-current)" == main ]] || { echo "El despliegue necesita la rama main." >&2; exit 1; }
[[ -z "$(git status --porcelain)" ]] || { echo "El checkout tiene cambios locales." >&2; exit 1; }
git pull --ff-only origin main
python3.12 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements-aws.txt
export ECORAEE_ENV_FILE="$env_file"
pm2 startOrReload infrastructure/ecosystem.config.cjs --only ecoraee-api --update-env
for attempt in {1..15}; do
    if curl -fsS --max-time 3 http://127.0.0.1:8000/api/health; then
        printf '\n'
        pm2 save
        git rev-parse HEAD
        exit 0
    fi
    sleep 2
done
echo "La API no respondió después de iniciar PM2." >&2
exit 1
