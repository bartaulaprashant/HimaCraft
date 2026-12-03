# HimaCraft — Database Notes

## Database choices

- PostgreSQL 17
- Prisma 7
- PostgreSQL driver adapter (`@prisma/adapter-pg`)
- Prisma schema: `apps/backend/prisma/schema.prisma`
- Prisma config: `apps/backend/prisma7.config.ts`

PostgreSQL is the source of truth. Redis must not replace durable relational records.

> This is a working schema snapshot, not a replacement for `schema.prisma`. Inspect the live schema before every schema change.

## Authentication and user models

### User

Known fields:
- `id`
- `email` (unique)
- `passwordHash`
- `firstName`, `lastName`
- optional `phone`
- `role` (`UserRole`, default `CUSTOMER`)
- `status` (`UserStatus`, default `ACTIVE`)
- optional `emailVerifiedAt`
- `createdAt`, `updatedAt`

Relations include addresses, refresh tokens, password-reset OTPs, cart, wishlist items, orders, reviews, notifications, push subscriptions and audit logs.

### RefreshToken

- `id`
- `userId`
- `tokenHash` (unique)
- `expiresAt`
- optional `revokedAt`
- `createdAt`
- User relation with cascade delete
- Index on `[userId, expiresAt]`

### PasswordResetOtp

- `id`
- `userId`
- `otpHash`
- `expiresAt`
- `attempts` (default 0)
- optional `usedAt`
- `createdAt`
- User relation with cascade delete
- Index on `[userId, expiresAt]`

## Catalogue models

### Category

Known fields:
- `id`, `name`, `slug` (unique)
- optional `description`, `imageUrl`
- `isActive` (default true)
- optional `parentId`
- `sortOrder` (default 0)
- `createdAt`, `updatedAt`

Self-relation supports parent and child categories. Products relate to categories. Index: `[parentId, isActive]`.

### Artisan

Known fields:
- `id`, `name`, `slug` (unique)
- optional `bio`, `location`, `imageUrl`
- `isVerified` (default false)
- `isActive` (default true)
- `createdAt`, `updatedAt`

Artisans have a one-to-many relationship with products.

### Product

Known fields:
- `id`
- `categoryId`
- optional `artisanId`
- `name`, `slug` (unique), `description`
- optional `material`
- `origin` (default `"Nepal"`)
- optional `careInstructions`
- `status` (`ProductStatus`, default `DRAFT`)
- `isFeatured` (default false)
- `createdAt`, `updatedAt`

Relations include category, optional artisan, variants, images and reviews.

Known indexes:
- `[categoryId, status]`
- `[status, isFeatured]`
- `[name]`
- `[createdAt]`

### ProductVariant

Known fields:
- `id`, `productId`
- `sku` (unique)
- `name`
- optional `size`, `color`
- `price`
- optional `compareAtPrice`
- `currency` (default `"NPR"`)
- `isActive` (default true)
- `createdAt`, `updatedAt`

Relations include product, inventory, cart items, wishlist items, order items, stock reservations and inventory movements.

Known index: `[productId, isActive]`.

### ProductImage

Known fields:
- `id`, `productId`
- `url`
- `publicId` (Cloudinary public ID)
- optional `altText`
- `sortOrder` (default 0)
- `isPrimary` (default false)

Relation to Product uses cascade delete. Known index: `[productId, sortOrder]`.

## Inventory model snapshot

### Inventory

Known fields:
- `id`
- `variantId` (unique)
- `quantity` (default 0)
- `reserved` (default 0)
- `updatedAt`

Each product variant has an optional one-to-one inventory relation. Variant creation currently creates an inventory record with `quantity: 0` and `reserved: 0`.

Inventory availability is a business invariant and must be handled transactionally. Stock reservation lifecycle is implemented; inspect the live models before changing inventory behavior.

## Other domain areas

The broader schema includes inventory movements, cart, wishlist, orders, order history, stock reservations, payments, webhook events, reviews, notifications, push subscriptions and audit logs. Confirm exact fields, constraints, relations and indexes in Prisma before implementation.

## Data rules

