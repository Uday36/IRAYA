# IRAYA — Complete Project Status & Development Handover Audit

**Audit Date:** 2026-11-29  
**Project Root:** `c:\Users\HP5CD\Desktop\IRAYA`  
**Audit Type:** Read-only code, architecture, database, security, and build inspection (no source files modified).

---

## 1. Executive Summary

IRAYA is currently at the **end of Phase 1 (Project Foundation)**. Both the **backend** (Node.js + Express + TypeScript + Mongoose) and **frontend** (React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Redux Toolkit) are cleanly scaffolded, compile with zero TypeScript errors, pass production builds, and pass linting.

However, **no end-to-end e-commerce business features are implemented yet**:
- **Backend:** Core Express app, security middleware (`helmet`, `cors`, `express-rate-limit`, `protect`, `adminOnly`, `errorHandler`), `/health` endpoint, and 9 Mongoose models exist, while `controllers/`, `services/`, and `validators/` are empty and all 14 route files contain `// TODO:` stubs only.
- **Frontend:** Design system (`globals.css`), Redux store (4 slices), Axios client, base UI components (`Button`, `Input`, `Badge`, `Modal`, `LoadingSpinner`), `Header`, `Footer`, `MainLayout`, `HomePage` (Phase 1 hero shell), and `NotFoundPage` exist. All 27+ remaining customer pages and all Admin pages are missing.
- **External Integrations:** No `.env` files exist yet; MongoDB, Cloudinary, Razorpay, and SMTP email are not configured or wired.

---

## 2. Actual Project Structure

### Root (`c:\Users\HP5CD\Desktop\IRAYA`)
- `.gitignore` — Ignores `node_modules/`, `dist/`, `build/`, `.env*`, logs, IDE files, and Playwright artifacts.
- `README.md` — Basic dev & build instructions.
- `docs/` — Contains `PHASE_1_AUDIT_REPORT.md`, `IRAYA_COMPLETE_TEST_REPORT.md`, and this handover document (`IRAYA_CURRENT_PROJECT_STATUS.md`).
- `backend/` — Independent Node/Express/TypeScript API project.
- `frontend/` — Independent React/Vite/TypeScript SPA project.

### Frontend (`frontend/`)
- **Config & Entry:** `package.json`, `vite.config.ts` (Tailwind v4 plugin, `@` alias, `/api` proxy to `:5000`, port `5173`), `tsconfig.json`, `tsconfig.app.json` (`strict` / `verbatimModuleSyntax` / `noUnusedLocals` / `noUnusedParameters` / `erasableSyntaxOnly`), `tsconfig.node.json`, `.oxlintrc.json`, `.env.example`, `index.html`, `public/favicon.svg`.
- **Source (`frontend/src/`):**
  - `main.tsx` — Mounts `StrictMode`, `HelmetProvider`, Redux `Provider`, `BrowserRouter`, `App`, `Toaster`, and `styles/globals.css`.
  - `App.tsx` — Lazy-loads `HomePage` (`/`) and `NotFoundPage` (`*`) inside `MainLayout`.
  - `styles/globals.css` — Tailwind v4 `@import "tailwindcss"`, `@theme` tokens, and CSS custom properties (`#F7F5F0`, `#EEEAE3`, `#FFFFFF`, `#252525`, `#77736D`, `#DEDAD2`, `#A88B70`, `#242321`, `Cormorant Garamond`, `Inter`).
  - `config/env.ts` — Reads `VITE_API_URL` and `VITE_RAZORPAY_KEY_ID`.
  - `constants/index.ts` — `ROUTES`, `SIZES`, `GENDER_OPTIONS`, `SORT_OPTIONS`, `FEATURED_PRODUCTS_LIMIT = 10`, `NAV_LINKS`.
  - `types/index.ts` — TypeScript interfaces for User, Address, Product, Variant, Category, Cart, Order, Filters, StoreSettings, API responses.
  - `utils/index.ts` — `formatPrice`, `calcDiscount`, `cn`, `truncate`, `slugify`, `getImageUrl`.
  - `services/api.ts` — Axios instance (`withCredentials: true`, `iraya_token` Bearer interceptor, 401 redirect to `/auth/login`).
  - `store/` — `index.ts` + `slices/{authSlice, cartSlice, wishlistSlice, uiSlice}.ts` + `hooks/{useAppDispatch, useAppSelector}.ts`.
  - `components/ui/` — `Button.tsx`, `Input.tsx`, `Badge.tsx`, `Modal.tsx`, `LoadingSpinner.tsx` (`LoadingSpinner` + `PageLoader`).
  - `components/layout/` — `Header.tsx`, `Footer.tsx`.
  - `layouts/MainLayout.tsx` — Wraps `Header`, `<Outlet />`, `Footer`.
  - `pages/home/HomePage.tsx`, `pages/NotFoundPage.tsx`.

