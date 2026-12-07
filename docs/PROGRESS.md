# HimaCraft — Project Progress

> Status values: `Not started`, `In progress`, `Blocked`, `Implemented — unverified`, `Verified complete`.

## Current position

- **Current phase:** Phase 14 — Frontend implementation and API integration (in progress).
- **Current task:** Phase 14.13 — Customer shopping cart frontend. The cart feature currently has its TypeScript models, add-item API function and add-item mutation/cache integration; the cart read query, cart page and remaining cart mutations/UI are not yet implemented.
- **Last completed milestone:** Phase 14.12 — Customer product detail page, manually verified. Phases 14.8–14.11 are also complete, including admin product image management, inventory frontend, customer category browsing and product catalogue.
- **Paused phase:** Phase 9 — Payments and Stripe webhooks (partially implemented; remaining work deliberately deferred).
- Coupons, discounts and promotional pricing are excluded from the project scope.
- Automated tests are deferred by user preference.
- Phase 6 endpoint verification was intentionally skipped. Phase 7 endpoint verification remains unconfirmed; Phase 14.13 will build on the existing backend cart contract.
- Phase 8 customer order endpoints were manually verified by the user; admin/staff endpoints were marked verified per user confirmation. The coupon/discount removal migration was applied, Prisma Client regenerated and backend TypeScript typecheck passed.
- Frontend builds and lint passed for the completed Phase 14.8–14.12 batches. The user manually verified the corresponding UI flows.

## Phase overview

| Phase | Scope | Status |
|---|---|---|
| 1 | Repository and project setup | Completed |
| 2 | Backend foundation and infrastructure | Completed |
| 3 | Authentication and authorization | Completed |
| 4 | Customer profile and address management | Completed |
| 5 | Product catalogue, categories and artisans | Completed |
| 6 | Inventory and stock reservations | Completed — endpoint verification skipped |
| 7 | Cart and wishlist | Backend implemented — endpoint verification unconfirmed |
| 8 | Checkout, shipping and order lifecycle | Completed |
| 9 | Payments and Stripe webhooks | In progress — paused / incomplete |
| 10 | Reviews and product recommendations | Verified complete |
| 11 | Notifications and browser push | Verified complete — backend; browser service worker deferred |
| 12 | Admin operations and analytics | Verified complete |
| 13 | Backend hardening and performance | Selected scope complete; API security audit deferred |
| 14 | Frontend implementation and integration | In progress — frontend Phases 14.1–14.12 complete; customer cart frontend next |
| 15 | Production deployment and CI/CD | Not started |

## Phase 1 — Setup

- [x] npm workspaces monorepo.
- [x] Backend and frontend scaffolds.
- [x] Shared package and documentation directories.
- [x] Docker Compose configuration.

## Phase 2 — Backend foundation

- [x] PostgreSQL and Redis configured through Docker Compose.
- [x] Express and TypeScript backend foundation.
- [x] Prisma 7 configuration and PostgreSQL adapter.
- [x] Initial database connection/migration issue resolved.

## Phase 3 — Authentication and authorization

- [x] Customer registration and login.
- [x] Argon2id password hashing.
- [x] JWT access authentication.
- [x] Opaque refresh tokens stored as hashes.
- [x] HTTP-only access and refresh cookies.
- [x] Refresh-token rotation and session handling.
- [x] Logout/session revocation functionality.
- [x] Authentication middleware.
- [x] RBAC middleware (`CUSTOMER`, `STAFF`, `ADMIN`).
- [x] Password change.
- [x] Password-reset OTP flow.
- [x] Email/SMTP delivery verified by user.
- [x] Cookie-based authentication with Bearer-token fallback in middleware.
- [x] User confirmed authentication functionality works.

### Role assignment

- Public registration assigns `CUSTOMER`.
- `ADMIN` and `STAFF` are currently assigned manually through Prisma Studio or trusted database administration.
- Do not expose role selection through public registration.

## Phase 4 — Customer profile and address management

