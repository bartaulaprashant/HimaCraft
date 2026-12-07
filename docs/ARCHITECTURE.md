# HimaCraft — Architecture

## Architectural style

HimaCraft uses a **modular monolith**. Business capabilities are separated into modules inside one backend application and one deployable API. Background workers run as a separate process but reuse backend code and integrations. Microservices are intentionally out of scope.

## High-level system

```text
React + TypeScript browser application
              |
       HTTPS / REST API
              |
       Nginx reverse proxy
              |
      Express modular monolith
       |        |         |
   PostgreSQL  Redis   Integrations
       |        |      - Stripe
       |        |      - Cloudinary
       |        |      - Email
       |        |      - Web Push
       |        |
       |      BullMQ queues
       |        |
       |    Worker process
       |
  Persistent business data
```

## Repository responsibilities

- `apps/backend`: Express API, business modules, integrations, workers and backend tests.
- `apps/frontend`: React application.
- `packages/shared`: genuinely shared types, schemas or constants. Avoid coupling it to server-only code.
- `docs`: project context, progress, architecture, database, API, decisions and development history.

## Frontend architecture (Phase 14 implementation; Phase 15 presentation pass)

The frontend is a React + TypeScript single-page application in `apps/frontend`, organized by application infrastructure and business features.

- `app/providers/app-providers.tsx` owns the TanStack Query provider and shared query defaults.
- `app/router/index.tsx` defines routes through React Router.
- `features/auth` owns authentication API functions, Zod schemas, types, React Query mutations/session hooks, shared auth layout and login/register/forgot/reset/change-password pages.
- `features/customer` owns customer profile and address API/types/schemas/hooks/components/pages.
- `features/categories` owns public category browsing and ADMIN/STAFF category management.
- `features/products` owns the public catalogue and product detail pages, plus ADMIN/STAFF product, variant and image management.
- `features/inventory` owns the admin inventory listing and stock adjustment UI.
- `features/cart` owns the customer cart page and cart API/query/mutation integration.
- `features/wishlist` owns customer wishlist UI and API integration.
- `features/artisans` owns ADMIN/STAFF artisan management at `/admin/artisans`.
- `features/home` has been redesigned as a session-aware storefront landing page using existing public category/product hooks.
- `lib/api/client.ts` owns the Axios instance and credentialed API transport; `lib/api/errors.ts` normalizes API errors.
- Tailwind CSS v4 is integrated through the Vite plugin. Framer Motion and GSAP are installed for later interaction/animation work; no claim is made that the full motion system is implemented.

### Browser authentication/session flow

- The frontend sends credentialed requests (`withCredentials: true`) to the `/api/v1` API. The browser stores and sends the backend's HTTP-only `hc_access` and `hc_refresh` cookies; JavaScript must not read or persist token values.
- `useSession` uses the React Query key `['auth', 'current-user']` and `GET /auth/me` to restore the session on application startup/reload.
- The Axios response interceptor attempts `/auth/refresh` for eligible 401 responses, deduplicates concurrent refresh attempts and retries the original request.
- Login and registration place the returned user in the session cache. Successful logout clears the session cache.
- Login remains accessible while authenticated to permit account switching. A successful login replaces the current cookie session; a failed login must not clear the existing session.
- The Vite dev server uses `http://localhost:5173`, matching the configured backend frontend origin for CORS and trusted-origin validation. The API base URL is configured with `VITE_API_BASE_URL`; frontend-exposed env variables must never contain secrets.

Protected route and role-based route guards are implemented in the frontend router. They improve navigation and user experience only; backend authentication and authorization remain authoritative regardless of frontend route visibility.

## Backend module conventions

A business module should own its routes, controller, service and validation schemas where appropriate. Shared cross-cutting code belongs in common locations such as config, middleware, utilities and infrastructure.

