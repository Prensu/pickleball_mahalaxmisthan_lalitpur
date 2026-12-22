.PHONY: install dev check build

install:
	pnpm --dir frontend install --frozen-lockfile

dev frontend:
	cd frontend && pnpm run dev 

check:
	pnpm --dir frontend typecheck

build:
	pnpm --dir frontend build
