# Franchise Model: Discussion & Plan

Status: **paise ka flow, price aur catalog ownership decided** (section 3 to 6). Bache hue sawal section 10 me. Implement Phase 1 se.

## 1. Idea

- Hum (company / admin) apni service **franchise ke taur pe doosre logon ko dete hain**.
- Franchise apne **area (pincode)** me kaam karta hai, apne partners rakhta hai.
- Franchise ki earning me se **hum apna share** lete hain.
- Har franchise ke **under uska staff** kaam karta hai (Staff panel), franchise owner staff ko control karta hai (Franchise panel).

Roles: `admin` (hum) → `franchise` (owner) → `staff` (franchise ka) → `partner` (field worker) → `customer`.

## 2. Abhi code me kya already hai

| Cheez | Kahan | Haal |
|---|---|---|
| Franchise table (`name, city, state, status, commissionPercentage`) | `packages/db/src/schema.ts` `franchises` | Hai |
| Pincode → franchise (ek pincode ka sirf ek franchise) | `franchise_areas`, `apps/server/src/lib/franchise.ts` | Hai |
| Owner + staff ek table me (`franchise_members`, staff ki `permissions`) | schema.ts | Hai |
| Booking, partner, payout, earning, support ticket, audit log pe `franchiseId` | schema.ts | Hai |
| Franchise ke apne services on/off (`franchise_services`) | `modules/franchise-services` | Hai |
| Franchise panel: bookings, customers, partners, staff, services, earnings, reports, support, settings | `apps/franchise` | Hai |
| Staff panel (permission based): bookings, catalog, coupons, banners, partners, customers, support | `apps/staff` | Hai |
| Login guard: franchise/staff tabhi login kare jab franchise `active` ho | `packages/auth/src/auth.ts` | Hai |
| Booking complete hone pe earning ka split | `modules/bookings/service.ts` (~line 1318) | Hai, par purana model (partner se dono cut). Section 3 ke hisaab se badlega |

## 3. Decided: paise ka flow (tumhare jawab ke hisaab se)

Status: **Decided.** Neeche wale points ab final maane gaye hain. Jahan meri taraf se assumption hai wahan "(assumption)" likha hai, galat ho to batao.

### 3.1 Money flow

1. Customer **payment gateway** se pay karta hai. Paisa **admin ke gateway account** me aata hai (access sirf admin ke paas).
2. **Job complete** hote hi partner ka hissa **partner wallet me dikhne lagta hai** (turant credit entry).
3. Partner wo hissa **1 hafte baad withdraw** kar sakta hai (pehle nahi).
4. **1 hafte baad hi** franchise ko uska bacha hua hissa milta hai.
5. Hamara (company ka) hissa **gateway account me hi rehta hai**, kisi ko transfer nahi hota.

### 3.2 Split ka model (Option A: franchise-first)

```
gross (customer ne diya)
  - partner share        -> partner wallet (job complete pe dikhe, 7 din baad withdraw)
  = franchise ki earning
      - hamara royalty (X% of franchise ki earning) -> gateway pe hi rahe (company)
      = franchise ka net  -> 7 din baad franchise ko
```

- **Partner share %**: pehle **franchise-wise** value dekho, na ho to **global** value. (Franchise ki priority.)
- **Royalty %** (hamara share): franchise-wise, `franchises.commissionPercentage` ka matlab ab "royalty" hoga.
- Teeno hisse paise (paisa) me round karke store ho, aur **partner + franchise net + royalty = gross** hamesha. Rounding ka bacha paisa royalty me jaye (assumption).
- Rate **booking complete ke time freeze** hota hai (`partner_earnings` me store), baad me rate badle to purani bookings pe asar nahi.

### 3.3 Hold period

- `partner_earnings.availableAt` = completedAt + hold days. **Cron ki zaroorat nahi**: 7 din baad wali rows apne aap "available" gini jaati hain (`availableAt <= now`), status flip karne wala job nahi hai (isliye fail hone ka risk bhi nahi).
- Partner ka balance = `available` earnings - withdrawals. `pending` alag dikhega ("7 din baad milega").
- Franchise ka balance bhi isi tarah: 7 din baad `available`, phir payout.
- Hold ke andar refund / cancel aaya to earning **reverse** (ledger me reversal entry), kyunki paisa abhi hamare paas hai.
- **7 din ke baad refund (decided):** partner aur franchise ka diya ja chuka hissa **unki agli earning / payout se kaata jayega.** Ledger me `reversal` (debit) entry banegi, balance negative ja sakta hai. Jab tak balance negative hai, withdraw / payout nahi hoga, nayi earnings pehle isme adjust hongi. Customer ko refund wallet credit hi milega (refund policy).

### 3.4 Payout kaun karega