- [x] Get current customer profile.
- [x] Update customer profile.
- [x] List customer addresses.
- [x] Create customer address.
- [x] Update customer address.
- [x] Delete customer address.
- [x] Enforce address ownership.
- [x] Handle default-address behavior.
- [x] User confirmed the functionality works.

### Endpoints

- `GET /api/v1/customers/me`
- `PATCH /api/v1/customers/me`
- `GET /api/v1/customers/addresses`
- `POST /api/v1/customers/addresses`
- `PATCH /api/v1/customers/addresses/:addressId`
- `DELETE /api/v1/customers/addresses/:addressId`

## Phase 5 — Product catalogue and categories

<badge color="success">Verified complete</badge>

### Category Management

- [x] Category validation, service, controller and routes.
- [x] Public category listing and lookup by slug.
- [x] ADMIN/STAFF category listing and management.
- [x] Category creation and update.
- [x] Category deletion with product/child protection.
- [x] Parent-child hierarchy validation and cycle prevention.
- [x] Existing Category model reused; no migration required.
- [x] User verified endpoints.
  
### Product Management

- [x] Product creation.
- [x] Product lookup by ID.
- [x] Product update.
- [x] Product archive instead of hard deletion.
- [x] Automatic slug generation and uniqueness handling.
- [x] Category and artisan reference validation.

### Artisan Management

- [x] Artisan listing and lookup.
- [x] Artisan creation and update.
- [x] Artisan deactivation instead of hard deletion.
- [x] Automatic slug generation and uniqueness handling.

### Product variants

- [x] List, create, get, update and deactivate variants.
- [x] SKU uniqueness handling.
- [x] Variant ownership validation against parent product.
- [x] Automatic inventory record creation with quantity and reserved set to zero.

### Product images

- [x] Cloudinary integration and upload middleware.
- [x] Product image listing and upload.
- [x] Image metadata update.
- [x] Set primary image.
- [x] Delete image and promote next image when deleting the primary.
- [x] Best-effort Cloudinary cleanup.

### Public catalogue

- [x] Public product listing.
- [x] Search and filtering.
- [x] Sorting and pagination.
- [x] Public product detail lookup by slug.
- [x] Active products and active variants included in public catalogue responses.

### Phase 5 verification

- [x] User manually verified endpoint groups.
- [x] Backend TypeScript typecheck passed.
- [ ] Production build result recorded.

Known follow-up items:
- [x] Optimize public catalogue price sorting with parameterized PostgreSQL ordering before pagination (completed in Phase 13).
- Consider stronger image validation using actual file content rather than trusting MIME metadata.
- Consider a database-level strategy to guarantee at most one primary image per product under concurrent writes.
- Monitor and clean up orphaned Cloudinary assets when provider cleanup fails.

## Phase 6 — Inventory and stock reservations

<badge color="success">Completed</badge>

- [x] Inventory management service.
- [x] Stock adjustment with transaction-safe database operations.
- [x] Stock reservation lifecycle: reserve, confirm, release and expiry.
- [x] Stripe reservation expiry background job using BullMQ.
- [x] Inventory worker startup and graceful shutdown integration.
- [x] Backend TypeScript typecheck passed.
- [x] User confirmed the backend and inventory worker start successfully.
- [ ] Endpoint verification intentionally skipped at the user's request.
- [ ] Update detailed API/database documentation if required by future changes.

## Phase 7 — Cart and wishlist

<badge color="success">Completed</badge>

### Cart
- [x] Retrieve authenticated customer's cart.
- [x] Add a product variant to cart.
- [x] Increase quantity when the variant already exists.
- [x] Update cart item quantity.
- [x] Remove a cart item.
- [x] Clear the cart.
- [x] Validate active product and variant.
- [x] Validate available inventory when adding or updating quantities.
- [x] Calculate line totals, subtotal, item count and availability.
- [x] Use server-side product prices; never trust client-provided prices.
- [x] Restrict cart endpoints to CUSTOMER accounts.
- [x] Apply trusted-origin protection to mutations.

