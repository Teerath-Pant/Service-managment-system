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

## CI/CD: GitHub Actions se VPS par deploy

```
pull request      -> sirf check (typecheck, server tests, backend build)
push / merge main -> check, pass hone par VPS par deploy
```

Workflow: `.github/workflows/deploy.yml`. VPS par chalne wali script: `scripts/deploy.sh`
(workflow use SSH se pipe karta hai, isliye hamesha usi commit ki script chalti hai).
Deploy mein yeh order chalta hai, aur pehli failure par ruk jata hai:
`git fetch` + commit checkout -> `pnpm install --frozen-lockfile` -> backend build -> `db:migrate`
-> `pm2 restart` -> `docker compose up -d --build` (frontends) -> health check.
`apps/app` (mobile) ya sirf `.md` badalne par pipeline nahi chalti.

### Ek baar VPS par setup

Upar wala "production" setup (`.env`, `apps/server/.env`, docker infra, pm2, nginx) pehle ek baar hona chahiye.
Pipeline sirf updates karti hai, naya server set up nahi karti.

1. Root nahi, ek alag user (jaise `deploy`) jo `docker` group mein ho. `node` (22+), `pnpm`, `pm2`, `git`, `curl`, `flock`
   usi user ke PATH mein hon, aur `pm2` bhi usi user ke naam se chal raha ho (`pm2 startup`).
   Workflow `bash -l` se login shell kholta hai, to agar `node`/`pnpm`/`pm2` nvm jaisi jagah install hain to unka PATH
   `~/.profile` mein export karo (sirf `~/.bashrc` mein rakha to SSH se nahi dikhega).
2. Repo usi user se clone ho (jaise `/srv/premiumserve`) aur wahan `git fetch` bina password ke chale
   (private repo ho to read-only deploy key lagao).
3. Workflow ke liye alag SSH key banao:

```sh
ssh-keygen -t ed25519 -f deploy_key -C "github-actions-deploy" -N ""
ssh-copy-id -i deploy_key.pub deploy@<VPS_IP>      # ya .pub ko ~/.ssh/authorized_keys mein daalo
ssh-keyscan -p 22 <VPS_IP>                         # fingerprint apni aankh se match karke VPS_KNOWN_HOSTS mein
```

### GitHub secrets

Repo -> Settings -> Secrets and variables -> Actions (ya Environments -> `production`).

| Secret | Kya daalna hai |
| --- | --- |
| `VPS_HOST` | VPS ka IP ya hostname |
| `VPS_USER` | deploy user ka naam |
| `VPS_SSH_KEY` | `deploy_key` (private) ka poora content, BEGIN/END lines ke saath |
| `VPS_KNOWN_HOSTS` | `ssh-keyscan` ka output |
| `VPS_APP_DIR` | VPS par repo ka path, jaise `/srv/premiumserve` |
| `VPS_PORT` | optional, default 22 |

Repo Settings -> Branches mein `main` par "Typecheck, tests, backend build" ko required check banana accha rahega.
Environment `production` mein required reviewer lagaoge to har deploy approval ke baad chalega.

### Franchise / staff panels

Pipeline har deploy par paanchon frontends (`user partner admin franchise staff`) build karti hai. Workflow `DEPLOY_FRONTENDS`
khud bhejta hai, to VPS `.env` ki purani `DEPLOY_FRONTENDS=user partner admin` line ka asar nahi padta.

`franchise` aur `staff` tabhi build hote hain jab VPS ke root `.env` mein inki apni `PORT_FRANCHISE` / `PORT_STAFF` aur
`VITE_SERVER_URL_FRANCHISE` / `VITE_SERVER_URL_STAFF` asli value ke saath hon (`localhost` nahi, wo `.env.example` ki value hai).
Na hon to baaki frontends deploy ho jaate hain, par run laal (exit 3) hota hai aur log mein likha aata hai kaunsi key daalni hai.
Key daalo, phir Actions -> CI and deploy -> Run workflow.

Public site ke liye bhi chahiye (build ke liye nahi):

1. Dono ke domain decide karo, DNS A record VPS par, phir `deploy/nginx/panels.conf.example` copy karke
   hostnames badlo aur `certbot --nginx` chalao (steps us file ke upar likhe hain).
2. `apps/server/.env` mein exact origin daalo (khali value mat chhodna, server start nahi hoga):
   `CORS_ORIGIN_FRANCHISE=https://<franchise domain>` aur `CORS_ORIGIN_STAFF=https://<staff domain>`.

### Job start code (OTP)

Partner "I've arrived" dabata hai to customer ko 6 digit ka code milta hai; customer partner ko batata hai,
partner code daalta hai, tab job start hoti hai. `apps/server/.env`:

- `START_OTP_ENABLED=true` se chalu hota hai (default `false`). **Mobile apps abhi code nahi maangte**, to chalu karte hi
  purani mobile builds se job start nahi hogi ("Ask the customer for the 6-digit start code..."). Pehle mobile mein code wali screen aaye.
- `START_OTP_DUMMY=123456` (koi bhi 6 digit): master OTP. Jab tak SMS service nahi hai, har booking ka code yahi hoga.
  Code app mein kahin nahi dikhta, sirf SMS se customer ke phone par jayega. SMS service lagte hi ise khaali karo,
  warna yeh code jaanne wala bina customer ke job start kar sakta hai.
- SMS service: sirf `apps/server/src/lib/otp-sender.ts` mein "CONNECT THE OTP SERVICE HERE" wali jagah apna sender likhna hai.
- Env badalne ke baad backend restart karo (pipeline deploy khud karta hai).

### Dhyan rakhne wali baatein

- **Rollback:** kharab commit ko `git revert` karke main par push karo, pipeline wapas deploy kar degi.
  Jo migrations chal chuki hain wo undo nahi hoti.
- **Migrations:** deploy ke time purana backend tab tak chalta rehta hai jab tak naya restart na ho, isliye migration
  purane code ke saath compatible rakho (pehle column/table jodo, purana hatana agle deploy mein).
- VPS ke repo mein kisi tracked file mein local edit ho to deploy refuse kar deta hai (edit khud nahi mitata).
- `db:seed` / `db:reset` pipeline kabhi nahi chalati.
- `VITE_*` build time par bake hote hain, root `.env` mein URL badlo to ek deploy dobara chalao
  (Actions -> CI and deploy -> Run workflow).
- Ek time par ek hi deploy chalta hai (GitHub `concurrency` aur VPS par `flock`).