- **Partner payout**: partner withdraw request daalta hai, **admin** gateway se bhejta hai (`markPaid`, jo already bana hai). Bas 7 din wali condition add karni hai.
- **Franchise payout**: 7 din baad admin franchise ko uska net bhejta hai (naya `franchise_payouts`, same pattern). Auto ya admin approve (assumption: admin approve, baad me auto).

## 4. Schema me kya badlega

1. `franchises`: `partnerSharePercentage` (nullable, null = global use karo), `commissionPercentage` ko royalty maano (naam badalna optional, comment likho).
2. `platform_settings`: global `partnerSharePercentage` (abhi sirf `commissionPercentage` hai) aur `holdDays` (default 7).
3. `partner_earnings`: columns `partnerAmount`, `franchiseAmount`, `platformRoyalty`, `availableAt` (completedAt + 7 din); status me `available`/`reversed`. Check constraint: teeno ka jod = gross. Purana `platformFee`/`franchiseFee` migrate ya replace karo.
4. Naya **`franchise_ledger`** (credit / reversal / payout entries, balance = sum). `wallet_transactions` ka pattern reuse karo.
5. Naya **`franchise_payouts`** (`partner_payouts` jaisa): franchise ko hamara payout, status, reference.
6. **Price override**: `franchise_services` me `priceOverride` (base + discount) rakho. Booking ka price: franchise override ho to wo, warna global package price.
7. **Franchise-scoped catalog**: `service_categories`, `service_sub_categories`, `service_packages` me nullable `franchiseId` (null = global, admin ka). Franchise apne bana/edit kar sakta hai, global wale sirf dekh/on-off + price override.
8. **Coupons / banners**: `franchiseId` nullable (banners pe line ~520, coupons pe check karo).
9. Audit: rate / price / override badalne pe `audit_logs` entry.

## 5. Price ki priority

```
price = franchise price override (agar hai)
        else global package price
```
Wahi priority partner share % pe: franchise-wise, warna global.

## 6. Kaun kya kar sakta hai

| | Admin (hum) | Franchise owner | Staff (franchise ka) | Partner |
|---|---|---|---|---|
| Franchise banana / pincode / royalty set | Haan | Nahi | Nahi | Nahi |
| Franchise suspend | Haan | Nahi | Nahi | Nahi |
| Global category / sub-category / package | Haan | Sirf dekhe, on/off, price override | Nahi | Nahi |
| Apni category / sub-category / package | Haan | **Haan** (franchise-scoped) | Nahi (assumption) | Nahi |
| Banners | Haan | Haan (assumption) | **Haan** (`manage_banners`) | Nahi |
| Coupons | Haan | Haan (assumption) | **Haan** (`manage_coupons`) | Nahi |
| Staff add/remove, permissions | Haan | Haan | Nahi | Nahi |
| Bookings / partners / customers | Sab | Sirf apni franchise | Permission ke hisaab se, sirf apni | Apni |
| Earnings & payout | Sab | Sirf apna | `view_reports` permission | Apni (wallet) |

Staff panel me ab **sirf banners, coupons** (aur bookings/partners/customers/support) rahenge. Categories / sub-categories / packages / services pages staff panel se hata do ya sirf dekhne ke liye rakho; edit franchise owner aur admin ke paas.

## 7. Franchise onboarding flow

1. Admin franchise banata hai (naam, city, pincodes, royalty %, contact).
2. Admin owner ka login banata hai (`role = franchise` + `franchise_members` row). Welcome email jata hai (code me already hai).
3. Owner login karke staff add karta hai, permissions deta hai.
4. Franchise apne partners onboard / approve karta hai, services on/off karta hai.
5. Customer pincode daale to us franchise ki services dikhein, booking us franchise ki ho.
6. Booking complete: partner wallet me turant, 7 din baad withdraw; franchise ka hissa 7 din baad payout.

Missing: admin se franchise **banane ka poora UI** + owner login create karne ka flow check karna hai (dev seed me maine owner/staff manually seed kiye hain).

## 8. Edge cases jo handle karne hain

- Pincode ka koi franchise nahi: booking block (abhi error aata hai, theek hai). Alternatively "company owned" default franchise.
- Franchise `suspended` ho jaye: nayi bookings band, chalu bookings ka kya? Login already block hota hai.
- Royalty rate badla: **purani bookings ka rate purana rahe** (rate booking complete ke time freeze, `partner_earnings` me store, jo already hota hai).
- Refund / cancel after complete: earning reverse karna padega (ledger me reversal entry).
- Franchise ek partner dusre franchise me: partner ek hi franchise ka (`partner_profiles.franchiseId` not null). Theek.
- Partner ka franchise change: purani earnings purane franchise ke naam rahein.

## 9. Implementation phases

**Phase 1: Paise ka model (blocking)**
- Schema: `platform_settings`, `franchises`, `partner_earnings` ke naye columns + migration.
- Booking-complete calculation badlo (partner %, franchise-wise then global; royalty; rounding; `packages/decimal`), tests.
- `availableAt` + cron jo `pending` ko `available` kare. Partner wallet: `pending` / `available` balance alag, withdraw sirf `available` se.

