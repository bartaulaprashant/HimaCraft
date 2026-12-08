# HimaCraft

**A full-stack e-commerce platform showcasing Nepali Pashmina products and traditional handicrafts.**

HimaCraft is a niche e-commerce project focused on connecting traditional Nepali craftsmanship with customers through a modern online shopping experience.

**Live application:** https://himacraft.netlify.app

## Features

### Customer experience
- Customer registration and authentication.
- Product browsing and catalog navigation.
- Product categories, variants and image galleries.
- Artisan profiles.
- Shopping cart and wishlist.
- Customer profile and address management.
- Order history and order management.
- Password change and password reset.
- In-app notifications and browser push notification support.

### Administration
- Role-based access control.
- Product, category and artisan management.
- Product image management through Cloudinary.
- Inventory management and stock reservations.
- Order management and status transitions.
- Dashboard overview and sales analytics.
- Inventory insights.

### Backend capabilities
- RESTful API architecture.
- JWT authentication with HTTP-only cookies.
- PostgreSQL database with Prisma ORM.
- Redis-backed queues and background processing.
- Queued notification and email processing.
- Stripe test-mode backend integration.

> Note: A customer-facing checkout interface and complete payment workflow are not yet available in the deployed application.

## Screenshots

| Authentication pages | |
|---|---|
| ![ss1](/screenshots/auth1.png) | ![ss2](/screenshots/auth2.png) |

| Customer pages | |
|---|---|
| ![ss3](/screenshots/customer1.png) | ![ss4](/screenshots/customer2.png) |
| ![ss5](/screenshots/customer3.png) | ![ss6](/screenshots/customer4.png) |
| ![ss7](/screenshots/customer5.png)  |

| Admin pages | |
|---|---|
| ![ss8](/screenshots/admin1.png) | ![ss9](/screenshots/admin2.png) |
| ![ss10](/screenshots/admin3.png) | ![ss11](/screenshots/admin4.png) |
| ![ss12](/screenshots/admin5.png)  |


## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling and animation | Tailwind CSS, Framer Motion, GSAP |
| Data fetching | TanStack Query, Axios |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Caching and queues | Redis, BullMQ |
| Authentication | JWT, HTTP-only cookies |
| Image storage | Cloudinary |
| Payments | Stripe (test-mode backend integration) |
| Deployment | Netlify, Render, Neon, Upstash |
| CI | GitHub Actions |

## Architecture

HimaCraft uses a monorepo structure:

```text
HimaCraft/
├── apps/
│   ├── backend/       # Express API and Prisma
│   └── frontend/      # React application
├── packages/
│   └── shared/        # Shared project resources
├── .github/
│   └── workflows/     # GitHub Actions workflows
├── docker-compose.yml
├── netlify.toml
├── render.yaml
├── package.json
└── package-lock.json