### Wishlist
- [x] Retrieve authenticated customer's wishlist.
- [x] Add a product variant.
- [x] Prevent duplicate entries through the existing unique constraint.
- [x] Remove a wishlist item.
- [x] Include product, variant and inventory information.
- [x] Restrict wishlist endpoints to CUSTOMER accounts.
- [x] Apply trusted-origin protection to mutations.

### Phase 7 verification
- [x] Backend TypeScript typecheck passed.
- [ ] Endpoint verification not yet confirmed.

## Phase 8 — Checkout, shipping and order lifecycle

<badge color="success">Completed</badge>

### 8.1 Customer checkout
- [x] Customer checkout endpoint implemented.
- [x] Validate selected address ownership.
- [x] Revalidate cart contents, active products/variants and available inventory.
- [x] Calculate prices and totals on the server.
- [x] Create order items with product/variant snapshots.
- [x] Snapshot delivery details onto the order.
- [x] Create initial COD payment with `PENDING` status.
- [x] Reserve stock within the checkout transaction.
- [x] Clear the cart after successful checkout.
- [x] Free shipping: `shippingFee = 0`; total equals subtotal.
- [x] Customer checkout/order endpoints manually verified by the user.

### 8.2 Customer order management
- [x] List customer orders with pagination.
- [x] Retrieve an order belonging to the authenticated customer.
- [x] Allow cancellation only while the order is `PENDING`.
- [x] Release active reservations when a pending order is cancelled.
- [x] Record order status history.

### 8.3 Admin and staff order management
- [x] List orders with pagination, status filtering and search.
- [x] Retrieve order details.
- [x] Restrict access to `ADMIN` and `STAFF`.
- [x] Implement order status transitions.
- [x] Confirm reservations and consume reserved inventory when confirming an order.
- [x] Release active reservations when cancelling a pending order.
- [x] Require a tracking number when marking an order as shipped.
- [x] Record order status history and relevant timestamps.
- [x] Admin/staff order endpoints marked verified per user confirmation.

Allowed transitions:
- `PENDING` → `CONFIRMED` or `CANCELLED`
- `CONFIRMED` → `PROCESSING`
- `PROCESSING` → `SHIPPED`
- `SHIPPED` → `DELIVERED`

### 8.4 Remove coupons and discounts
- [x] Remove `DiscountType`, `Coupon` and `CouponUsage` from the Prisma schema.
- [x] Remove coupon relations and order coupon/discount fields.
- [x] Generate and review migration `20261128093053_remove_coupons_and_discounts`.
- [x] Apply the migration without resetting database volumes.
- [x] Regenerate Prisma Client.
- [x] Confirm no coupon/discount implementation remains in backend source or Prisma schema.
- [x] Prisma validation and backend TypeScript typecheck passed.
- [x] Migration status confirmed up to date.
- [x] Pre-migration database counts were zero for coupons, coupon usages, orders with coupons and orders with discounts.

### 8.5 Phase verification
- [x] Customer order endpoints manually verified by the user.
- [x] Admin/staff endpoints marked verified per user confirmation.
- [x] Coupon/discount removal migration applied successfully.
- [x] Prisma Client regenerated successfully.
- [x] Backend TypeScript typecheck passed.
- [x] Documentation updated.

### Scope and behavior
- COD is the initial checkout payment method.
- COD payments begin with `PENDING` status.
- Shipping is free; `shippingFee` is zero and total equals subtotal.
- Coupons, discounts and promotional pricing are excluded.
- Stripe payment processing and webhook handling belong to Phase 9.
- Automated tests remain deferred by user preference.


## Phase 9 — Payments and Stripe webhooks (paused)

<badge color="warning">Partially implemented — intentionally deferred</badge>

