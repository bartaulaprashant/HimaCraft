# HimaCraft — Architecture Decision Records

Record durable technical decisions here. Add new decisions with a date, context, decision and consequences. Do not silently reverse an existing decision.

## D-001 — Modular monolith

**Decision:** Build one modular backend application rather than microservices.

**Reason:** The project is developed by one learner/developer with AI assistance. A modular monolith provides clear boundaries without distributed-system overhead.

## D-002 — npm workspaces monorepo

**Decision:** Use npm workspaces for backend, frontend and shared package.

**Reason:** One repository simplifies coordinated changes, shared contracts and CI.

## D-003 — PostgreSQL as source of truth

**Decision:** Use PostgreSQL for durable business data; Redis is an auxiliary cache/coordination layer.

**Reason:** Relational integrity and transactions are important for orders, payments and inventory.

## D-004 — Prisma ORM

**Decision:** Use Prisma with PostgreSQL and the Prisma 7 driver-adapter configuration already established in the repository.

**Reason:** Typed database access and migrations. Keep the current working Prisma configuration unless a verified issue requires a change.

## D-005 — API versioning

**Decision:** Prefix REST endpoints with `/api/v1`.

## D-006 — Role model

**Decision:** Initial application roles are `CUSTOMER`, `STAFF` and `ADMIN`.

**Reason:** The product is a single-store e-commerce application, not a multi-vendor platform.

## D-007 — Money representation

**Decision:** Store money as integer minor units; NPR amounts are represented in paisa.

**Reason:** Avoid floating-point rounding errors.

## D-008 — Authentication token storage

**Decision:** Use short-lived access JWTs and rotating refresh tokens in HTTP-only cookies. Store only a cryptographic hash of each refresh token in PostgreSQL.

**Reason:** Reduce token exposure and support session revocation/reuse detection. Final cookie, CSRF and token details must be documented with the implementation.

## D-009 — Password hashing

**Decision:** Use Argon2id for password hashing.

## D-010 — Background jobs

**Decision:** Use Redis-backed BullMQ queues with a separate worker process sharing backend code.

**Reason:** Keep slow/retryable work outside HTTP request lifecycles.

## D-011 — Payment authority

**Decision:** Stripe webhook events are authoritative for asynchronous payment state. Verify signatures and process events idempotently.

## D-012 — Deployment learning path

**Decision:** Deploy first to the user's Ubuntu PC acting as a VPS, then consider a free/low-cost cloud target.

**Reason:** Learn the full deployment and server-management lifecycle.

## D-013 — Verify before marking complete

**Decision:** A feature is complete only after relevant checks have been run and successful results confirmed.

**Reason:** Generated code alone does not prove a working implementation.

## D-014 — Documentation as continuity

**Decision:** Repository documentation is the durable project memory across ChatGPT conversations. The existing context, progress, architecture, database, API, decisions and development-log documents are the handoff source, together with actual source code.

**Reason:** Prevent context-window loss from interrupting development. Do not create separate phase documentation unless explicitly requested.

## D-015 — Product archival

**Decision:** Product removal through the administration API archives the product by setting status to `ARCHIVED` and clearing `isFeatured`, rather than hard-deleting it.

**Reason:** Preserve product records and their relationships for historical and operational integrity.

## D-016 — Artisan and variant deactivation

**Decision:** Artisan and product variant DELETE routes deactivate their records instead of hard-deleting them.

**Reason:** Preserve relationships and historical references while preventing inactive records from being treated as active catalogue options.

## D-017 — Inventory initialization with variants

**Decision:** Creating a product variant also creates its inventory record with quantity and reserved both set to zero.

**Reason:** Ensure each newly created variant has an inventory record before stock-management operations begin.

## D-018 — Cloudinary product image storage

**Decision:** Store product image files in Cloudinary and image metadata, URL and Cloudinary public ID in PostgreSQL.

**Reason:** Keep binary media outside the relational database while retaining database-managed image relationships and ordering.

**Consequences:** Cloudinary cleanup is best-effort. A failed cleanup can leave an orphaned asset. A failed database write after upload triggers a compensating Cloudinary deletion attempt.

## D-019 — Public and protected product route registration

**Decision:** Register the public catalogue router before the protected product administration router under `/api/v1/products`.

**Reason:** Both routers share a URL prefix. The public listing and slug routes must be matched before requests fall through to the router that applies authentication and ADMIN/STAFF authorization.


## D-020 — Exclude coupons and discounts

**Date:** 2026-11-28

**Decision:** Coupons, discounts, promotional pricing and coupon-redemption functionality are excluded from HimaCraft's current product scope. Checkout and order calculations will use the applicable product prices and separately defined shipping charges, without coupon or discount adjustments.

