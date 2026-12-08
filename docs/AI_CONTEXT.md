# HimaCraft — AI Development Context

> Read this file together with `PROGRESS.md` before continuing. Current source code and actual command output are the source of truth.

## Project overview

HimaCraft is a Nepal-focused single-store e-commerce platform for Pashmina products and Nepalese handicrafts, serving domestic and international customers.

Artisan and origin/authenticity information is associated with products. This is not a multi-vendor marketplace.

The project is intended as a portfolio-grade fullstack application focused on maintainability, security, performance, scalability and deployment.

## Collaboration and implementation rules

- Develop and verify the backend before substantial frontend implementation.
- Use a modular monolith; do not split into microservices without a documented reason.
- Implement coherent, complete batches rather than many tiny steps.
- Inspect existing source files and schema before modifying them.
- Provide complete files or precise patches with exact paths and commands.
- Keep explanations concise and practical.
- Do not claim code is complete until the user confirms relevant checks.
- Never ask the user to expose `.env`, secrets, tokens or passwords.
- Preserve existing database data; avoid destructive Docker/database commands.
- Update documentation at meaningful milestones or near the end of a context window; do not interrupt every small feature batch for documentation.
- Automated tests are deferred at the user's request. Use typecheck, build and manual API verification.
- At handoff, include current task, changed files, verification results, remaining issues and exact next action.

## Technology choices

### Backend
- Node.js 22, TypeScript, Express 5.
- PostgreSQL 17, Prisma 7 with PostgreSQL adapter.
- Redis 7, ioredis, BullMQ for background jobs.
- Zod validation, Winston logging.
- Argon2id password hashing.
- JWT access authentication and opaque refresh sessions.
- HTTP-only cookies and RBAC.
- Cloudinary uploads, Stripe test-mode payments, email and browser push integrations.

### Frontend
- React, TypeScript, Tailwind CSS.
- TanStack Query.
- Framer Motion and GSAP 2D animations.

### Infrastructure
- npm workspaces monorepo.
- Docker Compose for local PostgreSQL and Redis.
- GitHub Actions CI for lint, typecheck and production builds.
- Frontend hosted on Netlify.
- Backend hosted on Render.
- PostgreSQL hosted on Neon; Redis hosted on Upstash.
- Cloudinary for product image storage.
- Current hosting uses free tiers and has sleep, quota and email-delivery limitations. See `PROGRESS.md`.

## Repository layout

```text
HimaCraft/
├── apps/
│   ├── backend/
│   └── frontend/
├── packages/
│   └── shared/
├── docs/
│   ├── AI_CONTEXT.md
│   ├── PROGRESS.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── API.md
│   ├── DECISIONS.md
│   └── DEVELOPMENT_LOG.md
├── docker-compose.yml
├── package.json
└── package-lock.json
```

## Product roles and domain

Roles: `CUSTOMER`, `STAFF`, `ADMIN`.

Public registration assigns `CUSTOMER`. ADMIN and STAFF roles are currently assigned manually through Prisma Studio or trusted database administration. Never permit public users to select their own role.

Core domain includes users, addresses, categories, artisans, products, product variants, product images, inventory, inventory movements, cart, wishlist, stock reservations, orders, payments, reviews, notifications and administration. Coupons, discounts and promotional pricing are explicitly excluded from the current project scope.

Important business rules:

- PostgreSQL is the source of truth.
- Money is stored as integer minor units (for NPR, paisa).
- Inventory changes and stock reservations must be transactionally safe.
- Stripe webhooks, not browser redirects, are authoritative for asynchronous payment state.
- Webhook processing must be idempotent.
- Authorization must check both role and resource ownership where applicable.
- Background work belongs in workers/queues, not long-running HTTP request handlers.

## Backend architecture

- REST API prefix: `/api/v1`.
- Modular monolith organized by business module.
- PostgreSQL/Prisma for persistent data.
- Redis for caching, rate limiting and BullMQ.
- BullMQ workers run as a separate process while sharing backend code.
- Centralized validation, error handling, logging and security middleware.
- Keep controllers thin; business rules belong in services.
- External providers are isolated behind integration modules.