### Implemented
- [x] Stripe SDK installed and Stripe configuration added with optional secret-key and webhook-secret environment variables.
- [x] Checkout accepts `paymentMethod` with `COD` as the default and `STRIPE` as the alternative.
- [x] Stripe Checkout Session creation uses order/payment data, provider metadata and an idempotency key.
- [x] Stripe Checkout Session identifier is stored against the payment.
- [x] Stripe webhook route is mounted with raw JSON body parsing before `express.json()`.
- [x] Stripe webhook signature verification.
- [x] Webhook event persistence and duplicate-event protection.
- [x] Checkout completion, asynchronous payment success/failure and session expiry handling.
- [x] Successful eligible payment confirms stock reservations; failed/expired payment releases reservations and cancels pending orders.
- [x] Late-payment handling avoids confirming orders after their stock reservations have expired.
- [x] Refund status enum, `Payment.refundedAmount`, `PaymentRefund` model and migration added.
- [x] Payment refund service implemented; Prisma Client regenerated to resolve stale generated types.
- [x] Backend typecheck passed after Prisma Client regeneration.

### Deferred / remaining
- [ ] Integrate refund validation, controller and route into the admin order API.
- [ ] Verify the requested payment belongs to the order in the refund API.
- [ ] Expose refund details in admin order responses.
- [ ] Add Stripe refund webhook reconciliation for pending/uncertain refunds.
- [ ] Review payment/refund concurrency, out-of-order events and recovery behavior.
- [ ] Verify Stripe Checkout and webhook flows using Stripe CLI.
- [ ] Verify full and partial refunds and relevant failure scenarios.
- [ ] Update phase status only after deferred work and verification are completed.

**Pause note:** The user explicitly chose to skip the remaining Phase 9 work for now and proceed to Phase 10. Do not resume Phase 9 unless requested. Automated tests and Stripe CLI verification are deferred.

## Phase 10 — Reviews and product recommendations

<badge color="success">Verified complete</badge>

### Reviews
- [x] Public product review listing: `GET /api/v1/products/:productId/reviews`.
- [x] Customer review creation: `POST /api/v1/products/:productId/reviews`.
- [x] Review owner update: `PATCH /api/v1/reviews/:reviewId`.
- [x] Review owner deletion: `DELETE /api/v1/reviews/:reviewId`.
- [x] Review eligibility requires a delivered purchase of the product.
- [x] Rating range is 1–5.
- [x] One review per customer/product is enforced by the existing unique constraint.
- [x] Reviews are public immediately; no moderation/approval workflow is implemented.
- [x] User confirmed the review implementation works.

### Product recommendations
- [x] `GET /api/v1/products/recommendations/popular` — ranks active products by quantity in delivered orders.
- [x] `GET /api/v1/products/:productId/related` — prefers same-category products with matching material, then fills from the same category.
- [x] `GET /api/v1/products/recommendations/for-you` — customer-only recommendations based on delivered purchase categories, excluding previously purchased products; falls back to popular products for customers without purchase history.
- [x] Recommendation `limit` query parameter: integer 1–20, default 8.
- [x] Backend TypeScript typecheck passed after implementation.
- [x] User confirmed manual endpoint verification of the recommendation endpoints.

### Phase 10 implementation notes
- No schema migration was added for recommendations.
- Recommendation popularity is calculated from delivered order items at request time; aggregation/caching is a future optimization if needed.
- Historical order items whose nullable `variantId` is null cannot be attributed to a product and are skipped by product-based recommendation calculations.
- Recently viewed recommendations are not implemented because there is no product-view tracking model/flow.
- Automated tests remain deferred by user preference.

## Phase 11 — Notifications and browser push

<badge color="success">Verified complete — backend scope</badge>

### In-app notifications
- [x] Authenticated notification listing with pagination and `unreadOnly` filtering.
- [x] Mark one notification read, mark all read and delete one notification.
- [x] User ownership and trusted-origin protection on mutations.
- [x] Persist order notifications transactionally for order placement, customer cancellation and ADMIN/STAFF order-status changes.
- [x] User confirmed endpoint and event integration verification.