### Backend (`backend/`)
- **Config & Entry:** `package.json`, `tsconfig.json`, `nodemon.json`, `.env.example`, `src/server.ts`, `src/app.ts`, `src/config/db.ts`.
- **Shared Core:** `src/constants/index.ts`, `src/types/index.ts`, `src/utils/{ApiError, ApiResponse, asyncHandler}.ts`.
- **Middleware:** `src/middleware/{auth, errorHandler, rateLimiter}.ts`.
- **Models (9):** `src/models/{User, Product, Category, Order, Cart, Wishlist, Coupon, InventoryLog, StoreSettings}.model.ts`.
- **Routes (14 TODO stubs):** `src/routes/{auth, product, category, cart, wishlist, order, payment}.routes.ts` and `src/routes/admin/{product, order, customer, inventory, coupon, settings, dashboard}.routes.ts`.
- **Empty Directories (ready for Phase B+):** `src/controllers/`, `src/services/`, `src/validators/`.

### Dependencies Installed
- **Frontend (`frontend/package.json`):** `react` (^19.3.1), `react-dom` (^19.3.1), `react-router-dom` (^7.18.7), `@reduxjs/toolkit` (^2.15.0), `react-redux` (^9.3.1), `axios` (^1.21.1), `react-hook-form` (^7.92.0), `@hookform/resolvers` (^7.0.9), `zod` (^4.6.7), `lucide-react` (^1.84.0), `motion` (^14.14.0), `react-helmet-async` (^3.2.0), `react-hot-toast` (^2.6.1); dev: `vite` (^8.4.0), `@vitejs/plugin-react` (^6.3.0), `tailwindcss`, `@tailwindcss/vite`, `typescript` (~7.0.2), `oxlint` (^1.94.0), `@types/*`.
- **Backend (`backend/package.json`):** `express` (^4.18.2), `mongoose` (^8.0.0), `jsonwebtoken` (^9.0.2), `bcryptjs` (^2.4.3), `zod` (^3.22.4), `multer` (^1.4.5-lts.1), `cloudinary` (^2.0.0), `razorpay` (^2.9.2), `nodemailer` (^6.9.7), `cors` (^2.8.5), `helmet` (^7.1.0), `express-rate-limit` (^7.1.5), `dotenv` (^16.3.1), `cookie-parser` (^1.4.6), `morgan` (^1.10.0), `express-async-errors` (^3.1.1), `uuid` (^9.0.1); dev: `typescript` (^5.3.2), `ts-node-dev` (^2.0.0), `@types/*`.

---

## 3. Frontend Audit

