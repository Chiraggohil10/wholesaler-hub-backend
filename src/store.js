import { MongoClient } from "mongodb";
import { settings, categories, branches, products } from "./seed.js";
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
}
export const close = () => client.close();