Current relevant modules include:
- `modules/auth` — authentication, sessions and authorization support.
- `modules/customers` — customer profiles and addresses.
- `modules/categories` — category management.
- `modules/artisans` — artisan management.
- `modules/products` — products, variants, images, public catalogue and product recommendations. The ADMIN/STAFF product router also exposes a paginated admin list that includes DRAFT, ACTIVE and ARCHIVED products; the public catalogue remains ACTIVE-only.
- `modules/reviews` — customer product reviews, eligibility and ownership rules.
- `modules/inventory` — inventory records, adjustments, movements and stock reservations.
- `modules/cart` — authenticated customer cart operations.
- `modules/wishlist` — authenticated customer wishlist operations.
- `modules/orders` — customer checkout/order access and ADMIN/STAFF order management.
- `modules/payments` — Stripe webhook handling and payment-refund service work (Phase 9 is paused; refund API integration is incomplete).
- `modules/admin` — ADMIN dashboard, sales analytics, inventory insights and audit-log API.

The products module currently contains product, variant, image and public catalogue functionality. Inspect the actual repository before assuming module filenames or adding new modules.

## Request lifecycle

1. Request enters through Nginx/Express.
2. Security, CORS, cookie and request parsing middleware run.
3. Authentication middleware identifies the user when the route requires it.
4. Authorization checks role and resource access.
5. Route validation parses untrusted input.
6. Controller delegates to service.
7. Service applies business rules and uses Prisma/Redis/integrations.
8. Central error middleware formats failures.
9. Winston records operational events without logging secrets or sensitive credentials.

## Product and catalogue routing

The public catalogue and protected product administration routes share the `/api/v1/products` prefix.

In `apps/backend/src/app.ts`, register the public catalogue router before the protected product router:

```ts
app.use("/api/v1/products", catalogRoutes);
app.use("/api/v1/products", productRoutes);
```

The protected product router applies authentication and ADMIN/STAFF authorization to its routes. Keep the registration order intact when modifying route mounting. Verify route matching after adding overlapping paths.

Product administration includes product CRUD/archive, nested variant management and nested image management. Public catalogue routes expose active products and product details by slug.

## Reviews and product recommendations (Phase 10)

- Reviews are implemented in the reviews module and exposed through the public catalogue router for product-scoped listing/creation plus the reviews router for owner update/delete.
- Review creation requires a delivered purchase; ownership is checked for update/delete. Reviews are immediately public.
- Recommendation endpoints are part of the public catalogue routing surface, not the ADMIN/STAFF product-management router.
- Recommendation queries reuse delivered orders, order items, variants, products and categories. Popularity is aggregated in the request path for now; introduce caching or pre-aggregation only after measuring need.
- There is no recently-viewed/product-view tracking feature.

## Notifications and browser push (Phase 11)

- In-app notifications use the existing PostgreSQL `Notification` model. APIs are authenticated and user-scoped; mutation routes use trusted-origin protection.
- Order events persist in-app notifications inside the same transaction as order placement, customer cancellation and ADMIN/STAFF order-status updates.
- Browser push subscriptions use the existing `PushSubscription` model and VAPID credentials. The authenticated API exposes the public key and subscription create/delete operations.
- Push delivery uses `src/jobs/queues/push.queue.ts` and `src/jobs/workers/push.worker.ts`. One job is queued per subscription; jobs contain subscription ID and payload, while endpoint/key material is loaded from PostgreSQL by the worker.
- Push jobs retry up to 3 attempts with exponential backoff starting at 5 seconds; worker concurrency is 5. Provider 404/410 responses remove expired subscriptions.
- Queued order emails reuse the existing SMTP/Nodemailer integration and BullMQ infrastructure. Events include order placed, ADMIN/STAFF order-status update, customer cancellation and ADMIN/STAFF cancellation. Email delivery is asynchronous rather than performed in the order HTTP request.
- Payment success/failure/refund notifications and emails are excluded.
- Queue enqueue failures are logged and do not fail order operations. There is no transactional outbox yet; a Redis outage after the order transaction commits can leave a durable in-app notification without a queued push job.
- Frontend service worker, permission UX and real-browser push delivery are deferred. Backend subscription/queue verification does not establish end-to-end browser delivery.
- Phase 11 reused existing models; no schema migration was required.

## Admin operations, analytics and audit logging (Phase 12)