| Area | Current State | Details |
|---|---|---|
| React + TS + Vite + Tailwind v4 | **Implemented** | Configured and building cleanly (`vite.config.ts`, `tsconfig.app.json`, `globals.css`). |
| React Router | **Partially Implemented** | `BrowserRouter` configured; only `/` and `*` (`NotFoundPage`) are routed in `App.tsx`. |
| Redux Toolkit | **Implemented (Client State)** | `authSlice`, `cartSlice` (`localStorage`), `wishlistSlice` (`localStorage`), `uiSlice` exist; no async thunks/API sync yet. |
| Axios Setup | **Implemented (Base Client)** | `src/services/api.ts` exists; no domain service files (`productService`, `authService`, etc.) exist yet. |
| Header & Footer | **Implemented (Shell)** | `Header.tsx` has desktop nav, mobile drawer, wishlist/cart badges, optional announcement bar prop. `Footer.tsx` has links + newsletter UI (toast placeholder only). |
| Homepage Sections | **UI Placeholder (Hero only)** | `HomePage.tsx` has a minimal hero; Featured Products (max 10), Category Showcase, Editorial section, and Newsletter backend integration are **missing**. |
| Product Listing, Cards, Filters, Search | **Missing** | No `ProductCard`, `ShopPage`, `CategoryPage`, `SearchPage`, or filter/sort components exist. |
| Product Details Page | **Missing** | No gallery, variant/size/colour selector, size guide, or stock-aware Add to Cart / Buy Now. |
| Cart & Wishlist Pages/Drawers | **Missing** | Only Redux slices exist; `CartPage`, `CartDrawer`, and `WishlistPage` are missing. |
| Auth, Account, Orders, Checkout | **Missing** | No Login, Register, Forgot/Reset Password, Profile, Addresses, Order History/Details, or Checkout pages exist. |
| Informational Pages | **Missing** | About, Contact, FAQ, Privacy, Terms, Shipping, Returns pages are missing. |
| Admin Dashboard & Pages | **Missing** | No `AdminLayout` or admin modules exist. |
| Responsive Design | **Not Verified in Browser** | CSS & mobile drawer are written, but live viewport testing (`1440px` to `360px`) is **NOT VERIFIED** (Chrome DevTools remote debugging unavailable; Playwright not installed). |
| Loading / Empty / Error States | **Partially Implemented** | `PageLoader` / `LoadingSpinner` and `Input` error display exist; page-level API loading/empty/error states do not exist yet. |

---

## 4. Backend Audit

- **Server & App (`server.ts`, `app.ts`, `config/db.ts`):**
  - `server.ts` boots Express cleanly and handles graceful shutdown (`SIGTERM`, `SIGINT`, `unhandledRejection`).
  - `db.ts` connects to MongoDB via Mongoose; when `MONGODB_URI` is missing/placeholder, it logs a warning and runs in degraded mode so `/health` remains reachable.
  - `app.ts` wires `express-async-errors`, `helmet()`, `cors()`, `express.json({ limit: '10mb' })`, `cookieParser()`, `morgan('dev')`, `generalLimiter`, `authLimiter`, `/health`, 14 route mounts, 404 handler, and `errorHandler`.
- **Middleware (`src/middleware/`):**
  - `auth.ts`: `protect` verifies JWT from `Authorization: Bearer` or `req.cookies.accessToken`, loads user (`-password`), checks `isActive`, and attaches `req.user`. `adminOnly` enforces `req.user.role === 'admin'`.
  - `errorHandler.ts`: Handles `ApiError`, malformed JSON `SyntaxError` (400), Mongoose `ValidationError` (422), `CastError` (400), `TokenExpiredError` (401), `JsonWebTokenError` (401), and Mongo `11000` duplicate key (409).
  - `rateLimiter.ts`: `generalLimiter` (100 req / 15 min) and `authLimiter` (10 req / 15 min).
- **Controllers, Services, Validators:** **All empty** (`0` files in `src/controllers/`, `src/services/`, `src/validators/`).
- **Routes (14 files):** **All 14 route files contain `// TODO:` comments only** — zero business endpoints are implemented yet:
  - Public/Customer: `auth.routes.ts`, `product.routes.ts`, `category.routes.ts`, `cart.routes.ts`, `wishlist.routes.ts` (protected), `order.routes.ts` (protected), `payment.routes.ts`.
  - Admin (`protect` + `adminOnly` applied in `app.ts`): `admin/product.routes.ts`, `admin/order.routes.ts`, `admin/customer.routes.ts`, `admin/inventory.routes.ts`, `admin/coupon.routes.ts`, `admin/settings.routes.ts`, `admin/dashboard.routes.ts`.