## Current implementation state

### Frontend implementation — Phase 15 UI/UX redesign (completed)

- Frontend uses React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, TanStack Query 5, Axios, Zod, Lucide React, Framer Motion and GSAP.
- Vite development server uses `http://localhost:5173`; API base URL is configured through `VITE_API_BASE_URL`. Never commit `.env.local` or expose secrets through Vite variables.
- `AppProviders` owns the TanStack Query provider. Axios uses credentialed HTTP-only cookie authentication and deduplicated refresh handling. Never store authentication tokens in localStorage/sessionStorage.
- Authentication UI is implemented: login, registration, forgot/reset password and change password.
- Customer profile management includes a Security section/link to the existing `/change-password` route.
- Protected and role-based route guards are implemented. Backend authorization remains authoritative.
- Shared ADMIN/STAFF `AdminLayout` provides responsive navigation, grouped sections, dashboard entry, user identity and logout.
- Admin product management includes listing, create, edit, variants and image-management pages.
- The storefront visual foundation includes the home page, public catalogue/category/product presentation, cart and wishlist presentation. The user considered the product detail page acceptable.
- The `/admin` route now renders a real analytics dashboard using existing Phase 12 backend endpoints. It includes overview metrics, sales performance, order status distribution, inventory health, top-selling products, recent orders and management shortcuts.
- Dashboard queries use the existing admin dashboard, sales analytics and inventory insights APIs. Revenue is displayed by currency, net of refunds, and represents successful Stripe payments; COD is excluded by the backend aggregation.
- Dashboard components and frontend integration were implemented without a new backend endpoint or database migration. No chart-library dependency was required.
- The user reviewed the dashboard and confirmed the frontend production build passes.
- Further styling of Categories, Inventory and Artisans pages was explicitly deferred. Do not assume every earlier working-tree styling change in those pages was separately verified.
- Phase 15 is closed. Further UI polish, bug fixes and frontend feature integrations are deferred until after the deployment phase.
- See `PROGRESS.md` for deferred work and the current deployment priority.

### Authentication and authorization — verified complete

- Customer registration and login.
- Argon2id password hashing.
- JWT access tokens and opaque refresh tokens stored as hashes.
- HTTP-only cookies named `hc_access` and `hc_refresh`.
- Refresh rotation and session revocation.
- Authentication and RBAC middleware.
- Password change and OTP password reset.
- Email/SMTP delivery tested by user.
- Cookie authentication is the normal browser flow.
- Bearer token is supported as middleware fallback; login does not return it in the response body.
- Public registration creates CUSTOMER accounts only.
- User confirmed the authentication functionality works.

### Customer profile and addresses — verified complete

- Get and update current customer profile.
- List, create, update and delete addresses.
- Address ownership enforcement.
- Default-address handling.
- User confirmed the functionality works.

### Phase 5 — Product catalogue and categories — verified complete

#### Categories
- Public active-category listing and lookup by slug.
- ADMIN/STAFF category listing and management.
- Generated slugs when not supplied.
- Parent-child hierarchy validation and cycle prevention.
- Deletion blocked when products or child categories exist.
- Existing Prisma Category model reused; no schema migration required.

#### Products
- ADMIN/STAFF product creation, lookup by ID, update and archive.
- Generated slugs when not supplied.
- Category and optional artisan references validated.
- Archiving sets status to ARCHIVED and clears `isFeatured`; products are not hard-deleted.

#### Artisans
- ADMIN/STAFF artisan listing, lookup, creation, update and deactivation.
- Generated slugs when not supplied.
- Deactivation sets `isActive` to false instead of deleting the record.

#### Product variants
- ADMIN/STAFF nested variant management.
- SKU uniqueness handled.
- Creating a variant creates its inventory record with quantity and reserved both zero.
- Deactivation sets `isActive` to false rather than deleting the variant.

