# Staff panel: improvements plan

> Note: `plan.md` pehle franchise-model ka discussion tha. Wo purana content git history mein hai
> (`git show eadaa3a:plan.md`). Ye file ab sirf staff panel ka plan hai.

Staff = franchise ka employee. Owner usko permissions deta hai (franchise panel > Staff Members).
Staff panel `apps/staff` (port 3005) hai.

## 1. Abhi kya hai

Sidebar ke hisaab se, har item ek permission ke peeche:

| Page | Permission | Server par scope |
|---|---|---|
| Dashboard | koi nahi | franchise-wise stats |
| Bookings (assign, cancel, request assign) | `manage_bookings` | franchise ki bookings |
| Partners | `manage_partners`, `verify_partners` | franchise ke partners |
| Customers | `manage_customers` | franchise ke customers |
| Support | `manage_support` | franchise ke tickets |
| Banners | `manage_banners` | sirf apni franchise ke |
| Coupons | `manage_coupons` | sirf apni franchise ke |
| Notifications | koi nahi | apne |

Catalog (category, sub-category, package) staff ke liye **band** hai. Server `FORBIDDEN` deta hai.
Wo sirf admin aur franchise owner ke paas hai.

## 2. Jo galat ya adhoora hai (pehle ye theek karo)

1. **Dead catalog code.** Staff app mein ab bekaar ban chuke files abhi bhi hain:
   `categories-table`, `subcategories-table`, `packages-table`, `services-table`,
   `add-category-modal`, `add-subcategory-modal`, `package-form-modal`,
   `package-addons-section`, `package-features-section`, aur routes `categories`, `category.$id`,
   `subcategory.$id`, `services`, `service.$id`. Sidebar se link hata diya, par URL
   `/services` seedha kholo to page khulta hai aur API error dikhata hai.
   **Kaam:** ye files aur routes delete karo.
2. **Galat permission option.** Franchise panel ke staff form mein "Services & Packages"
   (`manage_services`) abhi bhi diya jata hai. Isse staff ko kuch nahi milta, kyunki server
   catalog staff ko deta hi nahi. Owner ko lagta hai access diya.
   **Kaam:** is option ko form se hatao, ya iska matlab badlo (point 4 dekho).
3. **Dashboard bekaar calls karta hai.** `staff-dashboard-stats` abhi bhi `services.packages.list`
   aur `services.categories.list` chalata hai (sirf count ke liye) jabki staff ko catalog dikhana
   hi nahi. **Kaam:** ye cards aur calls hatao, banner/coupon/booking/support ke count rakho.
4. **Do permissions ka screen hi nahi.**
   - `manage_franchise_services`: server par staff service ka price ya on/off badal sakta hai,
     par staff panel mein koi page nahi.
   - `view_reports`: franchise wallet ki reading is par chalti hai, par staff panel mein koi
     reports ya earnings page nahi.

## 3. Improvements (zaroori pehle)

### A. Safai (chhota kaam, pehle karo)
- Dead catalog files aur routes hatao (point 2.1).
- `manage_services` option hatao ya naya naam do (2.2).
- Dashboard se catalog wale cards hatao (2.3).

### B. Naye pages jo permissions ke hisaab se chahiye
1. **Services & Pricing** (`manage_franchise_services`): franchise ki services par apna price
   aur on/off. Franchise panel ke `services-view` jaisa, par bina "My Catalog" ke.
2. **Reports** (`view_reports`): franchise ki bookings, revenue, top partners. Paisa
   (withdraw, bank) **nahi**: wo sirf owner ka hai.
3. **Booking detail ko behtar karo:** payment status (paid ya nahi), refund ka status, aur
   partner ki earning ka split (partner / royalty / franchise) read-only dikhao.

### C. Roz ke kaam ko tez karo
- **Booking assign:** nearest available partner upar dikhao (distance ke saath). Abhi staff
  list mein se haath se dhoondhta hai.
- **Bookings table:** filters (status, date, partner), search (booking number, customer phone),
  aur "aaj ki unassigned bookings" ka ek tab.
- **Support ticket:** priority, kisne reply kiya, aur "mere assigned tickets" filter.
- **Partner verification queue:** pending partners ki alag list, documents ek hi screen par.
- **Notifications:** nayi booking, nayi ticket aur partner request par sound ya badge.

### D. Coupon aur banner
- Coupon: kitni baar use hua, kitna discount gaya (usage count).
- Banner: preview ki customer ko kaise dikhega.
- Dono mein "ye global hai, edit nahi hoga" ka saaf label (staff sirf apni franchise ke dekhta hai).

### E. Safety aur record
- **Audit log:** staff ne kya badla (assign, cancel, coupon, price). Owner ko franchise panel
  mein dikhe.
- **Cancel booking:** reason zaroori ho, aur refund kaun karega ye saaf likha ho.
- **Session:** idle logout, aur owner ko "staff last active" dikhe.
- **Permission badalne par** staff ka menu bina logout ke update ho.

### F. Staff ka apna dashboard
- Aaj ka kaam: unassigned bookings, khule tickets, pending partner verification.
- Mere numbers: maine aaj kitni bookings assign kiyi, kitne tickets band kiye.

## 4. Permission ka final nakshaa

| Permission | Kya milta hai | Panel |
|---|---|---|
| `manage_bookings` | assign, cancel, request assign | staff |
| `manage_partners` | partners dekho, edit | staff |
| `verify_partners` | partner approve ya reject | staff |
| `manage_customers` | customers dekho | staff |
| `manage_support` | tickets | staff |
| `manage_banners` | apni franchise ke banners | staff |
| `manage_coupons` | apni franchise ke coupons | staff |
| `manage_franchise_services` | service ka price aur on/off | staff (naya page, B1) |
| `view_reports` | bookings aur revenue report (paisa nikalna nahi) | staff (naya page, B2) |
| `manage_services` | **hatao** (catalog sirf owner aur admin ka) | n/a |

Hamesha owner ke liye reh: bank account, withdraw, staff banana, catalog banana.

## 5. Phases

1. **Phase 1, safai (A):** dead code, galat permission, dashboard. Chhota aur bina risk.
2. **Phase 2, naye pages (B):** Services & Pricing, Reports, booking detail mein payment/split.
3. **Phase 3, tezi (C, D):** assign suggestion, filters, search, coupon usage.
4. **Phase 4, safety (E, F):** audit log, session, staff dashboard.

Har phase ke baad: `pnpm --filter server e2e` (staff ke checks wahan hain) aur staff panel ko
browser mein khol kar dekho. Pichli baar UI sirf typecheck hui thi, browser mein nahi dekhi gayi.

## 6. Sawaal jo tumhe decide karne hain

1. `manage_services` permission **hata dein**, ya staff ko franchise ki apni services mein
   **sirf price/on-off** dein? (Meri salah: hata do, kyunki `manage_franchise_services` ye kaam
   already karta hai.)
2. Kya staff ko booking ke payment ya refund ka status dikhna chahiye? (Meri salah: haan, par
   sirf padhne ke liye.)
3. Kya staff booking cancel kar sake, ya sirf owner? Abhi `manage_bookings` wale staff kar sakte hain.
4. Reports mein revenue dikhe ya sirf bookings ki ginti? (Revenue dikhe to owner ka paisa staff
   ko dikhta hai.)
5. Staff kitne ho sakte hain ek franchise mein? Koi limit?