- **Missing Backend Functionality:** Authentication flows, product/category CRUD, Cloudinary image upload (`multer` + `cloudinary`), cart & wishlist persistence, Razorpay order/signature/webhook verification, COD placement & collection reconciliation, atomic inventory reservation/deduction/restoration, order state transitions & shipping updates, coupon validation, transactional emails (`nodemailer`), and admin analytics.

---

## 5. Database Audit

All 9 Mongoose models exist in `backend/src/models/`:

1. **`User.model.ts`:** Name, email (unique, lowercase), password (`select: false`, bcrypt 12 rounds), phone, `role` (`customer`/`admin`), embedded `addresses[]`, `defaultAddress`, `isActive`, `passwordResetToken`, `passwordResetExpires`. Includes `comparePassword` and `createPasswordResetToken`.
2. **`Product.model.ts`:** Name, slug (unique, auto-generated), sku (unique, uppercase), description/shortDescription, gender (`men`/`women`/`unisex`), `category` (ref `Category`), subcategory, `price`, `originalPrice`, `images[]`, `mainImage`, `variants[]` (`size`, `color`, `colorHex`, `sku`, `stock`, `reserved`, `sold`, `lowStockThreshold`, `isAvailable`), `sizes[]`, `colors[]`, `isFeatured`, `isPublished`, `isActive`, `tags[]`, `material`, `careInstructions`, `seo`, `discountPercentage` virtual.
3. **`Category.model.ts`:** Name, slug (unique, auto-generated), gender, `parent` (self-ref `Category`), description, image, `isActive`, `sortOrder`.
4. **`Order.model.ts`:** `orderNumber` (`IRAYA-YYYYMMDD-XXXXX`), `user` (ref `User`, nullable), `guestInfo`, `items[]`, `shippingAddress`, `paymentMethod` (`razorpay`/`cod`), `paymentStatus` (`pending`/`paid`/`failed`/`refunded`/`cod_pending`), `fulfillmentStatus` (all 12 statuses), `razorpay` (`orderId`, `paymentId`, `signature`), `codCollected`, `subtotal`, `shippingCost`, `discount`, `total`, `coupon`, `shipping` (`provider`, `trackingNumber`, `trackingUrl`, `dispatchDate`, `deliveryDate`, `notes`), `cancellationReason`, `returnReason`, `notes`, `statusHistory[]`.
5. **`Cart.model.ts`:** `user` (ref `User`, nullable), `sessionId`, `items[]`, `expiresAt` (TTL index).
6. **`Wishlist.model.ts`:** `user` (ref `User`, unique), `products[]` (`product` ref `Product`, `addedAt`).
7. **`Coupon.model.ts`:** `code` (unique, uppercase), `type` (`percentage`/`fixed`), `value`, `minOrderAmount`, `maxDiscount`, `usageLimit`, `usedCount`, `userUsageLimit`, `expiresAt`, `isActive`, `isValid()` method.
8. **`InventoryLog.model.ts`:** `product` (ref `Product`), `variantSku`, `type` (`stock_in`/`stock_out`/`adjustment`/`reserved`/`released`/`cancelled`/`returned`), `quantity`, `reason`, `reference`, `performedBy` (ref `User`).
9. **`StoreSettings.model.ts`:** Singleton-intended schema with `announcementBar`, `socialLinks`, `currency`, `currencySymbol`, `shippingRates[]`, `freeShippingAbove`, `emailConfig`, `metaTitle`, `metaDescription`.