### Browser push backend
- [x] VAPID configuration and authenticated public-key endpoint.
- [x] Create/update and remove authenticated push subscriptions.
- [x] Dedicated BullMQ `push` queue and worker; one job per subscription.
- [x] 3 attempts with exponential backoff starting at 5 seconds; concurrency 5.
- [x] Delete expired subscriptions when provider responds HTTP 404/410.
- [x] Queue/worker startup and graceful shutdown integration.
- [x] User confirmed endpoint and queue verification and backend TypeScript typecheck.
- [ ] Frontend service worker, permission UX and real-browser push delivery (intentionally deferred).

### Queued order emails
- [x] Reuse existing SMTP/Nodemailer service.
- [x] Queue order-placed confirmation email.
- [x] Queue ADMIN/STAFF order-status update email.
- [x] Queue customer-cancellation email.
- [x] Queue ADMIN/STAFF cancellation email.
- [x] Queue/worker behavior and delivery manually verified by user.
- [x] Backend TypeScript typecheck passed.

### Scope and implementation notes
- Payment success/failure/refund notifications and emails are excluded.
- No Prisma schema migration was required.
- Push enqueue failures are logged and do not fail order operations. There is no transactional outbox; Redis failure after the order transaction can leave a durable in-app notification without a queued push job.
- Real browser push delivery is not verified until frontend service-worker integration exists.

## Phase 12 — Admin operations and analytics

<badge color="success">Verified complete</badge>

### 12.1 Admin dashboard
- [x] `GET /api/v1/admin/dashboard?period=30d` — ADMIN-only.
- [x] Supports `7d`, `30d`, `90d`; default `30d`.
- [x] Returns customer totals, product counts by status, order counts by status/period, revenue grouped by currency, inventory summary and latest five orders.
- [x] Typecheck and endpoint verified by user.

### 12.2 Sales analytics
- [x] `GET /api/v1/admin/analytics/sales?period=30d` — ADMIN-only.
- [x] Daily UTC order and revenue series, grouped by currency; zero-activity dates are filled.
- [x] Includes gross, refunded and net revenue values.
- [x] Uses Prisma raw SQL aggregation; typecheck and endpoint verified.

### 12.3 Inventory insights
- [x] `GET /api/v1/admin/inventory/insights` — ADMIN-only.
- [x] Summary includes tracked variants, physical stock, reserved stock, available stock, out-of-stock variants and variants missing inventory records.
- [x] Includes capped lists (20 each) of active variants for active products with no available stock and active variants missing an inventory record.
- [x] No configurable low-stock threshold is implemented.
- [x] Typecheck and endpoint verified.

### 12.4 Audit logging
- [x] Reused the existing `AuditLog` model; no migration required.
- [x] Added shared helper at `apps/backend/src/shared/audit/audit-log.ts`.
- [x] Audit writes occur inside the same Prisma transaction as the associated mutation.
- [x] Audited order status updates, inventory adjustments, product create/update/archive, category create/update/delete and artisan create/update/deactivate actions.
- [x] Records actor user ID, request IP and operation metadata without secrets.
- [x] Audit records manually verified.

### 12.5 Admin audit-log API
- [x] `GET /api/v1/admin/audit-logs` — ADMIN-only and read-only.
- [x] Pagination with page/limit and filters for action, entity, userId and from/to timestamps.
- [x] Validates date range and returns pagination metadata plus basic optional actor details.
- [x] Typecheck and endpoint verified.

### Phase 12 verification
- [x] Backend TypeScript typecheck passed.
- [x] Relevant endpoints and audit records manually verified by user.
- [x] No Prisma schema migration required.
- [x] Documentation updated after verification.


## Phase 13 — Backend hardening and performance

<badge color="success">Selected scope implemented and verified</badge>

### Completed
- [x] Move public catalogue price sorting into parameterized PostgreSQL query before pagination; preserve filters, deterministic ordering and pagination.
- [x] Implement graceful HTTP server shutdown: stop accepting requests, drain active requests, close BullMQ workers/queues, then disconnect PostgreSQL and Redis; retain a bounded shutdown deadline and best-effort startup-failure cleanup.
- [x] Review inventory, push and email queue/worker retry, concurrency, scheduler and failure behavior.
- [x] Add reusable Redis JSON cache helper with TTL, versioned namespaces, graceful fallback to PostgreSQL on cache read/write/version errors, and logged invalidation failures.
- [x] Cache public category list and category-by-slug reads for five minutes.
- [x] Invalidate category cache after category mutations and product create/update/archive mutations because public category responses include product counts.
- [x] User confirmed backend typecheck and relevant endpoint verification, including Redis-unavailable fallback.

