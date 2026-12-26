# Wholesaler Hub API

Node.js 24+, Express 5 and MongoDB. The storefront and admin use this API. Four demo products, category filters, two Surat branches and editable studio content are seeded on first startup. Photos are illustrative.

## Start locally

1. Provide a MongoDB Atlas connection or a local MongoDB replica set. Confirmation of an order updates all its variant stock and movements in one transaction.
2. Run `npm ci` and copy `.env.example` to `.env`. Set `MONGODB_URI` to a database URI including the database name. Set a unique `ADMIN_PASSWORD` of at least 12 characters.
3. Run `npm run dev`. Health is available at `http://localhost:4000/api/health`. Start the React storefront on port 5173 and admin on port 5174.
4. Set `WEB_ORIGINS` to the deployed storefront and admin origins. Give each frontend the public HTTPS API origin in its build configuration.

For an optional local development database, run these commands on a machine with Docker. App and database run on the same host.

```sh
docker run --name wholesaler-mongo -p 127.0.0.1:27017:27017 -v wholesaler_mongo:/data/db -d mongo:7 --replSet rs0 --bind_ip_all
docker exec wholesaler-mongo mongosh --quiet --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'
```

Allow the replica set to elect its primary before starting the API.

## Ordering and inventory

Guests can order with a name and branch. Registered customers see their saved requests and admin-maintained opening balance. Quotes use current server prices and stock. Money in order snapshots and balances is integer paise. Dates on labels use Asia/Kolkata.

Downloading a PDF creates a 216 × 360 pt label and leaves stock available. Opening WhatsApp records a pending request and opens the selected branch chat with the itemised bill. The customer sends it in WhatsApp. Admin confirmation deducts stock once across all items. Inventory is shared between branches. Old balances are edited by admin independently of order confirmation.

## Media

Seed photographs live in `media/`. New admin uploads are decoded, resized and saved as WebP in `uploads/` (override with `UPLOAD_DIR`). Mount that folder on a persistent disk for hosting and back it up together with MongoDB. Uploaded customer files, access tokens and database credentials do not belong in Git.

## Tests

Run `npm test` for bill formatting, amounts and PDF pagination regression checks.

### Multilingual content (v2)
Gujarati and Hindi translations are stored with the canonical English source as arrays of `{source,text}` on product, category, branch and site records. The catalogue exposes translations and structured content cards. Existing database setup performs an additive content upgrade once without replacing products or stock. Existing custom content and links are kept. `GET /api/catalog/price-list` returns the current active product rate PDF; WhatsApp and label bill format remain canonical English. Reference review values are snapshots, not live ratings. Contact enquiries use the selected branch's WhatsApp, and no external account credentials are collected.

### Authenticated wholesale pickup workflow
All checkout endpoints now require a valid customer bearer token. Catalog browsing stays public. The selected order channel is validated against the merchant's storefront settings. A request is stored with customer/branch and price snapshots before the WhatsApp link is returned. A repeated request ID from the same customer with identical input returns the same order. Admin status transitions are Requested → Confirmed → Ready for pickup → Completed; confirmation deducts stock exactly once. Cancellation before pickup restores reserved stock when required. Completed orders cannot be cancelled. The order's original 3×5 bill can be downloaded by its authenticated owner. No online payment or marketplace API is integrated.

The optional `presentation` record configures palette, default language, homepage modules, wishlist, PDF actions and order channel. Sections/cards/links support visibility, home/nav placement and optional price display. Categories support visibility and a local image. Products accept minimum and quantity increment rules, enforced server-side. Older stored settings and products retain valid defaults, without deleting custom data. This is a reusable **single-merchant deployment** template; use separate databases, credentials and domains for each client.