- Admin dashboard, sales analytics, inventory insights and audit-log listing are implemented in the `admin` module.
- These endpoints are ADMIN-only. Dashboard and analytics accept validated `period` values (`7d`, `30d`, `90d`); inventory insights has no low-stock threshold configuration.
- Sales analytics uses raw SQL aggregation for daily UTC order/revenue series and groups revenue by currency.
- Audit writes reuse the existing `AuditLog` model and shared helper `src/shared/audit/audit-log.ts`.
- Audit records are created in the same Prisma transaction as the business mutation, so the mutation and its audit record commit or roll back together.
- Audited actions include order status update, inventory adjustment, product create/update/archive, category create/update/delete and artisan create/update/deactivate.
- The read-only `GET /api/v1/admin/audit-logs` endpoint is ADMIN-only and supports pagination and filters for action, entity, user ID and date range.
- Phase 12 required no Prisma schema migration.

## Background jobs and workers

Background jobs use BullMQ with Redis. Queue producers and workers are separate
from HTTP request handling and reuse backend modules and infrastructure.

### Push queue

- Queue implementation: `src/jobs/queues/push.queue.ts`.
- Worker implementation: `src/jobs/workers/push.worker.ts`.
- Queue name: `push`.
- One job is enqueued per registered push subscription.
- Default retry policy: 3 attempts, exponential backoff starting at 5 seconds.
- Worker concurrency: 5.
- Expired subscriptions are deleted on provider HTTP 404/410 responses.
- Push queue and worker are initialized and closed by `server.ts`.

### Order email queue

- Uses the existing SMTP/Nodemailer integration with BullMQ background processing.
- Queues order-placed, ADMIN/STAFF order-status update, customer cancellation and ADMIN/STAFF cancellation emails.
- Payment-related emails are excluded from the current notification scope.
- Inspect the current queue/worker source for exact queue names, retry settings and concurrency before changing operational behavior.

### Inventory queue

- Queue implementation: `src/jobs/queues/inventory.queue.ts`.
- Worker implementation: `src/jobs/workers/inventory.worker.ts`.
- Queue name: `inventory`.
- Scheduled job: `expire-stripe-reservations`.
- The worker invokes `expireStripeReservations()` from the inventory reservation service.
- Worker concurrency is configured as `1`.
- The server initializes the queue and worker during startup and closes them during shutdown.
- Worker failures and errors are logged through the backend logger.

The reservation service owns reservation lifecycle operations. Do not duplicate
reservation expiry logic inside HTTP controllers or the worker.

## Data and consistency

- PostgreSQL is the source of truth for users, catalog, inventory, orders and payments.
- Use Prisma transactions for operations that must commit atomically.
- Inventory reservation and adjustment operations must be concurrency-safe.
- Redis is an optimization and coordination layer, not the source of truth for durable business records.
- Cache invalidation must be explicit for affected resources.
- Queue jobs must be retry-safe and idempotent where possible.

### Current catalogue implementation notes

- Product/category/artisan slugs are generated from names when omitted.
- Product archive, artisan deactivation and variant deactivation preserve records rather than hard-delete them.
- Creating a product variant also creates its inventory row with quantity and reserved both zero.
- Product image files are stored in Cloudinary; image metadata and Cloudinary public IDs are stored in PostgreSQL.
- Image database operations use transactions where multiple image records must change together.
- Cloudinary cleanup is best-effort. Failed cleanup can leave orphaned assets.
- Catalogue price sorting uses parameterized PostgreSQL SQL to order matching product IDs before fetching the requested page. Filters and deterministic tie-breakers are preserved; this was implemented and manually verified in Phase 13.


## Redis application cache (Phase 13)

- Redis remains an auxiliary cache/coordination layer; PostgreSQL remains the source of truth.
- Shared helper: `apps/backend/src/shared/cache/redis-cache.ts`.
- Cache values are JSON serialized and stored with a 300-second TTL.
- Cache keys use a namespace version (`cache:version:<namespace>`). Invalidating a namespace increments its version, so subsequent reads use a new keyspace without scanning/deleting old keys.
- Cache reads, version lookups and writes fail open: cache errors are logged and the request falls back to PostgreSQL. A loader/database error still propagates normally.
- The `categories` namespace caches public category list and category-by-slug responses. Category create/update/delete and product create/update/archive invalidate this namespace because category results include product counts.
- Invalidation is invoked after successful database transactions, not inside them.
- If invalidation fails while Redis is reachable poorly/unavailable, an old cached value may remain until its 300-second TTL expires.
- Product catalogue list/detail responses are deliberately not cached because they include inventory availability and stock changes occur through checkout reservations, payment confirmation, cancellation, expiry and manual adjustment.
- No further endpoint caching is currently planned.