- Use UUID identifiers as defined by the schema.
- Store monetary amounts as integers in minor currency units (NPR paisa for NPR).
- Store timestamps in database-supported timestamp types; use UTC internally.
- Add indexes based on actual query patterns, not speculatively.
- Use foreign keys and explicit delete behavior.
- Use transactions for multi-record business operations.
- Keep order-item price/product snapshots so historical orders remain meaningful if catalog data changes.
- Treat inventory availability as a concurrency-sensitive invariant.
- Avoid destructive migrations and never delete local Docker volumes as a routine troubleshooting step.

## Migration workflow

From repository root, use the existing workspace scripts after checking their current definitions. Typical commands:

```bash
npm run db:generate -w backend
npm run db:migrate -w backend -- --name descriptive_change
npm run db:deploy -w backend
```

Run migrations only after reviewing schema changes. `migrate dev` is for development; deployment environments should use `migrate deploy`.

## Change log

Update this document when models, relations, constraints, indexes or important data invariants change.

## Reviews, notifications and browser push

### Review

The existing `Review` model contains:
- `id`, `userId`, `productId`
- `rating` (application validation: integer 1–5)
- optional `comment`
- `isVerified` (default `false`)
- `createdAt`, `updatedAt`
- Relations to `User` and `Product`, both cascading on parent deletion
- Unique constraint: `[userId, productId]`
- Index: `[productId, createdAt]`

Review eligibility is enforced by the review service: the customer must have a delivered order containing the product. Reviews are public immediately; no moderation workflow is implemented. Recommendation functionality reuses the existing order/product/review relations and adds no schema migration.

### Notification

The existing model contains `id`, `userId`, `type`, `title`, `message`, optional JSON `data`, optional `readAt` and `createdAt`. It belongs to `User` with cascade delete and has an index on `[userId, readAt, createdAt]`.

### PushSubscription

The existing model contains `id`, `userId`, unique `endpoint`, `p256dh`, `auth`, `createdAt` and `updatedAt`. It belongs to `User` with cascade delete and has an index on `[userId]`.

Phase 11 should inspect the live schema and existing integration code before deciding whether any migration is necessary.

## Orders, reservations and payments

### Order

The `Order` model stores:
- `id`, unique `orderNumber`, `userId` and `status` (default `PENDING`).
- `subtotal`, `shippingFee` (default `0`), `total` and `currency` (default `NPR`).
- Shipping snapshot fields: `shippingName`, `shippingPhone`, `shippingAddress`, `shippingCity`, `shippingCountry` and optional `shippingPostalCode`.
- Optional `customerNote` and `trackingNumber`.
- Optional lifecycle timestamps: `paidAt`, `shippedAt`, `deliveredAt` and `cancelledAt`.
- `createdAt` and `updatedAt`.

Relations include the customer, order items, payments, status history, stock reservations and inventory movements. Indexes support customer history, status-based administration and chronological listing.

### OrderItem

Stores `orderId`, optional `variantId`, `productName`, `variantName`, `sku`, `quantity`, `unitPrice`, `total` and `currency` (default `NPR`). Product and variant values are snapshots from purchase time. The optional variant relation uses `SetNull`; order items are deleted with their order.

### OrderStatusHistory

Stores `orderId`, `status`, optional `note` and `createdAt`. It is indexed by `[orderId, createdAt]`.

### StockReservation

Stores `orderId`, `variantId`, `quantity`, `status` (default `ACTIVE`), `expiresAt` and `createdAt`.
- Unique constraint: `[orderId, variantId]`.
- Expiry index: `[status, expiresAt]`.
- Checkout creates reservations transactionally.
- Order confirmation consumes reserved stock.
- Pending-order cancellation releases active reservations.

### Payment

Stores `orderId`, `provider`, `status` (default `PENDING`), `amount`, `refundedAmount` (default `0`), `currency` (default `NPR`), optional unique `providerPaymentId`, optional `failureReason`, optional `paidAt`, and timestamps. Checkout creates a COD or Stripe payment with `PENDING` status. The `refundedAmount` field tracks the cumulative successful refund amount.

### PaymentWebhookEvent

Stores a unique `providerEventId`, `eventType`, optional `processedAt` and `createdAt`, with an index on `processedAt`. The model stores unique Stripe event IDs, event type, optional processing timestamp and creation timestamp. Phase 9 webhook handling persists events for duplicate-event protection.

