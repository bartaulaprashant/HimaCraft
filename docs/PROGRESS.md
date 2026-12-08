# HimaCraft — Project Progress

> Status values: `Not started`, `In progress`, `Blocked`, `Implemented — unverified`, `Verified complete`.

## Current position

- **Current priority:** Phase 15 — Admin analytics dashboard. The storefront design foundation, customer/authentication redesign, profile Security navigation, shared admin layout/navigation and product-management UI improvements have been implemented. The current `/admin` overview is still a navigation page; analytics dashboard work is next.
- **Next after Phase 15:** Phase 16 — Production deployment foundation, Dockerized application runtime, CI/CD and operational deployment practices.
- **Feature integration status:** Phase 14 remains open but paused. Resume its documented remaining work after the first production deployment workflow is established; every resumed feature must pass CI/CD and be deployed through the release process.
- **Latest verified feature milestone:** Phase 14.13 customer cart, Phase 14.14 customer wishlist and Phase 14.15 admin artisan management were user-verified before Phase 15. During Phase 15, the user confirmed the authentication/password flows, profile Change password navigation, admin layout build correction and product-management UI batches as described in `AI_CONTEXT.md` and the Phase 15 log entry. Do not infer that every modified working-tree file or the entire Phase 15 redesign has passed final verification.
- **Previous frontend work:** Phases 14.1–14.12 remain complete as recorded below. Do not treat older handoff text as current.
- **Paused phase:** Phase 9 — Stripe/payment completion and refund reconciliation remain intentionally paused.
- Coupons, discounts and promotional pricing are excluded from scope.
- Automated tests remain deferred by user preference; do not introduce them without asking. Continue with build/lint, manual verification and progressively add CI checks that are already agreed.
- Phase 6 endpoint verification was intentionally skipped; Phase 7 backend endpoint verification remains unconfirmed. Do not retroactively claim those checks were performed.
- Backend checkout/order APIs exist. Customer checkout UI is explicitly deferred; existing orders can be used to build and test other order interfaces where available.
- The user wants a realistic production workflow: feature branch/change, CI checks, build immutable Docker image, deploy controlled release, run migrations safely when required, health checks, monitor logs/metrics, and rollback to a known-good release if needed.

## Phase overview

| Phase | Scope | Status |
|---|---|---|
| 1–5 | Setup, backend foundation, auth, customer profile, catalogue/categories/artisans | Completed |
| 6 | Inventory and stock reservations | Implemented — endpoint verification skipped |
| 7 | Cart and wishlist backend | Implemented — endpoint verification unconfirmed |
| 8 | Checkout, shipping and order lifecycle backend | Completed; frontend interfaces remain |
| 9 | Payments and Stripe webhooks | Paused / incomplete |
| 10 | Reviews and product recommendations backend | Verified complete |
| 11 | Notifications and browser push backend | Verified backend; browser client integration deferred |
| 12 | Admin operations and analytics backend | Verified complete |
| 13 | Selected backend hardening and performance | Selected scope complete; API security audit deferred |
| 14 | Frontend feature implementation/API integration | In progress but intentionally paused after 14.15 |
| 15 | Storefront UI/UX redesign and frontend quality | In progress |
| 16 | Dockerized production deployment, CI/CD and operations | Planned — not started |

## Phase 14 — Frontend implementation and API integration

Phases 14.1–14.15 are complete to the extent described below. This phase is intentionally paused while UI/UX and deployment take priority.

### 14.1–14.5 Frontend foundation, authentication and routing — verified complete
- [x] React/TypeScript/Vite, Tailwind, React Router, TanStack Query and credentialed Axios API client.
- [x] Login/register, forgot/reset/change password, session restoration, logout and role-protected routes.

### 14.6 Customer profile and address management — verified complete
- [x] Profile display/update and address listing/create/edit/delete/default-address behavior.

### 14.7 Admin category management — verified complete
- [x] ADMIN/STAFF category management at `/admin/categories`, including hierarchy and category lifecycle operations.

### 14.8 Admin product and image management — verified complete
- [x] Product listing/create/edit, variant management, image upload and management.

### 14.9 Admin inventory frontend — verified complete
- [x] Inventory listing and stock adjustment UI.

### 14.10 Customer category browsing — verified complete
- [x] Public category overview and category detail/product listing.

### 14.11 Customer product catalogue — verified complete
- [x] Search, filters, sorting, pagination and product grid.

### 14.12 Customer product details — verified complete
- [x] Product detail, gallery, variants, stock availability and add-to-cart.

### 14.13 Customer shopping cart — verified complete
- [x] Cart read/display, quantity updates, item removal and clear-cart flow using existing backend contract.
- [x] User confirmed build/lint and manual functionality.

### 14.14 Customer wishlist — verified complete
- [x] Wishlist display and existing wishlist actions integrated with backend.
- [x] User confirmed build/lint and manual functionality.

