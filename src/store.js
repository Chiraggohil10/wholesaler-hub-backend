import { MongoClient } from "mongodb";
import { settings, categories, branches, products } from "./seed.js";
import { localizedSeed } from "./seed-translations.js";
import { upgradeSettings } from "./content.js";
import { normalizeProduct, optionDetails } from "./product-options.js";

const client = new MongoClient(
  process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/wholesaler_hub?replicaSet=rs0",
  { serverSelectionTimeoutMS: 8000 },
);
export const db = client.db();
export const kinds = ["categories", "branches", "products", "settings"];
export const projection = { _id: 0 };
export function fail(status, message) {
  const err = new Error(message);
  err.status = status;
  throw err;
}
export async function list(kind, session) {
  const records = await db
    .collection(kind)
    .find({}, { projection, session })
    .toArray();
  return kind === "products" ? records.map(normalizeProduct) : records;
}
export async function get(kind, id, session) {
  const record = await db
    .collection(kind)
    .findOne({ id }, { projection, session });
  return kind === "products" && record ? normalizeProduct(record) : record;
}
export async function transaction(fn) {
  const session = client.startSession();
  try {
    return await session.withTransaction(() => fn(session));
  } finally {
    await session.endSession();
  }
}
export async function put(kind, id, value, expected, session) {
  const collection = db.collection(kind);
  const record = { ...value, id, revision: (expected ?? 0) + 1 };
  if (expected == null) {
    await collection.insertOne({ ...record }, { session });
    return record;
  }
  const r = await collection.replaceOne({ id, revision: expected }, record, {
    session,
  });
  if (!r.matchedCount)
    fail(409, "This record changed. Reload it and try again.");
  return record;
}
export async function logMovement(product, variant, delta, reason, session) {
  await db.collection("movements").insertOne(
    {
      time: new Date(),
      product: product.name,
      size: variant.size,
      colour: variant.colour,
      optionDetails: optionDetails(product, variant),
      delta,
      stock: variant.stock,
      reason,
    },
    { session },
  );
}
export async function connect() {
  await client.connect();
  for (const kind of [...kinds, "customers", "orders"])
    await db.collection(kind).createIndex({ id: 1 }, { unique: true });
  await db.collection("customers").createIndex({ email: 1 }, { unique: true });
  await db
    .collection("sessions")
    .createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  await db.collection("orders").createIndex({ owner: 1, time: -1 });
  await db.collection("products").createIndex({ sku: 1 }, { unique: true });
  // A separate marker ensures deleting all demo records never re-seeds them.
  await transaction(async (session) => {
    if (await db.collection("setup").findOne({ _id: "initial" }, { session }))
      return;
    for (const [kind, records] of Object.entries({
      settings: [{ ...settings, id: "site" }],
      categories,
      branches,
      products,
    })) {
      await db.collection(kind).insertMany(
        records.map((r) => ({ ...r, revision: 1 })),
        { session },
      );
    }
    await db.collection("setup").insertOne({ _id: "initial" }, { session });
  });
  await transaction(async (session) => {
    const site = await get("settings", "site", session);
    if (site && site.contentVersion !== 2) {
      const next = localizedSeed(upgradeSettings(site));
      // Preserve any edited legacy content, not the superseded stock templates.
      for (const legacy of site.sections || []) {
        const defaultBodies = [
          "Explore briefs, bralettes, sports styles and shapewear. Each product lists its available sizes, colours and wholesale price.",
          "Need help preparing a marketplace listing? Contact a branch for catalogue and listing support.",
          "Build a mixed order for your shop or online catalogue and send your requirements directly to the team.",
          "Size labels vary by style. Check the size and rate table on the product page before ordering.",
          "Add your sizes and colours to the bag. Choose a branch, then send the bill on WhatsApp. The branch will confirm availability and payment.",
          "Your selected branch will confirm delivery options, charges and exchange arrangements before accepting your order.",
          "Order details are used to prepare the bill and coordinate your order with the selected branch.",
          "All prices are in Indian rupees. A WhatsApp order request is subject to branch confirmation.",
        ];
        if (
          !legacy.key &&
          !defaultBodies.includes(legacy.body) &&
          !next.sections.some(
            (x) => x.title === legacy.title && x.body === legacy.body,
          )
        )
          next.sections.push({
            ...legacy,
            key: "legacy-" + next.sections.length,
          });
      }
      await put("settings", "site", next, site.revision, session);
      for (const kind of ["categories", "branches", "products"]) {
        for (const r of await list(kind, session)) {
          const copy = { ...r };
          if (kind === "branches") {
            const legacy = {
              yogi: "The Palladium Mall, Nana Varachha, Surat",
              kat: "Madhav Square Complex, Ved Road, Katargam, Surat",
            };
            if (legacy[r.id] === r.address) {
              const b = branches.find((b) => b.id === r.id);
              copy.address = b.address;
              copy.designation = b.designation;
              copy.rating = b.rating;
              copy.reviewCount = b.reviewCount;
              if (r.map?.startsWith("https://www.google.com/maps/search/"))
                copy.map = b.map;
            }
          }
          const next = localizedSeed(copy);
          if (
            JSON.stringify(r.translations) !==
              JSON.stringify(next.translations) ||
            r.address !== next.address
          )
            await put(kind, r.id, next, r.revision, session);
        }
      }
    }
  });
}
export const close = () => client.close();
