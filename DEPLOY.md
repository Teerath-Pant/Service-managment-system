Caddy file for garage

```
public-images.cdn.yourdomain.com {
    reverse_proxy localhost:3902 {
        header_up Host public-images.web.garage.localhost
        health_uri  /health
        health_port 3903
    }
}
```

## PremiumServe production (docker + host nginx)

| Domain | App | Container port (127.0.0.1) |
| --- | --- | --- |
| premiumserve.zanthiumtechnosoft.com | user (SSR, `apps/user/serve.mjs`) | 3001 |
| partnerpremiumserve.zanthiumtechnosoft.com | partner (SPA, nginx) | 3002 |
| adminpremiumserve.zanthiumtechnosoft.com | admin (SPA, nginx) | 3003 |

Har domain par `/rpc`, `/api`, `/ws`, `/media` host nginx se server container (3000) ko jaate hain,
isliye browser same-origin rehta hai. Backend pm2 mein chalta hai (`premiumserve-server`).
Postgres (PostGIS), Redis, Garage aur teeno frontends docker mein hain, sab 127.0.0.1 par.

```sh
cp .env.example .env            # phir passwords / URLs bharo (VITE_SERVER_URL_* har domain ka)
docker compose --profile full up -d --build   # postgres, redis, garage, user, partner, admin
sh scripts/garage-setup.sh      # private-docs bucket + public bucket website access

# backend (pm2). apps/server/.env mein DATABASE_URL / REDIS_URL / GARAGE_ENDPOINT 127.0.0.1 par point karte hain
pnpm install --frozen-lockfile
(cd apps/server && pnpm exec tsdown --config-loader tsx)   # Node 22; Node 24 par `pnpm build` bhi chalta hai
(cd packages/db && pnpm db:migrate)
pm2 start ecosystem.config.cjs && pm2 save
# update ke baad: build dobara karo, phir `pm2 restart premiumserve-server`
# (backend ko docker mein chalana ho to: docker compose --profile docker-server up -d server)

# host nginx + SSL
cp deploy/nginx/premiumserve.conf /etc/nginx/sites-available/premiumserve
ln -s /etc/nginx/sites-available/premiumserve /etc/nginx/sites-enabled/premiumserve
certbot --nginx --cert-name premiumserve.zanthiumtechnosoft.com \
  -d premiumserve.zanthiumtechnosoft.com \
  -d partnerpremiumserve.zanthiumtechnosoft.com \
  -d adminpremiumserve.zanthiumtechnosoft.com
```

`VITE_*` build time par bake hote hain: URL badle to `up -d --build` dobara chalao.
`pnpm db:seed` demo accounts (Password@123) banata hai, production par mat chalao.
