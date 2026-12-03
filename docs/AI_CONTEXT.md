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
- Update documentation after each coherent implementation batch.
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
- GitHub Actions CI/CD.
- Nginx and HTTPS for VPS deployment.
- Ubuntu PC acting as a VPS initially; suitable free/low-cost cloud deployment later.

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
- Price sorting currently loads matching products and sorts in application code before pagination. This is a known optimization opportunity.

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

### Phase 11 — Notifications and browser push — in progress

#### In-app notifications
- Notification APIs are implemented and manually verified:
  - `GET /api/v1/notifications` (pagination and `unreadOnly` filtering).
  - `PATCH /api/v1/notifications/:notificationId/read`.
  - `PATCH /api/v1/notifications/read-all`.
  - `DELETE /api/v1/notifications/:notificationId`.
- All notification endpoints require authentication and scope records to the authenticated user. Mutations use trusted-origin protection.
- Order notifications are persisted in the same database transactions as order placement, customer cancellation and ADMIN/STAFF order-status updates.

#### Browser push backend
- VAPID configuration is loaded from `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`; never document or expose their values.
- Push subscription APIs are implemented and verified:
  - `GET /api/v1/notifications/push/public-key`.
  - `POST /api/v1/notifications/push/subscriptions`.
  - `DELETE /api/v1/notifications/push/subscriptions`.
- Push delivery uses a dedicated BullMQ `push` queue with one job per subscription and a worker concurrency of 5.
- Jobs retry up to 3 attempts with exponential backoff starting at 5 seconds. Expired subscriptions (provider HTTP 404/410) are deleted. Other delivery errors are thrown for BullMQ retry.
- Push queue and worker are initialized and shut down through the server lifecycle. User confirmed queue verification and backend TypeScript typecheck passes.
- Order push events: order placed, customer cancellation and ADMIN/STAFF order-status changes. Push enqueue failures are logged and do not fail the order operation.

#### Scope and remaining work
- Only order notifications are in scope. Payment notifications, including payment failure/refund notifications, are explicitly excluded for now.
- Email/SMTP works for the existing authentication OTP flow, but order email notifications have not been implemented. This is the next backend task.
- Frontend service worker, permission UX and browser-side push handling are intentionally deferred.
- Real browser push delivery has not been end-to-end verified because the frontend service worker is deferred.
- No Prisma schema migration was required for Phase 11 so far.
- Queue enqueueing is not protected by a transactional outbox. If Redis is unavailable after an order transaction commits, the durable in-app notification remains, but its push job may not be queued.

## Known environment

- Project root: `~/Desktop/HimaCraft`.
- Node.js: `v22.22.1`.
- Docker Compose services: PostgreSQL 17 and Redis 7.
- Prisma 7.
- Prisma client import path: `../../generated/prisma/client.js`.
- Backend database singleton: `apps/backend/src/config/database.ts`, exports `prisma`.
- Prisma config: `apps/backend/prisma7.config.ts`.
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

- Phases 1–5: completed; Phase 5 endpoint groups were manually verified.
- Phase 6: implemented; backend typecheck and worker startup confirmed; endpoint verification intentionally skipped.
- Phase 7: implemented; backend typecheck passed; endpoint verification remains unconfirmed.
- Phase 8: completed; customer order endpoints manually verified and admin/staff endpoints marked verified per user confirmation.
- Phase 9: partially implemented and intentionally paused. Stripe Checkout and webhook foundations exist; refund schema/service exist, but admin refund API integration, refund webhook reconciliation, lifecycle hardening and end-to-end verification remain deferred.
- Phase 10 — Reviews and product recommendations: implementation and endpoint verification confirmed by the user.
- **Current phase: Phase 11 — Notifications and browser push.**
- In-app notification APIs and push-subscription APIs are implemented and verified. Order notification persistence and order push event integration are implemented. Push queue verification and backend typecheck are confirmed.
- Immediate next action: inspect the existing SMTP email service and implement queued order email notifications. Keep payment notifications excluded and frontend service-worker work deferred.

Coupons, discounts and promotional pricing remain excluded. Automated tests remain deferred unless the user changes that preference.

## New-chat continuation prompt

"Continue HimaCraft development. Read `docs/AI_CONTEXT.md`, `docs/PROGRESS.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API.md` and `docs/DECISIONS.md`. Phase 9 (Stripe payments and webhooks) remains intentionally paused and incomplete; do not resume unless requested. Phase 10 reviews and product recommendations are implemented and endpoint verification was confirmed by the user. Phase 11 is in progress: in-app notification APIs and push-subscription APIs are implemented and verified; order notifications are persisted for order placement, customer cancellation and admin/staff status changes; a dedicated BullMQ push queue/worker processes one job per subscription with 3 attempts and exponential backoff. The user confirmed queue verification and backend typecheck passes. Payment notifications are out of scope. Frontend service worker/browser delivery UX is deferred. Next, inspect the existing SMTP email service and implement queued order email notifications. Real browser push delivery has not been end-to-end verified. There is no transactional outbox yet, so Redis enqueue failure can leave an in-app notification without a corresponding push job. Coupons, discounts and promotional pricing are excluded. Keep explanations concise, implement backend-first, defer automated tests unless requested, and update existing documentation after coherent implementation batches."
