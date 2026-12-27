import express from "express";
import helmet from "helmet";
import multer from "multer";
import { uploadDir, saveImage, validateImages } from "./storageService.js";
import { rateLimit } from "express-rate-limit";
import { randomUUID, createHash } from "node:crypto";

import { resolve } from "node:path";
import { z } from "zod";
import {
  connect,
  db,
  fail,
  get,
  kinds,
  list,
  logMovement,
  projection,
  put,
  transaction,
  close,
} from "./store.js";
import { admin, authRoutes, identity } from "./auth.js";
import { schemas, checkout, id, count } from "./validation.js";
import { quote, pdf, whatsapp, priceList } from "./bill.js";
import { canTransition, stockDirection } from "./order-status.js";
import {
  canSeePrices,
  cartEnabled,
  publicProduct,
  publicBill,
} from "./site-policy.js";
import { normalizeProduct } from "./product-options.js";

if ((process.env.ADMIN_PASSWORD || "").length < 12)
  throw Error("Set ADMIN_PASSWORD to at least 12 characters.");

await connect();
const app = express();
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
const origins = (
  process.env.WEB_ORIGINS || "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((v) => v.trim());
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && origins.includes(origin)) {
    res.set("Access-Control-Allow-Origin", origin);
    res.vary("Origin");
  }
  if (req.method === "OPTIONS") {
    res.set({
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Authorization,Content-Type",
    });
    return res.sendStatus(204);
  }
  next();
});
app.use("/media", express.static(uploadDir), express.static(resolve("media")));
app.use("/api", express.json({ limit: "512kb" }), identity);
app.get("/api/health", async (req, res) => {
  await db.command({ ping: 1 });
  res.json({ ok: true });
});
authRoutes(app);
app.get("/api/catalog", async (req, res) => {
  const [settings, categories, branches, products] = await Promise.all([
    get("settings", "site"),
    list("categories"),
    list("branches"),
    db.collection("products").find({ active: true }, { projection }).toArray(),
  ]);
  const visibleCategories = categories.filter(
    (c) =>
      c.active !== false &&
      (!c.parentId ||
        categories.some((p) => p.id === c.parentId && p.active !== false)),
  );
  res.set("Cache-Control", "private, no-store");
  res.json({
    pricesVisible: canSeePrices(settings, req.customer),
    settings: {
      ...settings,
      sections: settings.sections
        .filter((s) => s.enabled !== false)
        .map((s) => ({
          ...s,
          cards: (s.cards || [])
            .filter((c) => c.enabled !== false)
            .map((c) =>
              s.showPrices === false || !canSeePrices(settings, req.customer)
                ? (({ price, ...rest }) => rest)(c)
                : c,
            ),
        })),
      links: settings.links.filter((l) => l.enabled !== false),
    },
    categories: visibleCategories,
    branches,
    products: products
      .filter(
        (p) =>
          visibleCategories.some((c) => c.id === p.categoryId) &&
          (!p.subcategoryId ||
            visibleCategories.some((c) => c.id === p.subcategoryId)),
      )
      .map((p) => publicProduct(normalizeProduct(p), settings, req.customer)),
  });
});
app.get(
  "/api/catalog/price-list",
  rateLimit({ windowMs: 60000, limit: 20 }),
  async (req, res) => {
    const [site, products, categories] = await Promise.all([
      get("settings", "site"),
      list("products"),
      list("categories"),
    ]);
    if (
      site.presentation?.showPriceList === false ||
      !canSeePrices(site, req.customer)
    )
      fail(404, "Price list is unavailable.");
    priceList(
      site,
      products.filter(
        (p) =>
          p.active &&
          categories.some((c) => c.id === p.categoryId && c.active !== false),
      ),
      categories,
      res,
    );
  },
);
app.use(
  "/api/checkout",
  rateLimit({
    windowMs: 60000,
    limit: 60,
    message: { error: "Please wait before trying again." },
  }),
);
app.use("/api/checkout", async (req, res, next) => {
  if (!req.customer) fail(401, "Sign in before placing an order.");
  if (req.customer.approval === "Blocked")
    fail(403, "Your account is not approved.");
  if (!cartEnabled(await get("settings", "site")))
    fail(409, "Online ordering is disabled.");
  next();
});
app.post("/api/checkout/quote", async (req, res) =>
  res.json(
    publicBill(
      await quote(checkout.parse(req.body), req.customer),
      await get("settings", "site"),
    ),
  ),
);
app.post("/api/checkout/pdf", async (req, res) => {
  const site = await get("settings", "site");
  if (site.presentation?.showBillPdf === false)
    fail(404, "Bill PDF is unavailable.");
  pdf(
    publicBill(await quote(checkout.parse(req.body), req.customer), site),
    res,
  );
});
app.post(
  ["/api/checkout/whatsapp", "/api/checkout/order"],
  async (req, res) => {
    const input = checkout.parse(req.body),
      key = z.uuid().parse(req.body.requestId);
    const channel = req.path.endsWith("/whatsapp") ? "whatsapp" : "website";
    const site = await get("settings", "site");
    const mode = site.presentation?.orderMode || "whatsapp";
    if (mode !== "both" && mode !== channel)
      fail(409, "This order method is unavailable.");
    const owner = req.customer.id,
      fingerprint = createHash("sha256")
        .update(JSON.stringify([channel, input]))
        .digest("hex");
    let order = await db
      .collection("orders")
      .findOne({ id: key }, { projection });
    if (!order) {
      const q = await quote(input, req.customer);
      q.orderNumber = "ORD-" + key.slice(0, 12).toUpperCase();
      order = await db.collection("orders").findOneAndUpdate(
        { id: key },
        {
          $setOnInsert: {
            id: key,
            owner,
            channel,
            customer: {
              name: req.customer.name,
              email: req.customer.email,
              phone: req.customer.phone || "",
              company: req.customer.company || "",
              city: req.customer.city || "",
              state: req.customer.state || "",
            },
            fingerprint,
            status: "Requested",
            statusHistory: [{ status: "Requested", time: new Date() }],
            time: new Date(),
            bill: q,
          },
        },
        { upsert: true, returnDocument: "after", projection },
      );
    }
    if (order.owner !== owner || order.fingerprint !== fingerprint)
      fail(409, "Start a new order request.");
    const message = whatsapp(publicBill(order.bill, site));
    res.json({
      id: order.id,
      orderNumber: order.bill.orderNumber,
      status: order.status,
      message,
      url:
        channel === "whatsapp"
          ? "https://wa.me/" +
            order.bill.branch.whatsapp +
            "?text=" +
            encodeURIComponent(message)
          : null,
    });
  },
);
app.get("/api/me/orders", async (req, res) => {
  const site = await get("settings", "site");
  if (!req.customer) fail(401, "Please sign in.");
  res.json(
    (
      await db
        .collection("orders")
        .find({ owner: req.customer.id }, { projection })
        .sort({ time: -1 })
        .limit(200)
        .toArray()
    ).map((o) => ({ ...o, bill: publicBill(o.bill, site) })),
  );
});
app.get("/api/me/orders/:id/pdf", async (req, res) => {
  if (!req.customer) fail(401, "Please sign in.");
  const site = await get("settings", "site");
  if (site.presentation?.showBillPdf === false)
    fail(404, "Bill PDF is unavailable.");
  const order = await db
    .collection("orders")
    .findOne({ id: req.params.id, owner: req.customer.id }, { projection });
  if (!order) fail(404, "Order not found.");
  pdf(publicBill(order.bill, site), res);
});
app.get("/api/me/orders/:id/whatsapp", async (req, res) => {
  if (!req.customer) fail(401, "Please sign in.");
  const order = await db
    .collection("orders")
    .findOne({ id: req.params.id, owner: req.customer.id }, { projection });
  if (!order || order.channel === "website") fail(404, "Order not found.");
  res.json({
    url:
      "https://wa.me/" +
      order.bill.branch.whatsapp +
      "?text=" +
      encodeURIComponent(
        whatsapp(publicBill(order.bill, await get("settings", "site"))),
      ),
  });
});
app.use("/api/admin", admin);
app.get("/api/admin/state", async (req, res) => {
  const [
    settings,
    categories,
    branches,
    products,
    orders,
    movements,
    customers,
  ] = await Promise.all([
    get("settings", "site"),
    list("categories"),
    list("branches"),
    list("products"),
    db
      .collection("orders")
      .find({}, { projection })
      .sort({ time: -1 })
      .limit(200)
      .toArray(),
    db
      .collection("movements")
      .find({}, { projection })
      .sort({ _id: -1 })
      .limit(100)
      .toArray(),
    db
      .collection("customers")
      .find(
        {},
        {
          projection: {
            _id: 0,
            id: 1,
            name: 1,
            email: 1,
            phone: 1,
            company: 1,
            city: 1,
            state: 1,
            approval: 1,
            balance: 1,
          },
        },
      )
      .sort({ name: 1 })
      .toArray(),
  ]);
  res.json({
    settings,
    categories,
    branches,
    products,
    orders,
    movements,
    customers,
  });
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
});
app.post("/api/admin/upload", upload.single("image"), async (req, res) => {
  if (!req.file) fail(400, "Choose an image.");
  res.status(201).json({ url: await saveImage(req.file.buffer) });
});
app.put("/api/admin/records/:kind/:id", async (req, res) => {
  const { kind } = req.params,
    recordId = id.parse(req.params.id);
  if (!kinds.includes(kind) || (kind === "settings" && recordId !== "site"))
    fail(404, "Unknown record.");
  const value = schemas[kind].parse(req.body),
    expected = z.number().int().positive().optional().parse(req.body.revision);
  if (kind === "products") await validateImages(value.images);
  if (kind === "categories" && value.image) await validateImages([value.image]);
  if (kind === "settings")
    await validateImages(
      [
        value.heroImage,
        value.logo,
        value.favicon,
        ...(value.heroSlides || []).map((x) => x.image),
      ].filter(Boolean),
    );
  const result = await transaction(async (session) => {
    if (kind === "products") {
      if (!(await get("categories", value.categoryId, session)))
        fail(400, "Choose an existing category.");
      if (value.subcategoryId) {
        const sub = await get("categories", value.subcategoryId, session);
        if (sub?.parentId !== value.categoryId)
          fail(400, "Choose a sub-category of the selected category.");
      }
      const existing = await get(kind, recordId, session);
      for (const v of value.variants) {
        const old = existing?.variants.find((x) => x.id === v.id);
        if (old && old.stock !== v.stock)
          fail(409, "Change existing stock on the Inventory page.");
        if (!old && v.stock)
          await logMovement(value, v, v.stock, "Opening stock", session);
      }
      if (
        existing?.variants.some(
          (v) => v.stock && !value.variants.some((n) => n.id === v.id),
        )
      )
        fail(409, "Set stock to zero before removing a variant.");
    }
    if (kind === "categories" && value.parentId) {
      const parent = await get("categories", value.parentId, session);
      if (!parent || parent.parentId || parent.id === recordId)
        fail(400, "Choose a top-level parent category.");
    }
    return put(kind, recordId, value, expected, session);
  });
  res.json(result);
});
app.delete("/api/admin/records/:kind/:id", async (req, res) => {
  const { kind, id } = req.params;
  if (!["products", "categories", "branches"].includes(kind))
    fail(400, "Unsupported record.");
  await transaction(async (session) => {
    if (
      kind === "categories" &&
      (await db.collection("products").findOne({ categoryId: id }, { session }))
    )
      fail(409, "Move the category’s products before deleting it.");
    if (
      kind === "branches" &&
      (await db.collection(kind).countDocuments({}, { session })) <= 1
    )
      fail(409, "Keep at least one order branch.");
    const r = await db
      .collection(kind)
      .deleteOne(
        { id, revision: z.number().int().parse(req.body.revision) },
        { session },
      );
    if (!r.deletedCount) fail(409, "Record changed. Reload and try again.");
  });
  res.sendStatus(204);
});
app.post("/api/admin/stock", async (req, res) => {
  const input = z
    .object({
      productId: id,
      variantId: id,
      revision: z.number().int(),
      mode: z.enum(["increase", "decrease", "out"]),
      quantity: count,
      reason: z.string().trim().max(160),
    })
    .parse(req.body);
  await transaction(async (session) => {
    const p = await get("products", input.productId, session),
      v = p?.variants.find((x) => x.id === input.variantId);
    if (!v) fail(404, "Variant not found.");
    const delta =
      input.mode === "out"
        ? -v.stock
        : input.quantity * (input.mode === "increase" ? 1 : -1);
    if (!delta || v.stock + delta < 0 || v.stock + delta > 1000000)
      fail(400, "Enter a valid stock adjustment.");
    v.stock += delta;
    await put("products", p.id, p, input.revision, session);
    await logMovement(p, v, delta, input.reason || input.mode, session);
  });
  res.sendStatus(204);
});
app.put("/api/admin/orders/:id", async (req, res) => {
  const status = z
    .enum(["Confirmed", "Ready for pickup", "Completed", "Cancelled"])
    .parse(req.body.status);
  await transaction(async (session) => {
    const o = await db
      .collection("orders")
      .findOne({ id: req.params.id }, { session });
    if (!o) fail(404, "Order not found.");
    if (o.status === status) return;
    if (!canTransition(o.status, status))
      fail(409, "Invalid order status transition.");
    const direction = stockDirection(o.status, status);
    if (direction)
      for (const line of o.bill.lines) {
        const p = await get("products", line.productId, session),
          v = p?.variants.find((x) => x.id === line.variantId);
        if (
          !p ||
          !v ||
          (direction < 0 && (!p.active || v.stock < line.qty)) ||
          v.stock + direction * line.qty > 1000000
        )
          fail(409, "Stock adjustment unavailable for " + line.name + ".");
        v.stock += direction * line.qty;
        await put("products", p.id, p, p.revision, session);
        await logMovement(
          p,
          v,
          direction * line.qty,
          (direction < 0 ? "Order " : "Cancellation ") + o.id.slice(0, 8),
          session,
        );
      }
    await db.collection("orders").updateOne(
      { id: o.id, status: o.status },
      {
        $set: { status, updatedAt: new Date() },
        $push: { statusHistory: { status, time: new Date() } },
      },
      { session },
    );
  });
  res.sendStatus(204);
});
app.put("/api/admin/customers/:id/approval", async (req, res) => {
  const approval = z.enum(["Approved", "Blocked"]).parse(req.body.approval);
  const result = await db
    .collection("customers")
    .updateOne({ id: id.parse(req.params.id) }, { $set: { approval } });
  if (!result.matchedCount) fail(404, "Customer not found.");
  res.json({ ok: true });
});
app.put("/api/admin/customers/:id/balance", async (req, res) => {
  const balance = z
    .number()
    .int()
    .min(0)
    .max(1000000000)
    .parse(req.body.balance);
  const r = await db
    .collection("customers")
    .updateOne(
      { id: req.params.id, balance: z.number().int().parse(req.body.previous) },
      { $set: { balance } },
    );
  if (!r.matchedCount)
    fail(409, "Customer balance changed. Reload and try again.");
  res.sendStatus(204);
});
app.use((req, res) => res.status(404).json({ error: "Route not found." }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof z.ZodError)
    return res.status(400).json({
      error: err.issues
        .map((i) => i.path.join(".") + " " + i.message)
        .join(" · "),
    });
  const status =
    err.code === 11000
      ? 409
      : err instanceof multer.MulterError
        ? 400
        : err.status || 500;
  if (status >= 500) console.error(err.message);
  res.status(status).json({
    error:
      status >= 500
        ? "Unable to complete the request."
        : err.code === 11000
          ? "This record already exists."
          : err.message,
  });
});
const server = app.listen(Number(process.env.PORT || 4000), () =>
  console.log("Wholesale API listening on " + server.address().port),
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () =>
    server.close(async () => {
      await close();
      process.exit(0);
    }),
  );