**Reason:** Keep the initial single-store e-commerce implementation focused on catalogue, inventory, cart, checkout, orders and payments without introducing a separate promotional-pricing subsystem.

**Consequences:** Do not implement coupon or discount endpoints, services, validation, UI or order-calculation logic. Existing completed phases do not depend on this functionality. Reconsider this decision only if the project scope is explicitly changed in the future.

## D-021 — COD checkout and free shipping

**Date:** 2026-11-28

**Decision:** The initial checkout flow uses Cash on Delivery (COD). The payment record is created with `PENDING` status. Shipping is free, so `shippingFee` is zero and the order total equals the subtotal.

**Reason:** Keep the initial checkout and order lifecycle focused while payment-provider integration is implemented separately.

**Consequences:** Stripe payment processing and webhook handling are implemented in Phase 9. Do not add shipping charges or alternative payment methods without an explicit scope decision.


## D-022 — Defer completion of Phase 9 and proceed to Phase 10

**Date:** 2026-11-28

**Decision:** Pause Phase 9 with its current partial Stripe implementation and proceed to Phase 10 — Reviews and product recommendations. Do not complete the admin refund API, refund webhook reconciliation or remaining payment lifecycle hardening unless the user explicitly resumes Phase 9.

**Reason:** Prioritize the next planned product capability while preserving the current payment work and its known gaps.

**Consequences:** Documentation must describe Phase 9 as partially implemented and unverified, not complete. Stripe CLI and end-to-end payment/refund verification remain deferred. Phase 10 must begin by inspecting the existing Review schema and code before deciding implementation details.


## D-023 — Product review eligibility and visibility

**Date:** 2026-12-03

**Decision:** A customer may create one review per product only after an order containing that product reaches `DELIVERED`. Ratings are 1–5. Reviews are published immediately without an approval/moderation stage. Only the review owner may update or delete their review.

**Reason:** Tie reviews to actual customer purchases while keeping the initial review workflow straightforward.

**Consequences:** Reuse the existing `Review` model and unique `[userId, productId]` constraint. Do not introduce moderation queues or approval states without an explicit scope change.

## D-024 — Initial product recommendation strategy

**Date:** 2026-12-03

**Decision:** Implement three recommendation surfaces: popular products ranked by quantities in delivered orders; related products selected from the same category with matching material preferred; and customer-personalized products based on delivered purchase categories, excluding previously purchased products. Customers without delivered purchase history receive popular-product fallback results.

**Reason:** Use existing order and catalogue data to deliver useful recommendations without adding a tracking model or schema migration.

**Consequences:** Recently viewed recommendations are out of scope until product-view tracking exists. Popularity is calculated at request time initially; caching or pre-aggregation may be added if measured performance requires it. Recommendation endpoints passed TypeScript typecheck; manual endpoint verification remains to be confirmed.


## D-025 — Order-only notification scope for Phase 11

**Date:** 2026-12-03

**Decision:** Phase 11 notification events are limited to order placed, customer cancellation and ADMIN/STAFF order-status changes. Payment failure, payment success and refund notifications are excluded for now. Frontend service worker and browser-side notification UX are deferred.

**Reason:** Complete the backend order-notification foundation without reopening the intentionally paused Phase 9 payment work or expanding into frontend implementation prematurely.

**Consequences:** Do not add payment-related notification triggers during the remaining Phase 11 email work. Queued order emails use the existing SMTP service and BullMQ background processing for order placement, ADMIN/STAFF status updates, customer cancellation and ADMIN/STAFF cancellation. Payment-related emails remain excluded. Real browser push delivery cannot be end-to-end verified until the frontend service worker is added.

## D-026 — Per-subscription BullMQ push delivery

**Date:** 2026-12-03

**Decision:** Queue browser push delivery as one BullMQ job per registered push subscription. Jobs contain a subscription ID and notification payload; the worker loads the current subscription from PostgreSQL. Retry failed delivery up to 3 attempts with exponential backoff starting at 5 seconds. Remove subscriptions when the provider reports HTTP 404 or 410.

**Reason:** Isolate failures so a retry for one browser subscription does not resend to other subscriptions that already succeeded. Avoid copying subscription endpoint/key material into Redis job payloads.

**Consequences:** Push delivery is at-least-once for an individual subscription and can be retried. Enqueue failures are logged and do not fail the order operation. There is no transactional outbox yet; Redis failure after the order transaction can prevent a push job from being queued while the in-app notification remains saved. Revisit outbox reliability during backend hardening.


## D-027 — Queue order email notifications

**Date:** 2026-12-03

