# HimaCraft documentation update — 2026-12-04

This update revises the existing documentation files under `docs/` following the selected Phase 13 backend hardening/performance work and the Phase 14 frontend workflow decision.

Updated files:
- `AI_CONTEXT.md`
- `PROGRESS.md`
- `ARCHITECTURE.md`
- `DATABASE.md`
- `API.md`
- `DECISIONS.md`
- `DEVELOPMENT_LOG.md`
- `README_UPDATE.md`

## Current status

- Phase 13 selected scope is implemented and manually verified: DB-level catalogue price sorting, graceful HTTP/worker shutdown, background-worker reliability review and Redis caching for public category list/detail reads.
- Redis category caching uses a 300-second TTL and versioned invalidation. Category and product mutations invalidate after commit. Redis cache failures fall back to PostgreSQL.
- Product list/detail endpoints remain uncached because they include live inventory availability. No further endpoint caching is planned at this time.
- The API security audit was intentionally deferred before completion. Do not claim it is complete.
- A transactional outbox is not implemented. Push/email queue submission remains best-effort after DB commit; enqueue failures can leave in-app notifications without corresponding push/email jobs.
- Phase 9 Stripe/refund work remains paused and incomplete.
- Automated tests remain deferred. Phase 6 endpoint verification was skipped; Phase 7 endpoint verification remains unconfirmed.
- Phase 14 is next. Frontend work will proceed module by module: implement a functional area, integrate its relevant backend endpoints, manually test the complete flow, fix issues, then proceed to the next module. The user prefers concise implementation guidance and will request explanations when needed.
- Frontend service-worker/browser push UX remains deferred until its own module is planned.
- Deployment and CI/CD remain Phase 15.
