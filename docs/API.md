# HimaCraft — API Contract

## Conventions

- Base path: `/api/v1`
- JSON request/response bodies unless an endpoint explicitly handles multipart uploads.
- Validate request bodies and params with Zod.
- Use standard HTTP status codes.
- Never expose password hashes, refresh-token hashes, OTP hashes or secrets.
- Protected browser requests use HTTP-only cookies.
- Authentication middleware supports Bearer-token fallback for API clients.
- Mutating cookie-authenticated requests use trusted-origin protection.
- ADMIN/STAFF endpoints require authentication and role authorization.

## Response envelope

Successful responses follow the backend convention:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

Errors are handled through centralized error middleware. Refer to each controller for the exact response payload.

## Authentication

| Method | Path | Purpose | Access |
|---|---|---|---|
| POST | `/auth/register` | Register customer | Public |
| POST | `/auth/login` | Login and create session | Public |
| POST | `/auth/refresh` | Rotate refresh session | Refresh cookie |
| POST | `/auth/logout` | Revoke current session | Session |
| POST | `/auth/logout-all` | Revoke all sessions | Authenticated |
| GET | `/auth/me` | Get authenticated user | Authenticated |
| POST | `/auth/forgot-password` | Request password-reset OTP | Public |
| POST | `/auth/verify-reset-otp` | Verify reset OTP | Public |
| POST | `/auth/reset-password` | Complete password reset | Public |
| POST | `/auth/change-password` | Change current password | Authenticated |

### Authentication behavior

- Access cookie: `hc_access`.
- Refresh cookie: `hc_refresh`.
- Both cookies are HTTP-only.
- Browser clients should send requests with credentials enabled.
- Login and registration do not return a Bearer access token in the response body.
- Bearer-token authentication is supported as middleware fallback for API clients.
- Public registration creates a `CUSTOMER` account.
- ADMIN and STAFF assignment is currently performed manually through trusted database administration/Prisma Studio.

## Customer profile and addresses

All endpoints require authentication.

| Method | Path | Purpose |
|---|---|---|
| GET | `/customers/me` | Get current customer profile |
| PATCH | `/customers/me` | Update current customer profile |
| GET | `/customers/addresses` | List customer addresses |
| POST | `/customers/addresses` | Create address |
| PATCH | `/customers/addresses/:addressId` | Update owned address |
| DELETE | `/customers/addresses/:addressId` | Delete owned address |

Address operations enforce resource ownership. Default-address behavior is handled by the customer module.

## Categories

### Public endpoints

| Method | Path | Purpose | Access |
|---|---|---|---|
| GET | `/categories` | List active categories | Public |
| GET | `/categories/:slug` | Get active category by slug | Public |

### Administration endpoints

| Method | Path | Purpose | Access |
|---|---|---|---|
| GET | `/categories/admin` | List all categories, including inactive categories | ADMIN, STAFF |
| POST | `/categories` | Create category | ADMIN, STAFF |
| PATCH | `/categories/:categoryId` | Update category | ADMIN, STAFF |
| DELETE | `/categories/:categoryId` | Delete category | ADMIN, STAFF |

Behavior:
- Slugs are unique and generated from names when omitted.
- Categories support parent-child relationships.
- Parent validation prevents self-parenting and circular hierarchies.
- Deletion is blocked if the category has products or child categories.
- Public listing and lookup expose active categories only.
- Public category responses include parent information and product counts. Slug lookup also includes active children.

## Artisans

All listed artisan endpoints require ADMIN or STAFF authorization.

| Method | Path | Purpose |
|---|---|---|
| GET | `/artisans` | List artisans |
| POST | `/artisans` | Create artisan |
| GET | `/artisans/:artisanId` | Get artisan by ID |
| PATCH | `/artisans/:artisanId` | Update artisan |
| DELETE | `/artisans/:artisanId` | Deactivate artisan |

Behavior:
- Slugs are generated from names when omitted and must be unique.
- Artisan listing is ordered by name.
- Listing and detail responses include product counts.
- DELETE is a soft deactivation (`isActive: false`), not a hard delete.

## Products and variants

### Public catalogue endpoints

| Method | Path | Purpose | Access |
|---|---|---|---|
| GET | `/products` | List, search, filter, sort and paginate active products | Public |
| GET | `/products/slug/:slug` | Get public product details by slug | Public |