### Deliberately deferred / limitations
- [ ] Full API security audit was intentionally stopped before completion. Do not describe the audit as complete or the API as fully security-audited. Follow-up areas include remaining route/controller/service review, push-subscription ownership, admin order access, upload content-signature validation, atomic ownership predicates, temporary admin-check route review and rate-limit review.
- [ ] Transactional outbox is not implemented. Push/email queue submission remains best-effort after the database transaction; queue submission failure can leave the durable in-app notification without a corresponding push/email job.
- [ ] Redis invalidation failure is logged and does not fail the API; an already populated category cache entry can remain until its five-minute TTL expires.
- [ ] Product list/detail responses remain uncached because they include live inventory availability and have multiple inventory mutation paths.
- [ ] No additional recommendation endpoint caching is planned at this time.
- [ ] Automated tests remain deferred by user preference.

### Phase 13 verification
- [x] Backend TypeScript typecheck passed.
- [x] DB-level price sorting behavior manually verified, including ascending/descending, pagination, minimum price and combined filters.
- [x] Graceful shutdown manually verified with Ctrl+C and SIGTERM.
- [x] Redis category cache endpoints and invalidation behavior verified by user.
- [x] Redis-unavailable fallback verified by user.

## Phase 14 — Frontend implementation and API integration

<badge color="warning">In progress</badge>

### 14.1 Frontend foundation — verified complete
- [x] React 19 + TypeScript + Vite frontend workspace.
- [x] Tailwind CSS v4 integrated through the Vite plugin.
- [x] React Router browser router and TanStack Query provider.
- [x] Axios API client configured with `VITE_API_BASE_URL` and `withCredentials: true`.
- [x] Deduplicated cookie-based refresh/retry for eligible 401 responses.

### 14.2–14.5 Authentication and routing — verified complete
- [x] Login and registration pages with Zod validation and mutation states.
- [x] Forgot-password, reset-password and change-password pages using existing backend APIs.
- [x] Session restoration through `GET /auth/me`, shared query cache and logout.
- [x] Protected routes and role-based route access for CUSTOMER, STAFF and ADMIN.
- [x] User manually verified the relevant authentication flows and endpoints.

### 14.6 Customer profile and address management — verified complete
- [x] Customer profile display and profile update UI.
- [x] Address listing, creation, editing and deletion.
- [x] Default-address behavior reflected in the UI and backend contract.
- [x] User confirmed endpoint verification.

### 14.7 Admin category management — verified complete
- [x] ADMIN/STAFF category listing and management UI at `/admin/categories`.
- [x] Create/edit categories, parent/child hierarchy, sort order, activation/deactivation and delete handling.
- [x] User confirmed category endpoint and UI verification.

### 14.8 Admin product and image management — verified complete
- [x] ADMIN/STAFF `GET /api/v1/products/admin` with pagination, product-name search, status filtering and sorting (`newest`, `name_asc`, `name_desc`).
- [x] Product listing, create/edit and variant list/create/update/deactivate UI.
- [x] Product image upload with preview, image listing, alt-text/sort-order editing, primary-image selection and deletion.
- [x] Reused existing backend product, variant and Cloudinary image endpoints; no Prisma schema change was needed for the frontend work.
- [x] Frontend production build and lint passed; user manually verified the product-management flows.

### 14.9 Admin inventory frontend — verified complete
- [x] Inventory listing and stock adjustment UI using existing backend inventory contracts.
- [x] Inventory information is presented in the admin workflow; reserved stock is not treated as an editable quantity.
- [x] Frontend build and lint passed; user confirmed the phase verification.

