# Project Overview: Web + Server

Field service app (Urban Company type). Customer service book karta hai, admin partner assign karta hai, partner kaam karta hai.

## 1. Monorepo structure

```
apps/
  web/      React frontend (Vite, port 3001)
  server/   Hono + oRPC backend (port 3000)
  app/      Expo mobile app (is doc me cover nahi hai)
packages/
  db/            Drizzle schema, migrations, DB errors
  auth/          better-auth setup + role helpers
  rpc-contract/  API ka contract (kaun si API, kya input, kya output)
  schemas/       Zod schemas (validation + types)
  shared/        Enums (Role, BookingStatus, ...)
  env/           Env variables (server.ts, web.ts)
  decimal/       Paise/amount calculation helpers
  config/        Shared TS/lint config
```

Package manager `pnpm` hai, build ke liye `turbo` use hota hai.

## 2. Local run

```
pnpm docker:up     # postgres, redis, adminer, garage (S3) start
pnpm db:migrate    # tables banao
pnpm dev           # server (3000) + web (3001) ek saath
```

| Cheez | URL |
|---|---|
| Customer site | http://localhost:3001 |
| Admin panel | http://localhost:3001/admin |
| Partner panel | http://localhost:3001/partner |
| API server | http://localhost:3000 |
| Adminer (DB UI) | http://localhost:8080 |

## 3. Request ka poora flow (ek example)

Example: partner panel apni profile load karta hai.

```
Browser (web)
  rpc.partners.profile.getMy.queryOptions()          apps/web/src/lib/rpc.ts
        |  POST http://localhost:3000/rpc/partners/profile/getMy  (cookie ke saath)
        v
Hono server                                          apps/server/src/app.ts
  CORS -> /rpc prefix -> createContext()             apps/server/src/rpc/context.ts
        |  cookie se session nikalta hai (better-auth)
        v
Procedure (permission check)                         apps/server/src/rpc/procedures.ts
  partnerProcedure: login hai? role = partner?  nahi to 401 / 403
        v
Router (module)                                      apps/server/src/modules/partner-profiles/router.ts
        v
Service (business logic + DB query)                  apps/server/src/modules/partner-profiles/service.ts
  db.query.partnerProfiles.findFirst({ where: { userId } })
        v
Postgres table: partner_profiles
```

Response wapas JSON me aata hai, aur TanStack Query use cache kar leta hai.

## 4. Server (`apps/server`)

### Entry
- `src/index.ts`: Hono app ko port 3000 par start karta hai.
- `src/app.ts`: saare routes yahin judte hain:
  - `/api/auth/*`: better-auth (sign up, login, logout, session).
  - `/rpc/*`: saari app APIs (oRPC).
  - `/media/*`: public images ko Garage (S3) bucket se stream karta hai.
  - `/`: health check, "OK" return karta hai.
  - `onError` interceptor: DB errors (unique, foreign key, check constraint, NOT_FOUND) ko user-friendly API errors me badalta hai.

### Contract-first API (oRPC)
API teen jagah define hoti hai:

1. **Contract**, `packages/rpc-contract/src/*.ts`: API ka naam, input aur output schema.
2. **Router**, `apps/server/src/modules/<module>/router.ts`: contract ko implement karta hai aur procedure (permission) lagata hai.
3. **Service**, `apps/server/src/modules/<module>/service.ts`: asli logic aur DB query.

URL path contract ke nesting se banta hai. `rpcContract.partners.profile.getMy` ka URL `/rpc/partners/profile/getMy` banta hai.

Contract web aur server dono share karte hain. Isliye web me type-safe client automatically ban jata hai, alag se API types likhne ki zarurat nahi.

### Procedures (permission levels)
`apps/server/src/rpc/procedures.ts` me ye levels hain:

| Procedure | Kaun call kar sakta hai |
|---|---|
| `publicProcedure` | Koi bhi, login zaruri nahi |
| `protectedProcedure` | Koi bhi logged-in user |
| `partnerProcedure` | Sirf `role = partner` |
| `adminProcedure` | Sirf `role = admin` |

Handler ke andar `context.user` me logged-in user milta hai, jaise `context.user.id`.

### Modules
`apps/server/src/rpc/router.ts` me saare modules jodte hain:

| API path | Module | Kaam |
|---|---|---|
| `customerProfiles` | customer-profiles | Customer profile, admin ke liye customers ki list |
| `addresses` | addresses | Customer ke addresses |
| `services.categories` / `subCategories` / `packages` | service-* | Catalog: category, sub-category, package (+ features, addons) |
| `partners.profile` | partner-profiles | Partner profile, documents (KYC), bank account, availability, location, aur admin approval |
| `partners.services` | partner-services | Partner kaun si services deta hai |
| `cart` | cart | Customer ka cart |
| `bookings` | bookings | Booking banana, cancel, reschedule, assign, status update, images |
| `coupons` | coupons | Coupon create/apply |
| `reviews` | reviews | Booking ke baad review |
| `dashboard` | dashboard | Admin dashboard stats |

### Auth (`packages/auth/src/auth.ts`)
- better-auth email + password login use karta hai. Session cookie me rehta hai (`httpOnly`, `sameSite: none`).
- `users` table me extra fields hain: `role` (default `customer`), `phone`, `isActive`.
- Naya user bante hi `customer_profiles` me uski row automatically ban jaati hai (databaseHooks).
- User `partner` tab banta hai jab wo become-partner form submit kare (`partners.profile.create`). `admin` role abhi sirf DB me haath se set hota hai.

### Storage (`apps/server/src/lib/storage.ts`)
- Garage ek S3-compatible storage hai, jo docker me chalta hai.
- Public bucket me category/service images rehti hain, jo `/media/<key>` se serve hoti hain.
- Private bucket me partner documents (KYC) rehte hain, jo signed URL se 5 min ke liye khulte hain.