## Phase 13 operational hardening

- Graceful shutdown stops accepting HTTP requests and drains active requests before closing workers and queues, then disconnects PostgreSQL and Redis.
- Worker reliability review retained the existing best-effort queue producer behavior. There is no transactional outbox; a post-commit enqueue failure can leave an in-app notification without a push/email job.
- The remaining API security audit was intentionally deferred and is not considered complete.

## Security principles

- Validate all external input.
- Hash passwords with Argon2id.
- Store refresh-token hashes, not raw refresh tokens.
- Use short-lived access tokens and rotate refresh tokens.
- Use HTTP-only, Secure-in-production cookies with an explicit SameSite/CSRF strategy.
- Enforce role and resource ownership checks server-side.
- Rate-limit sensitive endpoints.
- Verify Stripe webhook signatures and process events idempotently.
- Restrict upload size, type and access.
- Never log passwords, tokens, OTPs, secrets or full payment credentials.

## API conventions

- Base prefix: `/api/v1`.
- Use resource-oriented REST endpoints and appropriate HTTP status codes.
- Validate request params, query strings and bodies with Zod.
- Use a consistent success/error response shape.
- Paginate list endpoints.
- Keep controllers thin and business logic in services.
- Document endpoints and authorization requirements in `API.md`.

## Deployment direction

Local development uses Docker Compose for PostgreSQL and Redis. Initial deployment target is the user's Ubuntu PC acting as a VPS, with Nginx and HTTPS. GitHub Actions will run quality checks and deployment steps. A cloud platform may be added later after the self-hosted deployment is understood.


## Current implementation modules

The backend currently has dedicated modules for inventory, cart, wishlist and orders
in addition to authentication, customers, categories, artisans and products.

- Inventory adjustments are transactional and create inventory movement records.
- Inventory availability is derived from physical quantity minus reserved quantity.
- Cart operations are customer-scoped and use server-side variant prices.
- Wishlist entries are customer-scoped and variant-specific.
- Inventory reservation expiry is processed asynchronously through the BullMQ inventory queue.
- Coupons, discounts and promotional pricing are excluded from the current project scope.

## Order and checkout lifecycle

The `orders` module owns customer checkout, customer order access and admin/staff order management.

- Customer routes are mounted at `/api/v1/orders` and require the `CUSTOMER` role.
- Admin/staff routes are mounted at `/api/v1/admin/orders` and require `ADMIN` or `STAFF`.
- Checkout, cancellation and admin status-update mutations use trusted-origin protection.

Checkout validates address ownership, cart contents, active product/variant state, available inventory and current server-side prices. Order creation, order-item snapshots, delivery-address snapshot, COD payment creation, initial status history and stock reservations are handled transactionally.

Orders preserve purchased product/variant details and delivery information independently of later catalogue or address changes. COD payments begin with `PENDING` status. Shipping is free: `shippingFee` is zero and order total equals subtotal.

The order lifecycle supports:
- `PENDING` → `CONFIRMED` or `CANCELLED`
- `CONFIRMED` → `PROCESSING`
- `PROCESSING` → `SHIPPED`
- `SHIPPED` → `DELIVERED`

Confirming an order consumes reserved inventory and records an inventory movement. Cancelling a pending order releases active reservations. Status changes are recorded in order history. A tracking number is required when shipping an order.

Coupons, discounts and promotional pricing are excluded. Stripe payment processing and webhook handling belong to Phase 9.


## Payment integration (Phase 9 — partially implemented)

- Customer checkout can create either a COD payment or a Stripe Checkout Session.
- Stripe Checkout Session creation is performed by the orders/checkout flow and uses an idempotency key.
- Stripe webhook requests are mounted with `express.raw({ type: "application/json" })` before the general JSON parser. Preserve this ordering.
- The webhook controller verifies the `stripe-signature` header using the configured webhook secret.
- Webhook events are persisted and processed idempotently.
- The webhook service handles Checkout Session completion, asynchronous payment success/failure and expiry.
- Reservation confirmation/release is coordinated with payment outcomes through the inventory reservation service.
- Refund schema and service work exists, but admin refund routes and refund webhook reconciliation are unfinished.
- Phase 9 has been intentionally paused; do not treat the payment subsystem as fully verified or production-ready.

