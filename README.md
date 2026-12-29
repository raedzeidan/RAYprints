# RAY Prints

Mobile-first Arabic (RTL) internal order management application based on the approved [Figma RAY design system](https://www.figma.com/design/pfxD7d2c8G34svu0CP9zJm/RAY-Prints?node-id=4-7).

## Run / Figma Make
- Install Node 20+ and run `npm ci`, then `npm run dev`. Production: `npm run build` (Vite, output `dist/`).
- In Figma Make create a new file, choose **Clone repository**, enter `https://github.com/raedzeidan/RAYprints`, select branch `main`, and clone. Start with `npm run dev`.
- The public HTTPS API endpoint is configured in `src/config.js`; an optional Vite variable `VITE_API_URL` overrides it. The browser does not need or receive a database password.
- Owner login: username `admin`. The initial password is provided privately outside this repository. Change it after the first login. No open registration. Never store passwords, customer data, bearer tokens or DATABASE_URL in GitHub or Figma Make prompts.
- To install on a supported mobile browser, publish over HTTPS and use Add to Home Screen. The UI supports responsive mobile viewports and safe areas. Internet is required; no offline order changes.

## Architecture
- React + Vite; Alexandria font packaged locally; Figma photographs/icons packaged locally; white/brand yellow/brown design tokens.
- HTTPS API deployed as Neon Function `rayapi`; Node.js + node-postgres. Runtime injects pooled DATABASE_URL. The main project is **RAY-Prints**, project ID `billowing-king-03863573`, main branch `br-lively-river-bgi3zezz`, database `ray_prints`. API: `https://br-lively-river-bgi3zezz-rayapi.compute.c-9.eu-central-1.aws.neon.tech/`.
- Owner account password uses salted scrypt; opaque random 30-day sessions stored only as hashes in DB; bounded login attempts; all product and order routes require authentication; first login forces password change. The frontend sends a bearer token rather than a database secret.
- For auditability deleting an order or product is a soft-delete, excluded from orders, financial totals, customer history. Deleting a product leaves existing order snapshots intact. Order prices/costs are snapshots and recomputed on the server using the current product catalogue on confirmation.
- Orders record confirmed/due dates, customer, phone, governorate, area, detailed address, multiple item customizations, design attachment, quantities, costs/prices, discount, shipping, deposit, status and timeline. Orders are created manually; no Instagram integration.
- Delivery 2 JD in Amman, 3 JD outside Amman by default, zero until a governorate is chosen or if all products include delivery. Editable at confirmation; shipping charge and cost are equal. Profit = product sales minus product costs minus discount. Deposit/remaining amounts are tracked separately from sales profit.
- Dates use Asia/Amman; latest item lead time determines default deadline. Default lead times for categories: baby 7 calendar days, worship 4, giveaways 10; editable per product. Jordan area list contains common options and allows a custom area via search.
- Production starts without example orders, products or customers. The category photos are reference assets, not actual business inventory; product images are uploaded by the owner. Test data exists only on a separate QA branch.
- In-app alerts are computed from due/late/ready status. No push notification or courier integration in this release.
- Product images/design attachments stored in Postgres as size-limited compressed data URLs for this initial small internal application; object storage is recommended at higher volume.
- Business fields can be empty. Unnamed products display a fallback label, unset costs/prices default to zero and lead time defaults by category. Missing phone numbers do not merge customers. Login credentials and at least one product per order remain required.
- Schema: `backend/migrations/001_initial.sql`, followed by `002_product_soft_delete.sql`; backend source `backend/index.mjs`, domain validation in `backend/model.mjs`. To redeploy, use `npm run build:api` and the Neon Functions deployment with the bundled `backend/dist/index.mjs` as the ZIP entry. Do not include credentials in the deployment source.
- `npm test` tests financial, deadline and validation rules. `npm run build` checks production frontend.

## Important
Keep the source repository private if you do not want the brand artwork and source code publicly visible. The current repository has public visibility; this does not make authenticated database records public. Do not enable arbitrary public signup or bypass the server auth check. Before opening the application to real business data, verify your published Make origin, HTTPS and owner credentials. The initial version has one owner account, no individual multi-user permissions, soft deletion only, and no offline synchronization.

## Account, categories and delivery settings
- Apply `backend/migrations/003_account_categories_delivery.sql` after migrations 001 and 002. Existing orders retain financial snapshots and original category labels; category IDs resolve renamed categories in the current UI.
- Settings supports updating the owner name, administrator login username (current password required for a login-name change), and Amman/outside-Amman delivery costs. Rates apply only to newly confirmed orders.
- More > Categories supports editing the original catalog categories and adding named categories with an image and default preparation days. All categories are available for product selection and the home carousel.
- The root apple-touch-icon PNG and precomposed fallback, manifest JSON and original icon path use an opaque full-yellow bitmap. Published iOS shortcuts may need reinstallation or removal of cached site data.

### Mobile scrolling and loading
- The navigation bar has its own reserved safe-area-aware dock; scrollable page content ends above it. Cards and horizontal category rows retain their intrinsic height.
- Existing built-in category photos are shown via compressed 480px WebP copies bundled with the app. Original full-resolution images and stored database values are unchanged. Icons are rendered as inline SVGs, not separate image resources; logo is bundled too.
- The service worker caches only immutable, hashed same-origin static build assets. No API data, order images uploaded by users, login data or HTML pages are cached.

### Inventory by color and product navigation
- Apply `backend/migrations/005_color_inventory.sql` after 003 (it also creates the earlier aggregate-inventory columns if absent). It replaces the existing order stock trigger without rewriting existing products or orders.
- When a product has colors, enter the current quantity for each; the total is calculated from the quantities. Existing products with multiple colors and only an aggregate quantity must be allocated manually; a known single-color quantity can be reused. Products without colors retain aggregate inventory.
- A new order reserves the exact chosen color in a database transaction. Out-of-stock colors and overselling are blocked. Deletion before delivery restores the originally reserved variant; if the variant no longer exists, the returned quantity stays unallocated in the aggregate until the owner allocates it. Delivered orders do not return stock.
- Product card titles wrap without a fixed height. Product/order flows have explicit close controls and deterministic return destinations.

### Mobile motion and feedback
- Page and navigation transitions, press states, step indicators, color/quantity selection, confirmation sheets, success and toast feedback use CSS and the browser Web Animations API (no additional runtime dependency). Form values, routes and stock logic are unchanged.
- Changes to visible catalog/order rows animate their layout without delaying saves/deletes. Bottom sheets retain a short, inert exit state; they cannot intercept taps or submit while closing.
- Authenticated startup uses a skeleton, and photos fade in over a placeholder without additional requests or a minimum loading delay. All motion respects the OS reduced-motion preference. Optional vibration works only on devices/browser implementations with the Vibration API; iOS Safari has visual feedback instead.