### Schema & Data Consistency Issues Identified
- **Duplicate Index Definitions:** `Product.model.ts` defines `unique: true` on `slug` AND `productSchema.index({ slug: 1 })`; `Order.model.ts` defines `unique: true` on `orderNumber` AND `orderSchema.index({ orderNumber: 1 })`.
- **`Order.model.ts` `orderNumber` Race Condition:** `pre('save')` uses `await Order.countDocuments()` to compute the sequence number. Concurrent orders or deleted orders can cause duplicate-key collisions; should use an atomic counter or timestamp/random suffix.
- **`Order.model.ts` Payment Deduplication:** `razorpay.paymentId` / `razorpay.orderId` lack unique sparse indexes to guard against duplicate webhook/verify processing at the DB level.
- **`Wishlist.model.ts` Duplicate Guard:** `wishlistSchema.index({ user: 1, 'products.product': 1 }, { unique: false })` does not enforce uniqueness inside the array; controller logic must prevent duplicates.
- **`StoreSettings.model.ts` Singleton Enforcement:** No unique singleton key exists on the schema; controller/service must use `findOneAndUpdate(..., { upsert: true })` consistently.
- **Missing `Collection` / `Newsletter` Models:** If curated collections (beyond categories/tags) and newsletter subscribers are stored in MongoDB, dedicated models (or fields) will be needed.

---

## 6. IRAYA Business Requirements Audit

| Requirement | Status | Notes |
|---|---|---|
| Self-fulfilment inventory model (available, reserved, sold, history, anti-overselling) | **Partially Implemented** | Schema (`Product.variants`, `InventoryLog`) supports it; atomic reservation/deduction/restoration services and admin UI are **missing**. |
| Razorpay + COD payments (separate payment & order status, COD paid only on collection) | **Partially Implemented** | `Order.model.ts` separates `paymentStatus` (`cod_pending`, `pending`, `paid`, etc.) from `fulfillmentStatus` and has `codCollected`. Payment/checkout controllers & UI are **missing**. |
| 12 Order fulfilment statuses | **Partially Implemented** | All 12 statuses are defined in `constants/index.ts` and `Order.model.ts`; state transition validation & controllers are **missing**. |
| Manual shipping management (provider, tracking number/URL, dispatch/delivery dates) | **Partially Implemented** | Schema fields exist on `Order.model.ts`; admin endpoints & UI are **missing**. |
| Admin management (products, categories, collections, inventory, orders, customers, coupons, settings, homepage) | **Missing (Routes Stubbed)** | Route files & auth middleware exist; all controllers and entire Admin frontend are **missing**. |

---

## 7. External Integrations

| Integration | Status | Required Env Variables |
|---|---|---|
| MongoDB (Atlas / Local) | **Configured in code, Blocked by missing credentials** | `MONGODB_URI` |
| Cloudinary | **Package installed only (`cloudinary`, `multer`) — Not Implemented** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| Razorpay | **Package installed only (`razorpay`) — Not Implemented / Blocked** | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `VITE_RAZORPAY_KEY_ID` |
| Email Provider (SMTP) | **Package installed only (`nodemailer`) — Not Implemented** | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `FROM_NAME` |
| Frontend ↔ Backend API | **Base Client Configured** | `VITE_API_URL`, `FRONTEND_URL` (CORS) |
| Auth Token Handling | **Middleware + Redux Slice Ready; Login/Refresh Endpoints Missing** | `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN` |

---

## 8. Build and Runtime Results (Directly Observed)

- **Backend `npm run typecheck` (`tsc --noEmit`):** **PASS** (exit code `0`).
- **Backend `npm run build` (`tsc`):** **PASS** (exit code `0`).
- **Frontend `npm run build` (`tsc -b && vite build`):** **PASS** (exit code `0`, `2216 modules transformed`, built in `1.22s`).
- **Frontend `npm run lint` (`oxlint`):** **PASS** (`Found 0 warnings and 0 errors` across `25` files).
- **Automated Unit / Integration / E2E Tests:** **NOT IMPLEMENTED** (no test runner or test suite exists in `frontend/` or `backend/`).