### Database (`packages/db/src/schema.ts`)
Main tables:

- **Auth**: `users`, `sessions`, `accounts`, `verifications`
- **Customer**: `customer_profiles`, `addresses`
- **Partner**: `partner_profiles`, `partner_documents`, `partner_services`, `partner_availability`, `partner_locations`, `partner_bank_accounts`
- **Catalog**: `service_categories` > `service_sub_categories` > `service_packages` (+ `package_features`, `package_addons`)
- **Cart**: `carts`, `cart_items`, `cart_item_addons`
- **Booking**: `bookings`, `booking_items`, `booking_addons`, `booking_assignments`, `booking_status_history`, `booking_images`, `booking_cancellations`, `booking_reschedules`
- **Money**: `payments`, `refunds`, `coupons`, `coupon_usages`, `partner_earnings`, `partner_payouts`
- **Other**: `reviews`, `review_images`, `support_tickets`, `support_messages`, `notifications`, `device_tokens`, `notification_logs`, `audit_logs`

Schema badalne ke baad `pnpm db:generate` chalao (migration banegi), phir `pnpm db:migrate`.

## 5. Web (`apps/web`)

### Stack
React 19, Vite, TanStack Router (file-based routing), TanStack Query, Tailwind, sonner (toasts).

### Entry
- `src/main.tsx`: router banata hai aur `rpc` + `queryClient` ko router context me daalta hai.
- `src/routeTree.gen.ts`: **auto-generated** file hai, ise haath se edit mat karo. `routes/` folder me file add karne par Vite ise khud update karta hai.

### Important libs (`src/lib`)
| File | Kaam |
|---|---|
| `rpc.ts` | oRPC client. `VITE_SERVER_URL/rpc` par cookie ke saath call karta hai. Use: `rpc.x.y.queryOptions()` / `mutationOptions()` |
| `auth-client.ts` | better-auth client: `signIn`, `signUp`, `getSession`, `signOut` |
| `tanstack-query.ts` | Global QueryClient. Error aane par toast dikhata hai. Mutation ke `meta.invalidateQueryKeys` ke through cache refresh hota hai |
| `guest-cart.ts` | Bina login wala cart, `localStorage` me save hota hai |

### Routes (`src/routes`)
Har area ka ek layout `route.tsx` hai. Uska `beforeLoad` session aur role check karta hai.

| Folder | URL | Kaun dekh sakta hai | Redirect |
|---|---|---|---|
| `_user/` | `/`, `/service`, `/cart`, `/booking`, `/profile`, `/become-partner`, `/about-us`, `/contact-us` | Guest + customer | Admin ko `/admin`, partner ko `/partner` bhejta hai |
| `_auth/` | `/login`, `/sign-up` | Sirf logged-out user | Logged-in user apne panel par jaata hai |
| `admin/` | `/admin`, `/admin/bookings`, `/admin/categories`, `/admin/services`, `/admin/providers`, `/admin/customers`, `/admin/coupons` | Sirf `admin` | Baaki sab `/` par |
| `partner/` | `/partner`, `/partner/bookings`, `/partner/services`, `/partner/kyc`, `/partner/profile`, `/partner/address`, `/partner/bank-account`, `/partner/time-schedule` | Sirf `partner` | Baaki sab `/` par |

`_` se shuru hone wale folder (`_user`, `_auth`) URL me nahi aate, wo sirf layout group hain.

### Components (`src/components`)
- `ui/`: basic UI pieces (button, dialog, input, ...)
- `user/`: customer site (navbar, sliders, service cards, ...)
- `admin/`: admin tables, modals, booking dialogs, dashboard
- `partner/`: partner profile sections, assignment list, booking workflow
- `address/`, `review/`: shared features

### Web me API call ka pattern
```tsx
const listQuery = rpc.addresses.list.queryOptions({ input: { ... } });
const { data } = useQuery(listQuery);

const create = useMutation(
  rpc.addresses.create.mutationOptions({
    meta: { invalidateQueryKeys: [rpc.addresses.list.key()] },
  })
);
```

## 6. Business flow

1. **Catalog**: admin categories, sub-categories aur packages banata hai (`/admin/categories`, `/admin/services`).
2. **Customer**: package cart me daalta hai, address chunta hai, aur booking karta hai (`bookings.bookByCart`).
3. **Partner onboarding**: user `/become-partner` form bharta hai. Role `partner` ho jaata hai aur `approvalStatus = pending` rehta hai. Partner KYC documents, bank account aur availability daalta hai. Admin `/admin/providers` se documents verify karke partner ko approve karta hai.
4. **Assignment**: admin booking ko partner assign karta hai (`bookings.assign`). Partner `/partner/bookings` me accept ya reject karta hai.
5. **Booking status**:
   ```
   pending -> assigned -> accepted -> partner_arrived -> in_progress -> completed
                                       (beech me kabhi bhi: cancelled / refunded)
   ```
   Har status change `booking_status_history` me save hota hai.
6. **Review**: booking complete hone ke baad customer review deta hai.

## 7. Naya feature kaise add karein (checklist)

1. Table chahiye to `packages/db/src/schema.ts` me add karo, phir `pnpm db:generate` aur `pnpm db:migrate` chalao.
2. Zod schema `packages/schemas/src/<name>.ts` me banao.
3. Contract `packages/rpc-contract/src/<name>.ts` me banao aur `index.ts` me jodo.
4. Server par `apps/server/src/modules/<name>/router.ts` + `service.ts` banao aur `src/rpc/router.ts` me jodo.
5. Web me `rpc.<name>.<method>.queryOptions()` se call karo.