#### Product images
- ADMIN/STAFF image management through Cloudinary.
- Uploads use Multer memory storage and the multipart field `image`.
- Maximum upload size is 5 MB; accepted MIME types are JPEG, PNG and WebP.
- Primary image switching and fallback promotion after primary-image deletion are implemented.
- Failed database writes trigger a Cloudinary cleanup attempt.
- Database image deletion takes precedence over Cloudinary cleanup; failed cleanup can leave an orphaned Cloudinary asset.

#### Public catalogue
- Public product listing with search, filters, sorting and pagination.
- Public product detail lookup by slug.
- Only ACTIVE products appear in the public catalogue.
- Catalogue responses include category, artisan, primary image, active variants and inventory information.
- Public catalogue price sorting is performed in parameterized PostgreSQL SQL before pagination; this Phase 13 optimization was manually verified.

User confirmed Phase 5 endpoint verification and TypeScript typecheck. Do not assume a production build was run unless separately confirmed.

### Phase 6 — Inventory and stock reservations — implemented

- Inventory management and stock adjustment service.
- Reservation lifecycle: reserve, confirm, release and expire.
- BullMQ worker handles Stripe reservation expiry.
- Worker startup and graceful shutdown integrated.
- Backend TypeScript typecheck passed.
- Endpoint verification was intentionally skipped at the user's request.

### Phase 7 — Cart and wishlist — implemented

- Customer cart retrieval, add, update, remove and clear operations.
- Customer wishlist retrieval, add and remove operations.
- Cart validates active products/variants and available stock.
- Cart totals use server-side variant prices.
- Wishlist entries are variant-specific.
- Customer-only authorization and trusted-origin protection on mutations.
- Backend TypeScript typecheck passed.
- Endpoint verification remains unconfirmed.


### Phase 8 — Checkout, shipping and order lifecycle — completed

- Customer checkout creates order/item snapshots, delivery snapshot, initial payment, status history and stock reservations transactionally.
- Checkout supports COD and Stripe selection. COD is the default; shipping remains free (`shippingFee = 0`).
- Customer order listing, detail and pending-order cancellation are implemented.
- ADMIN/STAFF order listing, detail and status transitions are implemented.
- Confirmation consumes reserved stock; cancellation releases active reservations.
- Coupons, discounts and promotional pricing were removed from schema and database.
- Customer order endpoints were manually verified; admin/staff endpoints were marked verified per user confirmation.
- Backend typecheck and migration checks passed for the Phase 8 work.

### Phase 9 — Payments and Stripe webhooks — paused / incomplete

Implemented so far:
- Stripe SDK and optional environment configuration.
- Stripe Checkout Session creation from customer checkout when `paymentMethod: "STRIPE"` is selected; COD remains supported.
- Checkout Session creation uses an idempotency key and stores the provider session identifier.
- Stripe webhook endpoint uses raw request-body parsing and signature verification.
- Webhook event records support duplicate-event protection.
- Checkout completion, asynchronous success/failure and session expiry handling are implemented in the webhook service.
- Payment success confirms eligible stock reservations; failure/expiry releases reservations and cancels pending orders.
- Late-payment handling records the payment outcome and avoids confirming an order whose reservation has expired.
- `PaymentRefund` schema/model and migration were added; the refund service was implemented and Prisma Client regenerated after resolving a stale generated-client type.
- Refund processing currently has no completed admin API integration or refund-webhook reconciliation.

Deferred / not completed:
- Admin refund validation, controller and route integration.
- Refund webhook reconciliation and robust recovery for uncertain provider/database outcomes.
- Final payment lifecycle review for race conditions, out-of-order events and edge cases.
- Stripe CLI and end-to-end payment/refund verification.
- Phase 9 documentation is recorded as partial; do not describe Phase 9 as complete.

Automated tests and Stripe CLI verification remain deferred by user preference.
Coupons, discounts and promotional pricing are excluded from the current project scope. Do not introduce them in checkout, order or payment implementation.


### Phase 10 — Reviews and product recommendations — verified complete