Supported catalogue query parameters:

| Parameter | Purpose | Validation/default |
|---|---|---|
| `page` | Page number | Integer, minimum 1, default 1 |
| `limit` | Results per page | Integer, 1–50, default 12 |
| `search` | Product-name search | Trimmed string, max 120 |
| `categoryId` | Category filter | UUID |
| `artisanId` | Artisan filter | UUID |
| `material` | Material filter | Trimmed string, max 120 |
| `minPrice` | Minimum active-variant price | Integer, minimum 0 |
| `maxPrice` | Maximum active-variant price | Integer, minimum 0 |
| `sortBy` | Sort order | `newest`, `price_asc`, `price_desc`, `name_asc`, `name_desc`; default `newest` |

`minPrice` cannot exceed `maxPrice`.

Catalogue behavior:
- Only products with status `ACTIVE` are returned.
- Price filters operate against active variants.
- Product listing includes category, artisan, primary image, active variants and inventory information.
- Product detail lookup by slug includes category, artisan, images and active variants.
- Price sorting is performed in parameterized PostgreSQL SQL before pagination. The implementation preserves the catalogue filters, deterministic ordering and pagination.

### Product administration endpoints

All endpoints below require ADMIN or STAFF authorization.

| Method | Path | Purpose |
|---|---|---|
| GET | `/products/admin` | List all products for administration (paginated, searchable and filterable) |
| POST | `/products` | Create product |
| GET | `/products/:productId` | Get product by ID |
| PATCH | `/products/:productId` | Update product |
| DELETE | `/products/:productId` | Archive product |

Admin listing query parameters:

| Parameter | Purpose | Validation/default |
|---|---|---|
| `page` | Page number | Integer, minimum 1, default 1 |
| `limit` | Results per page | Integer, 1–50, default 12 |
| `search` | Product-name search | Trimmed string, max 120 |
| `status` | Filter product status | `DRAFT`, `ACTIVE` or `ARCHIVED`; omitted returns all statuses |
| `sortBy` | Sort order | `newest`, `name_asc` or `name_desc`; default `newest` |

The admin list returns product category and artisan summaries, primary image (when present), variant/image counts and pagination metadata. It is separate from the public catalogue because public catalogue queries return only `ACTIVE` products.

Behavior:
- Product slugs are generated from names when omitted and must be unique.
- Category references are validated.
- Optional artisan references are validated when supplied.
- DELETE archives the product by setting status to `ARCHIVED` and `isFeatured` to false. It does not hard-delete the product.

### Product variant administration

All endpoints require ADMIN or STAFF authorization.

| Method | Path | Purpose |
|---|---|---|
| GET | `/products/:productId/variants` | List product variants |
| POST | `/products/:productId/variants` | Create variant |
| GET | `/products/:productId/variants/:variantId` | Get variant |
| PATCH | `/products/:productId/variants/:variantId` | Update variant |
| DELETE | `/products/:productId/variants/:variantId` | Deactivate variant |

Behavior:
- SKU values are unique.
- Variant operations verify that the variant belongs to the supplied product.
- Creating a variant creates its inventory record with `quantity: 0` and `reserved: 0`.
- DELETE sets `isActive` to false; it does not delete the variant.

## Product images

All endpoints require ADMIN or STAFF authorization.

| Method | Path | Purpose |
|---|---|---|
| GET | `/products/:productId/images` | List product images |
| POST | `/products/:productId/images` | Upload product image |
| PATCH | `/products/:productId/images/:imageId` | Update image metadata |
| PATCH | `/products/:productId/images/:imageId/primary` | Set primary image |
| DELETE | `/products/:productId/images/:imageId` | Delete image |

Upload contract:
- Content type: `multipart/form-data`.
- File field: `image`.
- Optional text fields: `altText`, `sortOrder`, `isPrimary`.
- `isPrimary` is submitted as the string `true` or `false`.
- Do not manually set the multipart Content-Type in Postman; allow Postman to add the boundary.
- Maximum file size is 5 MB.
- Accepted MIME types: JPEG, PNG and WebP.
- Files are uploaded to Cloudinary under `himacraft/products`.