---

## 9. Security and Code Quality Findings

- **Verified Good Practices:** `helmet()` security headers, strict `cors` origin (`FRONTEND_URL` + `credentials: true`), `express-rate-limit` (`generalLimiter` + `authLimiter`), `bcryptjs` (12 rounds) pre-save hook, `password` `select: false`, `protect` + `adminOnly` middleware, `errorHandler` handling `SyntaxError` (400), Mongoose errors, JWT errors, and `.gitignore` excluding `.env`.
- **Unused Dependencies (Installed for Upcoming Phases):**
  - Frontend: `motion`, `react-hook-form`, `@hookform/resolvers`, `zod`.
  - Backend: `cloudinary`, `multer`, `razorpay`, `nodemailer`, `zod`, `uuid`.
- **Code Quality / Security Gaps to Address When Implementing Controllers:**
  - Request validation (`src/validators/`) is not implemented yet.
  - Server-side price calculation, atomic stock reservation (MongoDB transactions or conditional `findOneAndUpdate`), Razorpay HMAC-SHA256 signature verification, and order status transition guards must be implemented in Phase B/D/F.
  - Note: `frontend/src/services/api.ts` redirects on any `401` to `/auth/login`, which currently hits `NotFoundPage` until `/auth/login` is implemented.

---

## 10. Module Status Table

| Module | Status | Evidence / Files | Remaining Work |
|---|---|---|---|
| Frontend setup | **COMPLETE** | `frontend/vite.config.ts`, `tsconfig.app.json`, `globals.css`, `npm run build` & `lint` pass | None for Phase 1 |
| Backend setup | **COMPLETE** | `backend/src/server.ts`, `app.ts`, `middleware/*`, `tsc` build passes | None for Phase 1 |
| Database | **BLOCKED** | 9 models in `backend/src/models/`; `MONGODB_URI` not configured | Configure `MONGODB_URI`, fix duplicate indexes & `orderNumber` generator |
| Authentication | **PARTIALLY COMPLETE** | `User.model.ts`, `auth.ts` middleware, `authSlice.ts` exist; `auth.routes.ts` is TODO | Implement auth controllers, Zod validators, Login/Register/Reset pages |
| Homepage | **UI ONLY** | `HomePage.tsx` hero shell + `Header.tsx` + `Footer.tsx` | Build Featured Products (max 10), Categories, Editorial, Newsletter API |
| Product catalogue | **NOT IMPLEMENTED** | `Product.model.ts` & `Category.model.ts` exist; `product.routes.ts` is TODO | Build product/category APIs, Shop/Gender/Collection pages, filters, search |
| Product details | **NOT IMPLEMENTED** | Only `IType` definitions exist | Build `ProductDetailPage`, gallery, variant selector, stock validation |
| Cart | **PARTIALLY COMPLETE** | `Cart.model.ts` & `cartSlice.ts` (`localStorage`) exist; `cart.routes.ts` is TODO | Build cart APIs, guest-to-user merge, `CartDrawer`, `CartPage` |
| Wishlist | **PARTIALLY COMPLETE** | `Wishlist.model.ts` & `wishlistSlice.ts` exist; `wishlist.routes.ts` is TODO | Build wishlist APIs, sync with auth user, `WishlistPage` |
| Checkout | **NOT IMPLEMENTED** | Only types exist | Build `CheckoutPage`, address selection, coupon apply, server price calc |
| Razorpay | **BLOCKED** | `razorpay` package installed; `payment.routes.ts` is TODO; no keys | Configure Razorpay test keys, create-order, HMAC verify, webhook |
| COD | **NOT IMPLEMENTED** | `Order.model.ts` supports `cod`/`cod_pending`/`codCollected` | Build COD order placement & admin collection confirmation |
| Orders | **NOT IMPLEMENTED** | `Order.model.ts` (12 statuses) exists; `order.routes.ts` is TODO | Build order creation, state machine, customer history & detail pages |
| Inventory | **NOT IMPLEMENTED** | `Product.variants` + `InventoryLog.model.ts` exist; routes are TODO | Build atomic reserve/deduct/restore service & admin inventory UI |
| Shipping | **NOT IMPLEMENTED** | `Order.model.ts` has manual `shipping` fields | Build admin shipping update endpoints & UI |
| Admin dashboard | **NOT IMPLEMENTED** | 7 admin route stubs protected by `protect + adminOnly` | Build all admin controllers + `AdminLayout` + 12 admin modules |
| Responsive design | **NOT VERIFIED** | Responsive CSS & mobile drawer written; no browser viewport test run | Run Chrome/Playwright checks at 1440, 1280, 1024, 768, 430, 390, 360px |
| Testing | **NOT IMPLEMENTED** | Build & lint pass; no unit/API/Playwright test suite exists | Add API integration tests & Playwright E2E checkout journey |
| Deployment readiness | **NOT IMPLEMENTED** | `.env.example` & `.gitignore` exist | Complete features, env config, CORS prod origins, deployment docs |

