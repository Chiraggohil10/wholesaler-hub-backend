# Wholesaler Hub — white-label architecture

## Audit and design choices

The existing app had separate customer and admin React frontends, MongoDB persistence, custom variants, branch-specific WhatsApp billing, and full-page editors. The previous catalogue made bulk variation selection laborious and did not enforce price visibility at the API layer. Order requests lacked buyer location, optional purchase reference and notes; there was no quantity slab pricing or configurable minimum order value.

The existing MongoDB native driver and Zod document schemas are retained to avoid converting working collections into an incompatible ORM migration. JWT authentication is signed and also backed by hashed, revocable database sessions; existing session tokens remain valid until expiry. Set a dedicated random JWT_SECRET for production. Admin credentials remain server-managed through ADMIN_PASSWORD. The persisted status "Requested" is the pending order state, not a confirmed stock reservation.

## Source structure
- backend/src/server.js: Express REST endpoints, authorization, CRUD and order state transitions.
- backend/src/auth.js: login/registration, JWT + session lookup, customer identity.
- backend/src/validation.js: Zod schemas for product, category, branch, site settings and checkout.
- backend/src/site-policy.js: server-side catalogue and receipt rate redaction and ordering policy.
- backend/src/pricing.js: integer-paise pricing, quantity slabs, order minimum and pack rules.
- backend/src/bill.js: persisted quote, WhatsApp and multipage 3×5 inch receipt.
- backend/src/storageService.js: local WebP upload/validation boundary for future S3 adapter.
- backend/src/store.js: native MongoDB collections, indexes, transactional inventory and initial seed.
- backend/src/seed.js: initial catalogue, settings, branches; existing databases are not overwritten.
- frontend/src/main.jsx: routing, auth return, cart, navigation and theme.
- frontend/src/Shop.jsx, BulkOrder.jsx, Checkout.jsx, Content.jsx: responsive storefront journeys.
- frontend/src/market.css, design.css, presentation.js, i18n.js: layout, white-label tokens and languages.
- admin-frontend/src/main.jsx, Editors.jsx, StoreSettings.jsx, Inventory.jsx: lists, dedicated record editors, site settings, orders and inventory.

## Backwards-compatible schema fields
- customers: city, state, approval. Company and mobile are required on new registrations; email/password login retained.
- products: subcategoryId, optional MRP, marketplaceLinks, variant tiers [{minQty, price}], existing arbitrary options/specifications and MOQ/step.
- categories: optional parentId (one level).
- site settings: favicon, contacts, heroSlides, trustBadges, colors, global rate/stock/cart/marketplace visibility, WhatsApp override, minimum order value, quick ordering.
- orders: immutable bill with order number, buyer company/mobile/city/state, SKU, purchaseRef, note, actual volume rates, rate-visibility snapshot. Admin always sees full internal quote.

Inventory is deducted on confirmation and restored on eligible cancellation. Online ordering is not payment collection. The initial seeded products are illustrative; the optional SEED_DEMO_ORDERS=true setting creates a clearly labeled sample request only in a newly seeded database, never in an existing client database. Deploy each storefront separately with client-specific MongoDB and uploads, allowed origins, TLS, backups and secret configuration.