Image behavior:
- The first image becomes primary by default unless the request specifies otherwise.
- Setting an image as primary demotes other images for that product.
- Deleting the primary image promotes the next image ordered by `sortOrder`, then ID, if one exists.
- If a database write fails after upload, the service attempts to delete the uploaded Cloudinary asset.
- When deleting an image, the database record is deleted first; failed Cloudinary cleanup can leave an orphaned asset.

## Reviews and product recommendations (Phase 10)

All paths below are relative to `/api/v1`.

### Reviews

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/products/:productId/reviews` | Public | List product reviews |
| POST | `/products/:productId/reviews` | CUSTOMER | Create a review for a purchased product |
| PATCH | `/reviews/:reviewId` | Review owner | Update own review |
| DELETE | `/reviews/:reviewId` | Review owner | Delete own review |

Review creation requires a delivered purchase of the product. Ratings are integers from 1 to 5. One review per customer/product is enforced by the existing unique constraint. Reviews are immediately public; there is no moderation workflow.

### Recommendations

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/products/recommendations/popular?limit=8` | Public | Popular products ranked by delivered-order quantities |
| GET | `/products/:productId/related?limit=8` | Public | Related products, preferring matching material in the same category |
| GET | `/products/recommendations/for-you?limit=8` | CUSTOMER | Personalized products based on delivered purchase categories |

`limit` is an integer from 1 to 20, default 8. Personalized results exclude previously purchased products and fall back to popular products when the customer has no delivered purchase history.

## Notifications and browser push (Phase 11)

All paths below are relative to `/api/v1`. All notification and push-subscription routes require authentication. Mutating routes use trusted-origin protection. Notification and subscription records are scoped to the authenticated user.

### In-app notifications

| Method | Path | Purpose |
|---|---|---|
| GET | `/notifications` | List the authenticated user's notifications |
| PATCH | `/notifications/:notificationId/read` | Mark one notification as read |
| PATCH | `/notifications/read-all` | Mark all of the user's notifications as read |
| DELETE | `/notifications/:notificationId` | Delete one of the user's notifications |

`GET /notifications` supports pagination and the `unreadOnly` filter.

### Browser push subscriptions

| Method | Path | Purpose |
|---|---|---|
| GET | `/notifications/push/public-key` | Return the VAPID public key for browser subscription setup |
| POST | `/notifications/push/subscriptions` | Save or update the authenticated user's push subscription |
| DELETE | `/notifications/push/subscriptions` | Remove a subscription belonging to the authenticated user |

Subscription creation body:

```json
{
  "endpoint": "https://push-service.example/subscription-endpoint",
  "keys": {
    "p256dh": "browser-public-key",
    "auth": "browser-auth-secret"
  }
}
```

Unsubscribe body:

```json
{
  "endpoint": "https://push-service.example/subscription-endpoint"
}
```

The browser service worker and real-browser push delivery flow are deferred. Do not treat successful subscription API or queue verification as proof of end-to-end browser delivery.

### Order notification events

- Order placed: creates an in-app notification and queues push delivery with status `PENDING`.
- Customer cancels a pending order: creates an in-app notification and queues push delivery with status `CANCELLED`.
- ADMIN/STAFF changes order status: creates an in-app notification and queues push delivery with the new status.
- Queued order emails use the existing SMTP service and BullMQ infrastructure for order placement, ADMIN/STAFF order-status updates, customer cancellation and ADMIN/STAFF cancellation.
- Email delivery is asynchronous; queue/worker and delivery scenarios were manually verified by the user.
- Payment success/failure and refund notifications/emails are excluded from the current scope.
- Push enqueue errors are logged and do not fail the order operation. A transactional outbox is not implemented yet.

## Admin operations and analytics (Phase 12)

All endpoints below require an authenticated `ADMIN` user. STAFF access is not granted to these admin analytics/audit endpoints.

| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/dashboard?period=30d` | Dashboard summary |
| GET | `/admin/analytics/sales?period=30d` | Daily sales and revenue analytics |
| GET | `/admin/inventory/insights` | Inventory health summary and exception lists |
| GET | `/admin/audit-logs` | Paginated and filterable audit history |

### Dashboard and sales analytics

- `period` accepts `7d`, `30d` or `90d`; default is `30d`.
- Dashboard returns customer totals, product counts by status, order counts, revenue grouped by currency, inventory summary and the latest five orders.
- Sales analytics returns daily UTC order/revenue series grouped by currency, including gross, refunded and net values. Dates with no activity are represented with zero values.

### Inventory insights

- Returns tracked variant count, physical stock, reserved stock, available stock, out-of-stock variants and variants missing inventory records.
- Includes capped lists of active variants belonging to active products that have no available stock or no inventory record.
- No configurable low-stock threshold is currently exposed.

### Audit logs

`GET /admin/audit-logs` supports:
- `page`: positive integer, default `1`.
- `limit`: integer `1`–`100`, default `20`.
- `action`, `entity`: optional non-empty strings, maximum 100 characters.
- `userId`: optional UUID.
- `from`, `to`: optional ISO datetimes with timezone offset; `from` must not be later than `to`.

The response includes audit entries, optional basic actor details (`id`, `firstName`, `lastName`, `email`, `role`) and pagination metadata (`page`, `limit`, `total`, `totalPages`, `hasNextPage`, `hasPreviousPage`). Audit history is read-only through this API.

Audit records are written transactionally alongside the corresponding order status, inventory, product, category or artisan mutation. Current audited actions include `ORDER_STATUS_UPDATED`, `INVENTORY_ADJUSTED`, `PRODUCT_CREATED`, `PRODUCT_UPDATED`, `PRODUCT_ARCHIVED`, `CATEGORY_CREATED`, `CATEGORY_UPDATED`, `CATEGORY_DELETED`, `ARTISAN_CREATED`, `ARTISAN_UPDATED` and `ARTISAN_DEACTIVATED`.

## Authorization notation

- `Public`: no authenticated user required.
- `Authenticated`: valid active user session required.
- `ADMIN, STAFF`: authenticated user must have one of these roles.
- Resource ownership checks apply where relevant.

## Documentation rule

Keep this file synchronized with actual route definitions and validation schemas. Inspect controllers and validation schemas before documenting new request or response fields. Do not infer undocumented payload details.


## Inventory Management, Cart and Wishlist

All endpoints use the `/api/v1` prefix. Protected endpoints require authentication.
Mutation endpoints additionally require trusted-origin validation.

### Inventory Management

Access: `ADMIN`, `STAFF`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/inventory` | List inventory records with pagination |
| GET | `/inventory/:variantId` | Retrieve inventory for a product variant |
| POST | `/inventory/:variantId/adjustments` | Adjust physical inventory and record a movement |

**List query parameters**

| Parameter | Validation | Default |
|---|---|---|
| `page` | Integer, minimum 1 | `1` |
| `limit` | Integer, 1–50 | `12` |

**Inventory adjustment request body**

```json
{
  "type": "RESTOCK",
  "quantity": 10,
  "note": "Received new stock"
}
```

Validation:
- `type`: `RESTOCK`, `RETURN` or `ADJUSTMENT`.
- `quantity`: non-zero integer within the supported PostgreSQL integer range.
- `RESTOCK` and `RETURN` require a positive quantity.
- `note`: optional trimmed string, 1–500 characters.
- Unknown body properties are rejected.

Inventory responses include `availableStock`, calculated as `quantity - reserved`.

Adjustments update inventory and create an inventory movement within a database transaction. The service prevents physical stock from falling below reserved stock or becoming negative.

### Cart

Access: `CUSTOMER`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cart` | Retrieve the authenticated customer's cart |
| POST | `/cart/items` | Add a variant to the cart |
| PATCH | `/cart/items/:itemId` | Update a cart item's quantity |
| DELETE | `/cart/items/:itemId` | Remove a cart item |
| DELETE | `/cart` | Clear the cart |

**Add cart item request body**

```json
{
  "variantId": "00000000-0000-4000-8000-000000000001",
  "quantity": 2
}
```

- `variantId`: required UUID.
- `quantity`: integer from 1 to 99; defaults to `1`.

**Update cart item request body**

```json
{
  "quantity": 3
}
```

- `quantity`: required integer from 1 to 99.
- `itemId`: UUID route parameter.

Cart operations validate the selected product variant and available stock. Prices are obtained from the server, not accepted from the client. Checkout must revalidate stock and prices because cart contents are not a stock guarantee.

### Wishlist

Access: `CUSTOMER`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/wishlist` | Retrieve the authenticated customer's wishlist |
| POST | `/wishlist/items` | Add a product variant |
| DELETE | `/wishlist/items/:variantId` | Remove a product variant |