**Decision:** Reuse the existing SMTP/Nodemailer integration and BullMQ infrastructure to send order emails asynchronously. The supported events are order placement, ADMIN/STAFF order-status updates, customer cancellation and ADMIN/STAFF cancellation. Payment success/failure/refund emails are excluded.

**Reason:** Keep email delivery out of HTTP request lifecycles and reuse the existing provider integration and job infrastructure rather than introducing another delivery system.

**Consequences:** Queue/worker behavior and the supported email scenarios were manually verified. No schema migration was required. Inspect the current worker/queue implementation before changing retry or concurrency policy.

## D-028 — Transactional audit writes and ADMIN-only audit access

**Date:** 2026-12-03

**Decision:** Reuse the existing `AuditLog` model. Write audit entries inside the same Prisma transaction as each audited business mutation. Expose audit history through a read-only ADMIN-only API with pagination and filters.

**Reason:** Ensure successful audited mutations and their audit records commit or roll back together, while restricting access to operational history.

**Consequences:** Current audited actions include order status updates, inventory adjustments, product create/update/archive, category create/update/delete and artisan create/update/deactivate. No schema migration was required. Do not move audit writes outside the business transaction without an explicit consistency decision.


## D-029 — Cache only stable public category reads initially

**Decision:** Add Redis application caching only for public category list and category-by-slug reads, using a five-minute TTL and a versioned namespace. Do not cache product list/detail responses or add further cache targets unless explicitly planned.

**Reason:** Category responses are useful read-heavy data and can be invalidated after category and product mutations. Product catalogue responses include live inventory availability and inventory changes through multiple transaction paths; caching them without a complete consistency strategy risks showing customers stale stock.

**Consequences:** Cache failures fall back to PostgreSQL. Category mutations and product create/update/archive mutations increment the category cache version after successful commit. If invalidation fails, stale values may remain until TTL expiry. PostgreSQL remains the source of truth; no database schema change is required.

## D-030 — Defer transactional outbox and remaining API security audit

**Decision:** Keep current best-effort post-commit push/email enqueue behavior and defer transactional outbox implementation. The Phase 13 API security audit was intentionally stopped and is deferred, not completed.

**Reason:** The user chose to avoid expanding the current hardening batch and proceed after implementing a limited Redis cache target.

**Consequences:** Queue submission failure can leave an in-app notification persisted without its push/email job. Remaining security review areas must be revisited before describing the API as fully audited or production-hardened.


## D-031 — Pause feature integration for UI/UX and deployment

**Date:** 2026-12-07

**Decision:** After frontend Phase 14.15, pause new backend/frontend feature integration and customer checkout. Prioritize Phase 15 comprehensive frontend UI/UX redesign, then Phase 16 Dockerized production deployment, CI/CD and operational readiness. Resume the existing Phase 14 deferred feature list only after those foundations are established.

**Reason:** The application has substantial backend and frontend functionality, but the current UI is still a collection of functional feature screens rather than a cohesive e-commerce storefront. The user wants a credible partially completed project that can be deployed and then evolved through a realistic release pipeline.

**Constraints:** Preserve existing Phase 14 and Phase 8/9/11/12 backlog structure; do not invent duplicate feature phases. Do not claim production deployment, CI/CD, monitoring, backups or rollback are complete until implemented and verified. Automated tests remain deferred. Checkout remains deferred until requested.

**Release principle:** Each future feature should be a focused change, validated by CI, built as an immutable artifact, deployed through a controlled release, smoke-checked and monitored, with a documented rollback path. Use backward-compatible API/schema changes and expand-and-contract migrations to keep existing users operating during updates where the deployment topology permits.


## D-032 — HimaCraft Phase 15 visual direction and implementation constraints

**Date:** 2026-12-08

**Decision:** Use a warm, craft-focused visual system for the Phase 15 frontend redesign: ivory/cream surfaces, Himalayan forest green as the primary brand color, terracotta/earth accents and wool-inspired neutrals. Use Cormorant Garamond for display/editorial headings and DM Sans for body, navigation, forms and product information.

**Implementation constraints:** Continue from the existing visual foundation and redesigned screens rather than restarting them. Preserve current routes, business logic, API hooks/contracts and data behavior. Inspect each page before editing. Use React Icons for wishlist hearts and appropriate interface icons. Keep profile and address pages largely unchanged; add only a visible Security / Change password link from profile management to the existing `/change-password` route. Customer checkout remains deferred.

**Verification:** UI changes are not considered complete until the frontend build/lint and relevant manual responsive/functional checks are confirmed by the user. The current login/register/AuthLayout redesign is awaiting that confirmation.