**Phase 2: Franchise ledger + payout**
- `franchise_ledger`, `franchise_payouts`, admin side "franchise statement" aur payout approve, franchise panel ka earnings page real data se jodo (UI already hai).
- Refund / cancel pe reversal entries.

**Phase 3: Price override + franchise-scoped catalog**
- `priceOverride`, `franchiseId` on catalog tables, price resolve helper (franchise then global) booking/cart/checkout me.
- Franchise panel me category / sub-category / package CRUD (apne scope me).

**Phase 4: Staff panel scope**
- Staff panel se catalog pages hatao, banners / coupons ko franchise-scoped karo (`franchiseId` filter).
- Har franchise/staff endpoint pe `franchiseId` check audit (data leak na ho).

**Phase 5: Admin franchise management**
- Franchise CRUD UI (pincodes, royalty, partner share %, status), owner login create, suspend/activate, audit.

**Phase 6: Payment gateway**
- Gateway integration (checkout, webhook, refund -> wallet credit, memory ki refund policy ke hisaab se). Isse pehle booking "completed" ka earning flow test data se chalega.

## 10. Open questions (ab bache hue)

1. Royalty fixed % hi rahegi ya slab / minimum monthly fee bhi?
2. Franchise payout auto hoga ya admin approve karega? (assumption: admin approve)
3. Franchise owner bhi banners / coupons bana sakta hai ya sirf staff? (assumption: dono)
4. Franchise ke apne banaye category / package global catalog me dikhe ya sirf uske pincode me? (assumption: sirf uske pincode me)
5. Franchise kitne staff rakh sakta hai, koi limit?
6. Hold period 7 din fixed ya admin se badal sake? (plan me `platform_settings.holdDays`)
7. Cash payment bhi allow hoga ya sirf gateway? (abhi sirf gateway maana hai)

## 11. Implementation status (2026-12-17)

Sab 6 phases ka backend ban gaya aur live server pe test hua: `pnpm --filter server e2e` (30 checks, sab pass) aur `pnpm --filter server test` (split ke unit tests).

| Phase | Kya bana | Test |
|---|---|---|
| 1 Paise ka model | Split (partner share, royalty, franchise net) `lib/earnings.ts`; 7-din hold (`availableAt`); partner share franchise-wise phir global; `platform_settings.partnerSharePercentage/holdDays` | unit + e2e |
| 2 Ledger + payout | `franchise_payouts`, franchise wallet (summary / transactions / payouts / bank / withdraw), admin franchise payouts (markPaid / markFailed); refund rules (hold ke andar reverse, baad me agli earning se kate, negative balance) | e2e |
| 3 Price + catalog | `franchise_services.priceOverride*` (booking aur catalog list me franchise price pehle); category / sub-category / package me `franchiseId`; franchise owner apna catalog bana sakta hai, global ko sirf admin | e2e |
| 4 Staff scope | Staff catalog nahi badal sakta; banners aur coupons franchise-scoped (staff apne hi dekhta hai, public pe global + us area ke) | e2e |
| 5 Admin franchise management | Franchise form me partner share %, royalty label; global partner share editor (admin partners page); franchise create + owner login pehle se tha | typecheck |
| 6 Payment gateway | `payments.pay` + `lib/payment-gateway.ts`: **abhi sirf "test" gateway** (keys nahi). Real gateway (Razorpay etc.) = ek `charge` adapter + webhook verify, baaki flow wahi rehta hai | e2e (test gateway) |

UI jo jud gayi: franchise Earnings page (wallet, hold, withdraw, bank), franchise Services page (apna price + on/off), admin Payouts page me "Franchise Payouts", admin franchise form (partner share), partner wallet me "On Hold" card, staff sidebar se catalog hataya.

### Abhi bacha hua / dhyan rakhne wale
- **Customer apps** (user web, mobile) abhi `postalCode` nahi bhejte, isliye franchise ke apne category / banner / price unhe tab tak nahi dikhte jab tak wo area ka pincode API ko na dein (API ready hai).
- **Franchise panel me own catalog (category / package) banane ki UI nahi bani**; API ready hai (`services.*.create` franchise owner ke login se). Admin / staff wale forms reuse ho sakte hain.
- Package **features / addons** ab bhi franchise owner global packages pe bhi edit kar sakta hai (sirf staff band hai). Isko package ke `franchiseId` se check karna baaki hai.
- Cart ke andar dikhne wali price global hai; booking pe franchise price lagti hai.
- Payment ke bina bhi booking complete ho sakti hai (payment sirf record hota hai). Real gateway aane par "paid hi complete" rule lagana hai.
- 7 din ke baad refund me, agar partner / franchise ki agli earning aayi hi nahi, to admin ko manually dekhna padega.