### 14.10 Customer category browsing — verified complete
- [x] Public `/categories` overview and `/categories/:slug` category detail pages.
- [x] Active child-category navigation and category-scoped product listing.
- [x] Search, sorting, pagination and loading/error/empty states.
- [x] User manually verified the flow.

### 14.11 Customer product catalogue — verified complete
- [x] Public `/products` catalogue with category, material, min/max price, search, sort and pagination controls.
- [x] Responsive product grid and loading/error/empty states.
- [x] Uses the existing public catalogue API; no admin-only artisan filter is exposed.
- [x] User manually verified the flow; frontend build and lint passed.

### 14.12 Customer product details — verified complete
- [x] Public `/products/:slug` detail page using the backend `GET /products/slug/:slug` endpoint.
- [x] Product image gallery, category, artisan, description, variants, pricing and stock availability.
- [x] Add-to-cart action for authenticated CUSTOMER accounts; guests are directed to sign in.
- [x] User manually verified the flow; frontend build and lint passed.

### 14.13 Customer shopping cart — next / not yet implemented
- [ ] Add cart read query and page at `/cart` using the existing authenticated customer cart API.
- [ ] Display product image, variant details, unit price, quantity, line total and cart subtotal.
- [ ] Implement quantity updates, individual item removal and clear-cart behavior.
- [ ] Reflect availability/unavailable items and enforce the backend's stock/quantity rules.
- [ ] Add loading, error, empty and mutation feedback states.
- [ ] Inspect current router, session behavior and cart source before implementation; preserve the existing `['cart']` query-cache contract used by add-to-cart.
- [ ] Build/lint and manually verify the browser flow. Do not assume Phase 7 endpoint verification has been completed retroactively.

### Remaining Phase 14 work
- [ ] Wishlist frontend.
- [ ] Checkout UI integrated with the existing order checkout contract.
- [ ] Customer order history/detail and customer order actions.
- [ ] Admin/staff order management frontend and remaining admin interfaces.
- [ ] Browser service worker, permission UX and push-notification client integration (intentionally deferred).
- [ ] Final responsive/animation polish and frontend review.

### Current frontend structure (implemented feature areas)
- `features/auth`: authentication API/types/schemas/hooks and login/register/forgot/reset/change-password pages.
- `features/customer`: profile and address API/types/schemas/hooks/components/pages.
- `features/categories`: public category browsing and ADMIN/STAFF category management.
- `features/products`: public catalogue and product details, plus ADMIN/STAFF product/variant/image management.
- `features/inventory`: admin inventory listing and stock adjustment UI.
- `features/cart`: cart types, add-item API function and add-item mutation/cache integration; full cart page/read/update/remove/clear flow remains next.
- `features/home`: temporary home/session-verification page; not the final storefront.
- `app/providers`, `app/router`, `lib/api`: application providers, route configuration and credentialed API client.

### Phase 14 implementation rules
- Implement one functional module at a time; inspect existing backend contracts and frontend conventions first.
- Reuse existing endpoints and components; do not duplicate backend functionality.
- Manually verify relevant browser flows before marking a module complete.
- Frontend commands: `npm run build --workspace=apps/frontend` and `npm run lint --workspace=apps/frontend`. There is no frontend `typecheck` script; build runs `tsc -b` before Vite.
- Run backend typecheck when backend files change.
- Automated tests remain deferred by user preference.
- Never store auth tokens in localStorage/sessionStorage; use HTTP-only cookies and credentialed requests.
- Preserve existing database data and avoid unnecessary architecture changes.

## Verification policy

- Use TypeScript typecheck and production build.
- Verify API behavior manually with Postman or an equivalent API client.
- Automated tests are deferred by user preference.
- Mark features `Verified complete` only after the relevant verification is confirmed by the user.

## Important cautions

- Never commit or share `.env`.
- Never expose passwords, JWT secrets, SMTP credentials or tokens.
- Do not reset Docker volumes to fix database issues.
- Preserve existing database data.
- Inspect existing schema and code before adding or changing models, routes or services.
