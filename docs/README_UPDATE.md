# HimaCraft documentation update — 2026-12-07

This update reconciles the project documentation with the latest verified Phase 14 frontend work and establishes the next implementation handoff.

## Updated files
- `AI_CONTEXT.md` — current frontend state and new-chat handoff updated through Phase 14.12; Phase 14.13 cart is next.
- `PROGRESS.md` — Phases 14.8–14.12 marked complete with their scope and verification; Phase 14.13 recorded as next.
- `ARCHITECTURE.md` — frontend feature structure updated for products, inventory and cart.
- `DEVELOPMENT_LOG.md` — added the Phase 14.8–14.12 completion milestone and cart handoff.
- `README_UPDATE.md` — this update summary.

## Unchanged files
- `API.md` — existing backend cart, inventory, catalogue and order contracts remain the source of truth; no API contract change was made in these frontend phases.
- `DATABASE.md` — no Prisma schema/database changes were made in the Phase 14.8–14.12 frontend work.
- `DECISIONS.md` — no new durable architecture decision was introduced.

## Completed frontend work
- Phase 14.8: ADMIN/STAFF product listing, create/edit, variant management and image management (upload, preview, metadata, primary selection and deletion).
- Phase 14.9: admin inventory listing and stock adjustment UI.
- Phase 14.10: public category browsing and category-scoped product listing.
- Phase 14.11: public product catalogue with category/material/price/search/sort/pagination controls.
- Phase 14.12: public product details with image gallery, variants, stock availability and customer add-to-cart.
- User confirmed manual verification; frontend production build and lint passed for the completed batches.

## Next phase — 14.13 Customer shopping cart

Existing frontend cart work includes cart types, `addCartItem` API and `useAddCartItem` mutation/cache integration under `['cart']`. The cart read query and full `/cart` page, quantity update, item removal and clear-cart UI are not yet implemented. Reuse the existing authenticated customer backend cart endpoints. Inspect the current cart source, backend routes/controller/service/validation, auth/session hooks and router before implementation. Preserve the existing query-cache key. Phase 7 backend endpoint verification remains unconfirmed.

## Standing constraints
- Source code and actual command output are authoritative; inspect before modifying.
- Keep guidance concise and code-first; avoid rework and unnecessary architecture changes.
- Preserve existing database data.
- Automated tests remain deferred unless requested.
- Frontend commands: `npm run build --workspace=apps/frontend` and `npm run lint --workspace=apps/frontend`; there is no frontend `typecheck` script.
- Phase 9 Stripe/refund work remains intentionally paused and incomplete.
- Coupons, discounts and promotional pricing remain excluded.
- Transactional outbox and remaining API security audit remain deferred.
- Browser service-worker/push UX remains deferred.