---

## 11. Critical Bugs and Blockers

1. **Blocker — Missing Environment Credentials:** No `.env` files exist in `backend/` or `frontend/`; MongoDB, Razorpay, Cloudinary, and SMTP cannot be tested until configured.
2. **Blocker — All 14 Backend Route Modules Are TODO Stubs:** Every feature API returns `404` (or `401` on protected routes before hitting the empty router).
3. **Blocker — Browser E2E Verification Unavailable:** Chrome DevTools remote debugging is not enabled and Playwright is not installed.
4. **Design Risk in `Order.model.ts`:** `orderNumber` uses `countDocuments()`, which will collide under concurrent writes or deletions.

---

## 12. Prioritized Development Roadmap

- **Phase A: Critical Fixes & Environment Setup**
  - *What:* Create `backend/.env` and `frontend/.env` with MongoDB Atlas/local URI and JWT secrets; fix `Order.model.ts` `orderNumber` atomic/collision-safe generation; remove duplicate `slug`/`orderNumber` index declarations.
  - *Why:* Unblocks all database operations and prevents duplicate-key race conditions.
  - *Affected:* `backend/.env`, `frontend/.env`, `Order.model.ts`, `Product.model.ts`.
  - *Prereq:* MongoDB URI + JWT secrets.
  - *Verify:* Server logs `✅ MongoDB connected` and `/health` returns `"database": "connected"`.

- **Phase B: Backend Core Functionality (Auth, Products, Categories, Settings)**
  - *What:* Implement Zod validators, `auth` controller (register, login, refresh, logout, forgot/reset password, profile, addresses), `product` & `category` controllers (including `/featured` capped at 10, filters, search, pagination), and `settings` public endpoint.
  - *Why:* Frontend pages need real APIs and auth before UI integration.
  - *Affected:* `backend/src/validators/`, `controllers/`, `services/`, `routes/{auth,product,category}.routes.ts`, `routes/admin/{product,settings}.routes.ts`.
  - *Prereq:* Phase A.
  - *Verify:* API tests with `curl`/Postman verifying registration, JWT auth, `401`/`403`, product creation, and `/products/featured` max 10.

- **Phase C: Frontend Storefront Pages & Auth UI**
  - *What:* Build `Auth` pages (Login, Register, Forgot/Reset Password), `ProtectedRoute` / `AdminRoute`, full `HomePage` (Hero, Featured Products max 10, Category Showcase, Editorial, Newsletter), `ProductCard`, `ShopPage`/Category pages with backend filters/sort/search, `ProductDetailPage`, `Customer Account` pages, and Informational pages.
  - *Why:* Completes customer browsing and account experience.
  - *Affected:* `frontend/src/pages/*`, `components/*`, `services/*`, `App.tsx`.
  - *Prereq:* Phase B.
  - *Verify:* Browse all routes in browser, test filters/search/auth, check `npm run build` & `oxlint`.