#### Reviews
- Public listing: `GET /api/v1/products/:productId/reviews`.
- CUSTOMER create: `POST /api/v1/products/:productId/reviews`.
- Owner-only update/delete: `PATCH /api/v1/reviews/:reviewId`, `DELETE /api/v1/reviews/:reviewId`.
- A review requires a delivered purchase of the product; rating is 1–5.
- The existing unique constraint `[userId, productId]` allows one review per customer/product.
- Reviews are immediately public; there is no moderation/approval workflow.
- User confirmed the review feature works.

#### Recommendations
- Public popular products: `GET /api/v1/products/recommendations/popular`.
- Public related products: `GET /api/v1/products/:productId/related`.
- CUSTOMER personalized products: `GET /api/v1/products/recommendations/for-you`.
- `limit` is validated as integer 1–20, default 8.
- Popular ranking aggregates quantities from DELIVERED order items through `OrderItem.variantId -> ProductVariant.productId`.
- Related products prefer the same category and matching material, then fill from the same category.
- Personalized results use the customer's delivered-purchase categories, exclude previously purchased products and fall back to popular products for customers without delivered purchase history.
- Recommendation service/controller/validation were implemented in the products module; routes belong in the public `catalog.routes.ts`, not the ADMIN/STAFF-only `product.routes.ts`.
- Backend TypeScript typecheck passed and the user confirmed endpoint verification.
- No schema migration was required. Nullable historical `OrderItem.variantId` values are skipped. Recently viewed recommendations are out of scope because product-view tracking does not exist.
- Popularity is aggregated at request time; consider caching/pre-aggregation only if performance warrants it.

### Phase 11 — Notifications and browser push — verified backend complete

#### In-app notifications
- Authenticated notification APIs: list with pagination/unread filtering, mark one read, mark all read and delete one.
- Order notifications are persisted for order placement, customer cancellation and ADMIN/STAFF order-status changes.

#### Browser push backend
- VAPID configuration uses `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`; never document their values.
- Authenticated push APIs expose the public key, save/update subscriptions and unsubscribe.
- Dedicated BullMQ `push` queue/worker: one job per subscription, 3 attempts, exponential backoff starting at 5 seconds, concurrency 5.
- Expired subscriptions returning provider HTTP 404/410 are deleted. Other delivery errors propagate for BullMQ retry.
- Push queue/worker lifecycle is integrated into server startup and graceful shutdown.
- Push events: order placed, customer cancellation and ADMIN/STAFF order-status changes. Enqueue failures are logged and do not fail order operations.

#### Queued order emails
- Reuses the existing SMTP/Nodemailer integration.
- Queued email events: order placed, ADMIN/STAFF order-status update, customer cancellation and ADMIN/STAFF cancellation.
- Email delivery runs through BullMQ rather than in the HTTP request lifecycle. Queue retry and worker lifecycle are implemented and manually verified by the user.
- Payment success/failure/refund emails and notifications remain out of scope.

#### Deferred / limitations
- Frontend service worker, permission UX and browser-side push handling are deferred. Real browser push delivery has not been end-to-end verified.
- No Prisma schema migration was required for Phase 11.
- No transactional outbox: Redis enqueue failure after a committed order transaction can leave a durable in-app notification without its push job. Treat this as a known reliability limitation.

### Phase 12 — Admin operations and analytics — verified complete

- `GET /api/v1/admin/dashboard?period=30d`: ADMIN-only dashboard summary for `7d`, `30d` or `90d` (default `30d`), including customers, product counts by status, order counts, revenue grouped by currency, inventory summary and latest five orders.
- `GET /api/v1/admin/analytics/sales?period=30d`: ADMIN-only daily UTC order/revenue series by currency, including gross, refunded and net values; fills dates without activity. Uses raw SQL for aggregation.
- `GET /api/v1/admin/inventory/insights`: ADMIN-only inventory summary plus capped lists of active variants with no available stock and active variants missing inventory records. No configurable low-stock threshold is implemented.
- Audit writes reuse the existing `AuditLog` model and shared helper `src/shared/audit/audit-log.ts`. Audit records are written inside the same Prisma transaction as the mutation.
- Audited actions: order status update; inventory adjustment; product create/update/archive; category create/update/delete; artisan create/update/deactivate. Actor user ID and request IP are recorded; metadata avoids secrets.
- `GET /api/v1/admin/audit-logs`: ADMIN-only, read-only, paginated/filterable audit-log listing. Filters include action, entity, userId and from/to timestamps; results include basic optional actor details.
- User confirmed backend typecheck and endpoint verification. No Prisma schema migration was required for Phase 12.