### InventoryMovement

Stores `variantId`, optional `orderId`, movement `type`, `quantity`, optional `note` and `createdAt`. Order-linked inventory movements preserve the association with the order; deleting an order sets the movement's `orderId` to null.

### Checkout data rules

- Checkout uses server-side variant prices.
- Delivery details and product details are snapshotted onto the order.
- Order, order items, COD payment, initial status history and stock reservations are created within the checkout transaction.
- Shipping is free: `shippingFee = 0`; order total equals subtotal.
- Coupons, discounts and promotional pricing are excluded.

### Coupon and discount removal

Migration `20261128093053_remove_coupons_and_discounts` removed the `DiscountType` enum, `Coupon` and `CouponUsage` models, the user coupon-usage relation, and the order coupon and discount fields. The migration was applied successfully. The initial migration was not modified. Before removal, database counts were zero for coupons, coupon usages, orders with coupons and orders with discounts.


### PaymentRefund (Phase 9 — partially implemented)

The refund schema was added during Phase 9:
- `id`, `paymentId`, `amount`, `currency`
- `status` (`RefundStatus`, default `PENDING`)
- optional unique `providerRefundId`
- optional `reason` and `failureReason`
- `createdAt`, `updatedAt`
- Relation to `Payment`; index on `[paymentId, status]`

`RefundStatus` currently includes `PENDING`, `SUCCEEDED` and `FAILED`.

The payment model has a `refundedAmount` integer field defaulting to zero and a relation to refund records. The refund service has been implemented, but the admin refund API and refund webhook reconciliation are deferred. Verify the live Prisma schema and migration history before making further changes.

### Phase 9 data consistency notes

- Stripe Checkout Session IDs are stored as the payment's provider payment identifier.
- Stripe webhook events are recorded by provider event ID to support duplicate-event protection.
- Refund amounts are stored in integer minor currency units; Stripe API amounts are converted to the provider's smallest unit at the integration boundary.
- A refund request may remain pending when the provider outcome is uncertain; reconciliation is unfinished and this is one reason Phase 9 is paused.


### AuditLog

The existing `AuditLog` model is reused by Phase 12; no schema migration was required. Fields:
- `id` (UUID primary key)
- optional `userId`
- `action` and `entity`
- optional `entityId`
- optional JSON `metadata`
- optional `ipAddress`
- `createdAt`
- Optional relation to `User` with `onDelete: SetNull`
- Indexes: `[userId, createdAt]` and `[entity, entityId]`

Audit records are written in the same Prisma transaction as the associated business mutation. The user relation is optional because a user may later be deleted while the audit record remains.

### Phase 11 implementation notes

- The existing `Notification` and `PushSubscription` models were reused; no Phase 11 migration was required for notification APIs, order event persistence, push delivery or queued order emails.
- `Notification` stores durable order notifications for order placement, customer cancellation and ADMIN/STAFF order-status updates.
- `PushSubscription` stores the browser endpoint and encryption keys. Expired subscriptions are removed when the push provider returns HTTP 404/410.
- Push delivery jobs store a subscription ID and payload in Redis; subscription endpoint/key material is read from PostgreSQL by the worker rather than copied into queue job data.
- Queued order emails reuse the existing SMTP/Nodemailer integration and BullMQ infrastructure. No email-specific schema fields were needed.

### Phase 12 implementation notes

- Dashboard, sales analytics, inventory insights and audit-log APIs reuse existing domain data and the existing `AuditLog` model.
- No Prisma schema migration was required for Phase 12.
- Audit writes occur in the same database transaction as the mutation, preserving atomicity between the business change and its audit record.


## Redis cache notes (Phase 13)

Redis is not a durable source of business data. The current application cache stores JSON representations of public category reads only:
- Public category list, including parent and product-count fields.
- Public category detail by slug, including parent, active children and product count.

Entries have a 300-second TTL and use a versioned `categories` namespace. Category create/update/delete and product create/update/archive mutations increment the namespace version after their database transaction commits. Cache failures fall back to PostgreSQL; failed invalidation is logged and stale values can persist only until their TTL expires. No Prisma model or migration is involved.

Product list/detail responses are not cached because they include live inventory quantity/reserved information. No additional endpoint caching is currently planned.