## Phase 10 — Reviews and product recommendations

- Review and recommendation features are implemented. The user confirmed endpoint verification.
- Review eligibility requires a delivered purchase; ratings are 1–5; reviews are immediately public and owner-managed.
- Popular, related and personalized recommendation endpoints reuse existing catalogue and delivered-order data. No recently-viewed tracking exists.


## Phase 15 — UI/UX direction and current design system

Phase 15 is an active presentation and usability pass; it does not introduce a new frontend architecture or change backend contracts. The approved visual direction is HimaCraft's Nepalese Pashmina/handicraft identity: warm ivory and cream surfaces, deep Himalayan forest green, terracotta/earth accents and wool-inspired neutrals. Cormorant Garamond is used for brand/display/editorial headings; DM Sans is used for body text, navigation, forms and product information. These tokens and font imports are established in `apps/frontend/src/index.css`.

The shared storefront shell, home page and several customer-facing catalogue/category/product/cart/wishlist screens have been redesigned using existing data hooks and APIs. The current pass continues through authentication pages, a small profile security-navigation addition, and the ADMIN/STAFF experience. Refer to `PROGRESS.md` for the exact in-progress checklist and verification caveats. Do not assume all recent visual changes have passed final build/lint/manual verification.

Use real API data and product imagery; do not invent product claims, stock, reviews or artisan provenance. Motion must be purposeful, performant and respect reduced-motion preferences. Include accessible focus states, semantic controls, keyboard support, contrast and responsive layouts. Inspect existing components before extracting shared abstractions. Preserve working business logic, routes, hooks and API contracts; avoid backend/schema changes during this phase unless a concrete blocker is discussed.

## Production deployment and runtime model (Phase 16 target)

The intended production system is a modular monolith API plus a separate BullMQ worker process, frontend static assets, PostgreSQL, Redis and Nginx/TLS. Exact placement (containerized versus managed stateful services) must be decided after inspecting the current Ubuntu host and repository. Production configuration and secrets must be injected at runtime, never baked into images. Stateful PostgreSQL data must use persistent storage and verified backups. Redis persistence/availability must be selected based on its cache and queue responsibilities.

### Safe release lifecycle

1. Develop a focused change on a branch and open a pull request.
2. CI installs from lockfile and runs lint, typecheck/build and container build. Automated tests are currently deferred by user choice; pipeline status must not imply test coverage.
3. Merge/approve and build immutable versioned images. Promote the same artifact through environments rather than rebuilding differently for production.
4. Back up/confirm recovery before schema changes; review migration SQL and run serialized `prisma migrate deploy` as a release step. Prefer expand-and-contract changes that remain compatible with old and new app versions.
5. Start new API/worker containers, wait for readiness and run smoke checks before routing traffic. Use a controlled switch/rolling or blue-green approach suitable to the host.
6. Monitor health, logs, error rates and resource usage. Retain previous image/configuration and document rollback. Database rollback is not equivalent to application rollback; prefer forward-compatible migrations and restore only under a rehearsed recovery plan.

### Failure handling and user experience

Provide deliberate fallback routes/pages for not-found, forbidden, maintenance/service-unavailable and unexpected errors. Never expose stack traces, secrets or internal service details. Show a useful explanation, retry action when safe, and support/status guidance. For deployments or incidents, communicate planned maintenance, detect failures through health checks/monitoring, stop or roll back the release, preserve data, investigate correlated logs, restore service and document the incident. Keep API error envelopes consistent and attach a request/correlation identifier where supported.

### Compatibility while users remain active

Treat deployments as compatibility exercises: avoid destructive schema changes; add nullable/new fields first, deploy code that can read old and new shapes, backfill safely, then remove old fields in a later release. Keep API contracts backward compatible where possible. Drain old workers before incompatible queue payload changes; version job payloads when necessary. Use readiness checks and graceful shutdown so in-flight requests/jobs can finish. For a single-host deployment, true zero downtime may not be guaranteed; describe and design the actual interruption window honestly.

No CI/CD pipeline, production Docker release, monitoring, backup/restore or rollback process should be described as implemented until it has been configured and tested.