### Phase 13 — Backend hardening and performance — selected scope complete
- Public catalogue price sorting is performed in parameterized PostgreSQL SQL before pagination.
- `server.ts` shuts down gracefully: HTTP server drain, worker close, queue close, then database/Redis disconnect, with a bounded shutdown deadline and startup-failure cleanup.
- Inventory, push and email queue/worker reliability was reviewed. Current best-effort post-commit queue submission remains; no transactional outbox exists.
- Reusable Redis cache helper: `src/shared/cache/redis-cache.ts`. It provides JSON serialization, TTL, versioned cache namespaces and graceful DB fallback on Redis cache failures.
- Public category list and category-by-slug endpoints are cached for 300 seconds. Category mutations and product create/update/archive increment the category cache version because category responses include product counts.
- Product list/detail endpoints intentionally remain uncached because responses include live inventory availability and inventory changes through several transactional paths.
- User confirmed typecheck, endpoint/cache verification, invalidation and Redis-unavailable fallback.
- API security audit was intentionally deferred before completion. Do not claim it is complete. See `PROGRESS.md` for follow-up areas.
- No further Redis caching endpoints are currently planned.

## Known environment

- Project root: `~/Desktop/HimaCraft`.
- Node.js: `v22.22.1`.
- Local Docker Compose services: PostgreSQL 17 and Redis 7.
- Prisma 7.
- Prisma client import path: `../../generated/prisma/client.js`.
- Backend database singleton: `apps/backend/src/config/database.ts`, exports `prisma`.
- Prisma config: `apps/backend/prisma7.config.ts`.
- Live frontend: `https://himacraft.netlify.app`.
- Live backend: `https://himacraft.onrender.com`.
- Production PostgreSQL: Neon (Singapore); production Redis: Upstash (Singapore).
- Product image storage: Cloudinary.
- Remote Neon schema has migrations applied, but local database records were not copied. Initial production admin/data setup remains separate.
- Do not assume local services are running without fresh confirmation.

## Development workflow

For each batch:

1. Read `AI_CONTEXT.md`, `PROGRESS.md` and relevant architecture/database/API documentation.
2. Inspect current relevant source files, package scripts and schema.
3. State implementation scope and assumptions.
4. Implement a coherent batch with exact file paths.
5. Provide commands for typecheck, build, migrations and/or manual verification as appropriate.
6. Review actual output and resolve errors.
7. Update API/database/architecture documentation where affected.
8. Update `PROGRESS.md` only after verification.
9. Add a concise entry to `DEVELOPMENT_LOG.md`.
10. Provide a concise handoff summary.

## Current phase and next action

- **Current priority: Phase 16 — Production deployment and CI/CD.** Phase 15 storefront/admin UI/UX work is complete. The user reviewed the admin analytics dashboard and confirmed the frontend production build passes.
- The `/admin` dashboard is implemented using the existing Phase 12 dashboard, sales analytics and inventory insights APIs. Do not rebuild it or add duplicate analytics endpoints without a concrete issue.
- Begin Phase 16 with repository and host discovery. Inspect Dockerfiles, Compose files, npm scripts, backend and worker entrypoints, environment loading, health endpoints, Prisma migration scripts, persistent storage requirements and the actual Ubuntu host/network setup.
- Establish a secure, reproducible production topology for frontend, API, BullMQ worker, PostgreSQL, Redis and Nginx. Keep secrets outside source control and container images. Preserve existing database data.
- Implement production containers, CI, controlled CD, safe serialized migrations, HTTPS, health/readiness checks, persistent storage, backups/restore, monitoring, rollback and operational runbooks.
- Do not claim production deployment, CI/CD, backups, monitoring or rollback are complete until configured and verified. The application is not yet documented as deployed.
- **Feature integration is paused until after the deployment phase.** Remaining work includes customer checkout UI and order placement, customer order history/details/actions, ADMIN/STAFF order management UI, notification center, browser service worker/push UX, reviews UI and recommendation sections.
- Phase 9 remains partially implemented and paused. Refund administration, refund webhook reconciliation, payment lifecycle hardening and Stripe CLI/end-to-end verification remain deferred.
- Phase 13 API security audit and transactional outbox remain deferred. Phase 11 browser push client integration remains deferred.
- Further UI polish and fixes discovered during deployment or later feature work should be recorded and addressed after the deployment foundation, except issues that prevent a safe deploy.
- Automated tests remain deferred at the user's request. Use lint, typecheck, build and manual verification as appropriate.
- Preserve current source behavior and database data. Inspect source and environment before changing deployment architecture.

