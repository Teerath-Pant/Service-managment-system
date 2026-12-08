# Field Service Management

## Requirements

- Node 20+
- pnpm 9+
- Docker

## Setup

1. Copy env files and fill in variables:
   - `.env.example` → `.env` (root)
   - `apps/server/.env.example` → `apps/server/.env`
   - `apps/user/.env.example` → `apps/user/.env`
   - `apps/partner/.env.example` → `apps/partner/.env`
   - `apps/admin/.env.example` → `apps/admin/.env`
2. `pnpm i`
3. `pnpm docker:up`
4. `chmod +x ./scripts/garage-setup.sh` (if not already executable)
5. `./scripts/garage-setup.sh`
6. `pnpm db:migrate`
7. `pnpm dev`

| App | URL |
|---|---|
| Customer | http://localhost:3001 |
| Partner | http://localhost:3002 |
| Admin | http://localhost:3003 |
| Server | http://localhost:3000 |

Each web app has its own login cookie. The server accepts them through
`CORS_ORIGIN`, `CORS_ORIGIN_PARTNER` and `CORS_ORIGIN_ADMIN`.
