#!/usr/bin/env bash
set -o errexit
(cd frontend && npm install --include=dev && npm run build)
cd backend
pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate
python manage.py ensure_admin
if [ -n "$DEMO_PASSWORD" ]; then python manage.py seed_demo; fi
