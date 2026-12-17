// pm2 process for the backend. Postgres, Redis and Garage run in docker
// (docker-compose.yml) and are reached on 127.0.0.1.
//
//   pnpm install --frozen-lockfile
//   (cd apps/server && pnpm exec tsdown --config-loader tsx)
//   (Node 22 cannot read tsdown.config.ts natively, so `pnpm build` needs Node 24.)
//   pm2 start ecosystem.config.cjs && pm2 save
//
// cwd is apps/server so dotenv loads apps/server/.env.
module.exports = {
  apps: [
    {
      name: "premiumserve-server",
      cwd: "./apps/server",
      script: "dist/index.mjs",
      interpreter: "node",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_memory_restart: "800M",
      kill_timeout: 5000,
      env: { NODE_ENV: "production" },
    },
  ],
};