- **Phase D: Complete Shopping Workflow (Cart, Wishlist, Coupons)**
  - *What:* Implement backend `cart` (guest + user merge, server-side price lookup) and `wishlist` (no duplicates) controllers; build `CartDrawer`, `CartPage`, `WishlistPage`, and sync Redux slices with backend.
  - *Why:* Enables persistent shopping state across sessions and devices.
  - *Affected:* `backend/src/{controllers,routes}/{cart,wishlist}.routes.ts`, `frontend/src/{pages,components,store}/*`.
  - *Prereq:* Phase B & C.
  - *Verify:* Add/update/remove cart & wishlist items, refresh page, log in, verify DB persistence.

- **Phase E: Admin & Inventory Workflow**
  - *What:* Implement `inventory` service (atomic `stock`/`reserved`/`sold` updates + `InventoryLog`), `cloudinary` upload service (`multer`), and admin controllers (`dashboard`, `products`, `orders`, `customers`, `inventory`, `coupons`, `settings`); build `AdminLayout` and all Admin dashboard pages.
  - *Why:* Gives the owner full self-fulfilment control over catalog, stock, and operations.
  - *Affected:* `backend/src/services/{inventory,cloudinary}.ts`, `routes/admin/*`, `frontend/src/pages/admin/*`.
  - *Prereq:* Phase B & Cloudinary credentials.
  - *Verify:* Admin creates product with images, adjusts stock, views low-stock alerts, and customer cannot access `/api/v1/admin/*` (`403`).

- **Phase F: Payments, Orders & Shipping**
  - *What:* Implement `order` state machine (12 statuses), `payment` controller (Razorpay order creation + HMAC-SHA256 verification + webhook + duplicate prevention; COD placement + admin collection confirmation), manual shipping update endpoints, and `nodemailer` transactional emails; build `CheckoutPage`, `OrderSuccessPage`, and customer/admin order views.
  - *Why:* Completes revenue-generating checkout and self-fulfilment shipping.
  - *Affected:* `backend/src/{controllers,services,routes}/{order,payment}.routes.ts`, `frontend/src/pages/{checkout,orders,admin}/*`.
  - *Prereq:* Phase D, E & Razorpay test keys.
  - *Verify:* Complete both COD and Razorpay test-mode end-to-end orders, verify stock reservation/deduction, and test cancellation stock restoration.

- **Phase G: Testing & Bug Fixing**
  - *What:* Add backend API integration tests and Playwright E2E tests covering the full shopping journey and all 7 responsive viewports (`1440px` down to `360px`).
  - *Why:* Validates functional, security, and visual correctness before launch.
  - *Prereq:* Phases A–F.
  - *Verify:* All backend tests, Playwright E2E tests, `tsc`, `vite build`, and `oxlint` pass.

- **Phase H: Production Deployment**
  - *What:* Write remaining docs (`IRAYA_ARCHITECTURE.md`, `IRAYA_PRODUCT_MANAGEMENT.md`, `IRAYA_API_DOCUMENTATION.md`, `IRAYA_ENVIRONMENT_SETUP.md`, `IRAYA_DEPLOYMENT.md`), configure production CORS/env on Vercel (frontend) and Render/Node host (backend) + MongoDB Atlas.
  - *Prereq:* Phase G.
  - *Verify:* Live `/health` and end-to-end smoke test on deployed URLs.

---

## 13. Recommended Next Development Task

**Next Task:** **Phase A + Phase B Step 1 — Configure `MONGODB_URI` & JWT `.env` files, fix `Order.model.ts` `orderNumber` generation, and implement Backend Authentication (`auth` validators, controller, and routes) + Public Product/Category/Settings read APIs.**

Starting here immediately unblocks database connectivity and gives the frontend real authentication and product data to build against.