### 14.15 Admin artisan management — verified complete
- [x] ADMIN/STAFF artisan listing, create/edit and activate/deactivate controls.
- [x] Protected `/admin/artisans` route and role-aware home-page entry point.
- [x] User confirmed build/lint and manual functionality.

### Remaining Phase 14 work — deferred until after Phase 16 foundation
- [ ] Customer order history, order detail and supported customer order actions.
- [ ] Admin/STAFF order management: list/filter, detail, allowed status transitions and shipping tracking.
- [ ] Frontend integration for Phase 12 admin dashboard, sales analytics and inventory insights.
- [ ] Notification center: list, unread/read state and mark-read interactions using existing notification APIs.
- [ ] Browser service worker, push permission UX, subscribe/unsubscribe and real-browser delivery verification (Phase 11).
- [ ] Reviews UI: product review listing and eligible customer submission/update/delete; verify existing delivered-order eligibility.
- [ ] Product recommendation sections using existing recommendation endpoints.
- [ ] Payment administration/refund UI only after Phase 9 is explicitly resumed and backend refund/webhook work is completed.
- [ ] Customer checkout UI, address/payment selection and order placement. Explicitly deferred; do not start during Phase 15/16.
- [ ] Any further admin navigation/dashboard shell work discovered during source inspection.

## Phase 15 — Storefront and admin UI/UX redesign (in progress)

**Goal:** Turn the functional frontend into a cohesive, credible e-commerce experience. This is a presentation, usability, responsive-design and accessibility phase. Preserve existing business logic, API contracts, routes and hooks. Avoid backend/API changes unless a verified UI requirement justifies them.

### Completed or implemented

- [x] Established the HimaCraft visual direction and global design tokens in `apps/frontend/src/index.css`: warm ivory/cream backgrounds, Himalayan forest-green primary colors, terracotta/earth accents, wool-inspired neutrals, Cormorant Garamond display typography and DM Sans body typography. Fontsource packages were added.
- [x] Redesigned the shared storefront shell with responsive navigation, announcement bar, account/cart/wishlist affordances, role-aware admin entry, mobile navigation and footer.
- [x] Updated router integration for storefront/customer routes and the separate authentication/admin route groups.
- [x] Redesigned the home page around real category/product data and existing API hooks.
- [x] Redesigned public catalogue and category browse/detail experiences while preserving search, filters, sorting, pagination and API behavior.
- [x] Refined public product cards. Product detail was reviewed by the user and considered visually acceptable.
- [x] Redesigned cart and wishlist presentation while preserving existing operations. A cart type mismatch caused by accessing an unsupported `product.category` field was corrected.
- [x] Redesigned login, registration, forgot-password, reset-password and change-password experiences. User confirmed the authentication redesign work.
- [x] Added the requested Security / Change password navigation on the customer profile page, linking to the existing `/change-password` route without changing password logic.
- [x] Implemented the shared responsive ADMIN/STAFF `AdminLayout` with grouped navigation, Dashboard entry, mobile navigation, user identity and logout. The user confirmed the build correction.
- [x] Redesigned the admin Products listing page. Product creation, editing, variants and image-management subroutes were standardized to match the established visual system. User confirmed the relevant product UI changes and build checks.

### Current next work

- [ ] **Build the admin analytics dashboard at `/admin`.** The current `AdminOverviewPage` is a management/navigation overview, not an analytics dashboard.
- [ ] Inspect actual backend admin order routes/controllers/services/validation, inventory APIs, route registration and Prisma models before deciding which dashboard metrics are supported.
- [ ] Determine whether a dedicated aggregated analytics endpoint is needed. Do not assume an analytics endpoint exists based on older Phase 12 documentation. The latest frontend search found no order/payment feature directory or order hooks.
- [ ] Add Recharts only after checking dependencies. It was recommended but is not currently listed in `apps/frontend/package.json`.
- [ ] Planned dashboard metrics, subject to real API support: revenue trend, order volume and status distribution, top-selling products, inventory/low-stock overview and recent orders. Revenue must be based on successful payments and respect the existing refund model. Never fabricate values or calculate metrics from incomplete paginated lists.
- [ ] Add date-range filtering only when supported by the backend query and its semantics are clear.
- [ ] Complete final frontend build/lint and responsive/manual verification after dashboard implementation.

### Explicitly deferred during this pass

- Further visual polishing of Categories, Inventory and Artisans pages. Some working-tree styling changes exist, but the user asked to leave these sections for now.
- Customer checkout UI and the broader paused Phase 14 feature-integration backlog.
- Phase 9 refund administration and webhook reconciliation.

### Design direction and constraints

- Warm ivory/cream page surfaces; deep Himalayan forest green for primary actions and brand surfaces; terracotta/earth accents; natural wool neutrals.
- Cormorant Garamond for brand/display/editorial headings; DM Sans for navigation, forms, body copy and product information.
- Do not introduce additional fonts or restart the approved design foundation.
- Motion should be subtle and purposeful. Preserve reduced-motion support and visible keyboard focus states.
- Inspect existing source before edits. Preserve existing functionality and avoid unnecessary refactors. Automated tests remain deferred by user preference.

