# Field Service Management

## Requirements

- Node 20+
- pnpm 9+
- Docker

## Setup

1. Copy env files and fill in variables:
   - `.env.example` → `.env` (root)
   - `apps/server/.env.example` → `apps/server/.env`
   - `apps/web/.env.example` → `apps/web/.env`
2. `pnpm i`
3. `pnpm docker:up`
4. `chmod +x ./scripts/garage-setup.sh` (if not already executable)
5. `./scripts/garage-setup.sh`
6. `pnpm db:migrate`
7. `pnpm dev`
