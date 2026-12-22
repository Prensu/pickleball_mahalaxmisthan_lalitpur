.PHONY: setup env install db migrate seed dev dev-api dev-web types test check build

# First time: does everything, then run `make dev`.
setup: env install db migrate seed

# Create backend/.env with a random secret and admin password. Never overwrites an existing file.
env:
	@if [ -f backend/.env ]; then echo "backend/.env already exists, keeping it"; else \
	sed -e "s/^JWT_SECRET=.*/JWT_SECRET=$$(openssl rand -hex 32)/" \
	    -e "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=$$(openssl rand -hex 8)/" \
	    backend/.env.example > backend/.env; \
	echo "Created backend/.env. Your admin email and password are inside."; fi

install:
	cd backend && uv sync
	pnpm --dir frontend install --frozen-lockfile

# Start Postgres in Docker. Skip this if DATABASE_URL points to a hosted database.
db:
	docker compose up -d --wait db

migrate:
	cd backend && uv run alembic upgrade head

seed:
	cd backend && uv run python seed.py

# Run the API (port 8000) and the site (port 3000) together. Ctrl+C stops both.
dev:
	$(MAKE) -j2 dev-api dev-web

dev-api:
	cd backend && uv run uvicorn app.main:app --reload --port 8000

dev-web:
	cd frontend && pnpm run dev

# Rebuild the TypeScript types after changing the API.
types:
	cd backend && uv run python export_openapi.py > ../frontend/openapi.json
	cd frontend && pnpm exec openapi-typescript openapi.json -o src/types/api.d.ts
	rm frontend/openapi.json

# Tests use their own database, created here if it is missing.
test:
	-@docker compose exec -T db createdb -U pickleball pickleball_test 2>/dev/null
	cd backend && uv run pytest

check:
	cd backend && uv run ruff check . && uv run ruff format --check .
	pnpm --dir frontend typecheck

build:
	pnpm --dir frontend build