## New-chat continuation prompt — Phase 15 UI/UX

"Phase 15 storefront/admin UI/UX work is complete. The `/admin` analytics dashboard is implemented using existing Phase 12 backend endpoints, and the user reviewed it and confirmed the frontend production build passes. Do not restart Phase 15 or recreate dashboard functionality. Further UI polish, fixes and frontend feature integration are deferred until after Phase 16 deployment. Read `AI_CONTEXT.md` and `PROGRESS.md` for the verified state and deferred backlog."

## New-chat continuation prompt — Phase 16 deployment

"Continue HimaCraft Phase 16 — production deployment and CI/CD. Read `docs/AI_CONTEXT.md`, `docs/PROGRESS.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` and `docs/DEVELOPMENT_LOG.md`.

Phase 15 storefront/admin UI/UX work is complete. The admin analytics dashboard is implemented and user-reviewed; the frontend production build passed. Do not restart completed UI work.

First inspect the actual repository and Ubuntu host: Dockerfiles, Compose files, npm scripts, backend/API and BullMQ worker entrypoints, environment loading, health endpoints, Prisma migration scripts, storage dependencies and current network setup. Do not assume production infrastructure already exists.

Establish secure production containers and topology for frontend, API, worker, PostgreSQL, Redis and Nginx. Implement CI for lint/typecheck/build and image creation; automated tests remain deferred. Establish immutable versioned artifacts, controlled CD, serialized safe Prisma migrations, HTTPS, health/readiness checks, persistent data, backups/restore, monitoring, rollback and operational runbooks.

Explain and implement safe releases with active users in mind: expand/contract database migrations, backward-compatible API changes, worker queue payload compatibility, readiness checks and controlled traffic switching. Preserve database data; never reset production volumes or expose `.env`.

Feature integration is paused until after deployment. Customer checkout UI, customer/admin order interfaces, notification client/push UX, reviews and recommendation UI, further UI polish and fixes remain deferred. Phase 9 refunds/webhook reconciliation remain separately paused. Do not claim deployment success until the user verifies it. Proceed one source-inspected, verified step at a time."

## New-chat continuation prompt — resume feature integration

"Resume HimaCraft Phase 14 frontend/backend feature integration after Phase 15 UI/UX and Phase 16 deployment foundations are completed. Read `docs/AI_CONTEXT.md`, `docs/PROGRESS.md`, `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/DATABASE.md` and `docs/DECISIONS.md`. Feature integration was intentionally paused, not cancelled. Inspect actual source before each feature and follow the documented deferred list in `PROGRESS.md`: customer order history/details/actions; ADMIN/STAFF order management; Phase 12 dashboard/analytics/inventory insights frontend; notification center; browser service worker/push UX; reviews/recommendations UI; customer checkout last. Phase 9 refunds/webhook reconciliation remain separately paused unless requested. For each feature, inspect backend route/controller/service/validation and current frontend, implement only missing work, verify locally, commit a focused change, let CI build/lint/typecheck, deploy to staging/preview, manually verify, then promote the same immutable artifact to production and monitor/retain rollback. Do not duplicate backend functionality, alter schema without need, or bundle unrelated features. Preserve data, automated tests remain deferred unless user changes that preference, concise/code-first and one step at a time."