**Add wishlist item request body**

```json
{
  "variantId": "00000000-0000-4000-8000-000000000001"
}
```

- `variantId`: required UUID.
- Wishlist entries are associated with product variants.
- Duplicate entries are prevented by the database uniqueness constraint.

### Inventory reservation background processing

Inventory reservation expiry is handled internally; there is no public reservation endpoint documented here.

- The `inventory` BullMQ queue schedules the `expire-stripe-reservations` job.
- The inventory worker processes that job using `expireStripeReservations()`.
- Worker concurrency is configured as `1`.
- Queue and worker lifecycle are managed by the backend server.

### Verification status

- Inventory: implementation and worker startup confirmed; endpoint verification was skipped at the user's request.
- Cart: backend TypeScript typecheck passed; endpoint verification not confirmed.
- Wishlist: backend TypeScript typecheck passed; endpoint verification not confirmed.

These verification notes describe the checks performed; they do not imply that untested endpoints have been manually verified.

## Orders and checkout

All routes below use the `/api/v1` prefix.

### Customer checkout

Access: authenticated `CUSTOMER`. Checkout is a trusted-origin-protected mutation.

`POST /orders/checkout`

Example request body:

```json
{
  "addressId": "00000000-0000-4000-8000-000000000001",
  "customerNote": "Please handle with care."
}
```

- `addressId` identifies an address owned by the authenticated customer.
- `customerNote` is optional.
- Product prices and totals are calculated by the server.
- The order stores delivery-address and product/variant snapshots.
- Checkout creates a COD payment with `PENDING` status.
- Inventory is reserved transactionally.
- Shipping is free: `shippingFee` is zero and `total` equals `subtotal`.

### Customer order endpoints

Access: authenticated `CUSTOMER`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders?page=1&limit=10` | List the customer's orders |
| GET | `/orders/:orderId` | Retrieve one of the customer's orders |
| POST | `/orders/:orderId/cancel` | Cancel a pending order |

Cancellation is allowed only while the order is `PENDING`. Active stock reservations are released as part of the cancellation transaction. The cancellation route requires trusted-origin validation.

### Admin and staff order endpoints

Access: authenticated `ADMIN` or `STAFF`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/orders?page=1&limit=10&status=PENDING&search=HC-...` | List, filter and search orders |
| GET | `/admin/orders/:orderId` | Retrieve order details |
| PATCH | `/admin/orders/:orderId/status` | Update order status |

The status-update route requires trusted-origin validation.

Example request bodies:

```json
{ "status": "CONFIRMED" }
```

```json
{ "status": "PROCESSING" }
```

```json
{
  "status": "SHIPPED",
  "trackingNumber": "TRACK-123456"
}
```

```json
{ "status": "DELIVERED" }
```

```json
{ "status": "CANCELLED" }
```

Allowed transitions:

| Current status | Allowed next status |
|---|---|
| PENDING | CONFIRMED, CANCELLED |
| CONFIRMED | PROCESSING |
| PROCESSING | SHIPPED |
| SHIPPED | DELIVERED |

A tracking number is required when transitioning to `SHIPPED`. Confirming an order consumes its reserved inventory and records an inventory movement. Cancelling a pending order releases its active reservations. Status changes are recorded in order history.

### Payment scope

COD is the current checkout payment method and its initial payment status is `PENDING`. Stripe payment processing and webhook handling are Phase 9. Coupons, discounts and promotional pricing are not supported.


## Redis cache behavior (Phase 13)

The public category endpoints retain the same response envelope and API contract:
- `GET /api/v1/categories`
- `GET /api/v1/categories/:slug`

Their service results are cached in Redis for 300 seconds. Cache failures fall back to PostgreSQL and do not intentionally fail these public reads. Successful category create/update/delete and product create/update/archive operations invalidate the category cache namespace after commit because category responses include product counts. This is an internal implementation detail; clients do not send cache headers or cache keys.

Product list and detail endpoints are intentionally not cached because their responses include live stock availability.