Phase 15 exit criteria: coherent storefront and admin experience; dashboard backed by real data; consistent loading/empty/error/success states; responsive/accessibility review; frontend production build and lint pass; user manually verifies changed flows. Do not mark Phase 15 complete until these are resolved and verified.

## Phase 16 — Production deployment foundation (planned)

**Goal:** Deploy the current partially completed system as a real application and establish a repeatable release process before resuming feature integration.

### 16.1 Deployment discovery and architecture
- [ ] Inspect current Dockerfiles, Compose files, scripts, environment loading, worker entry point, health endpoints, storage dependencies and current Ubuntu host/network setup.
- [ ] Choose a safe deployment topology for frontend, API, worker, PostgreSQL, Redis and Nginx. Decide which services are containers and which stateful services need persistent storage/backups.
- [ ] Separate local development, staging and production configuration. Keep secrets outside images and source control; document required environment variables without values.

### 16.2 Containerization
- [ ] Production Dockerfiles for frontend/API/worker as appropriate, using multi-stage builds, non-root runtime users, pinned/controlled dependencies and minimal runtime images.
- [ ] Production Compose topology with service health checks, restart policies, internal networks, persistent database/Redis data and explicit resource/configuration boundaries.
- [ ] Ensure frontend static assets are served correctly and API requests/reverse proxy paths, cookies, CORS and trusted origins work under the real domain/HTTPS.
- [ ] Keep local development Compose separate or compatible without breaking current workflows.

### 16.3 CI pipeline
- [ ] GitHub Actions on pull requests and main branch: install with lockfile, lint, frontend build, backend typecheck/build and container build.
- [ ] Add automated tests only after user approval; until then clearly label the pipeline as build/lint/typecheck validation, not comprehensive test coverage.
- [ ] Build immutable, versioned container images and retain release metadata; never deploy an unbuilt working tree directly.

### 16.4 CD and release safety
- [ ] Deploy only from an approved branch/tag or successful main-branch pipeline, using protected secrets and least-privilege deployment credentials.
- [ ] Use health checks/readiness checks and wait for API/worker/database dependencies before switching traffic.
- [ ] Run Prisma migrations as an explicit, serialized release step (`prisma migrate deploy` after reviewing migration safety); never run development migrations or reset production data.
- [ ] Use a rolling/blue-green or equivalent low-downtime strategy appropriate to the single-host setup. Keep previous image/release available for rollback.
- [ ] Verify release smoke checks and monitor logs before declaring deployment successful.

### 16.5 Operations, maintenance and failure handling
- [ ] Nginx reverse proxy, TLS/HTTPS renewal, security headers and sensible request/body/time limits.
- [ ] Persistent PostgreSQL backups, backup retention and a documented restore drill; Redis persistence/role appropriate to its cache/queue use.
- [ ] Centralized structured logs, uptime/health monitoring, resource/disk monitoring and alerting for API/worker/database failures.
- [ ] User-facing fallback pages: not-found, unauthorized/forbidden, maintenance, service unavailable and unexpected error. Avoid exposing stack traces or secrets. Provide retry/support guidance and correlation/request ID where available.
- [ ] Define incident response: detect, communicate status, mitigate/rollback, preserve data, investigate logs, fix forward, verify and document.
- [ ] Define safe schema and application compatibility: expand-and-contract migrations, backward-compatible API changes, deploy compatible code before removing old fields, drain old workers and maintain queue payload compatibility.
- [ ] Document routine release, rollback, backup/restore and emergency maintenance procedures.

Phase 16 exit criteria: reproducible production images; CI pipeline; controlled CD; HTTPS deployment; persistent data; health checks; backups/restore process; rollback path; graceful error/fallback UX; release and incident runbooks. The application may be described as partially completed/production-deployed only after an actual successful deployment and verification.

## Resume feature integration after deployment

After Phase 16, resume the deferred Phase 14 items one at a time. Each feature follows: inspect current backend/API and frontend source; implement only missing UI; run local build/lint/manual checks; create a focused change/PR; CI validates it; deploy to staging or a safe preview; manually verify; promote the same immutable image/release to production; monitor and retain rollback. Do not bundle unrelated features into one deployment.

## Verification policy

- Use frontend build/lint and backend typecheck/build as applicable.
- Manually verify relevant browser/API flows before marking work complete.
- Automated tests remain deferred until user explicitly changes that preference.
- Mark features `Verified complete` only after user confirms relevant verification.

## Important cautions

- Never commit or share `.env`, credentials, signing keys or tokens.
- Never reset production database/volumes to resolve an issue.
- Preserve existing database data; back up before risky migrations or maintenance.
- Inspect current source and environment before changing deployment architecture.
- Do not claim CI/CD, production deployment, backups, monitoring or rollback are implemented until actually configured and verified.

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

