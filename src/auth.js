import {
  randomBytes,
  createHash,
  scrypt as callback,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import { promisify } from "node:util";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { db, fail } from "./store.js";
const scrypt = promisify(callback);
const sha = (v) => createHash("sha256").update(v).digest("hex");
const digest = async (password, salt) =>
  (await scrypt(password, salt, 64)).toString("hex");
const compare = (a, b) =>
  timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
const login = z.object({
  email: z
    .email()
    .max(180)
    .transform((s) => s.toLowerCase()),
  password: z.string().min(8).max(160),
});
export const safeCustomer = (c) =>
  c && {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone || "",
    company: c.company || "",
    balance: c.balance,
  };
async function session(role, subject) {
  const token = randomBytes(32).toString("hex");
  await db.collection("sessions").insertOne({
    _id: sha(token),
    role,
    subject,
    expires: new Date(Date.now() + 12 * 60 * 60 * 1000),
  });
  return token;
}
export async function identity(req, res, next) {
  const token = req.headers.authorization?.match(
    /^Bearer ([a-f0-9]{64})$/,
  )?.[1];
  if (token) {
    req.session = await db
      .collection("sessions")
      .findOne({ _id: sha(token), expires: { $gt: new Date() } });
    if (req.session?.role === "customer")
      req.customer = await db
        .collection("customers")
        .findOne({ id: req.session.subject });
  }
  next();
}
export function admin(req, res, next) {
  if (req.session?.role !== "admin") fail(401, "Sign in to the admin console.");
  next();
}
export function authRoutes(app) {
  const guard = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 35,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many attempts. Try again later." },
  });
  app.post("/api/auth/admin", guard, async (req, res) => {
    const password = z.string().max(256).parse(req.body.password);
    if (!compare(password, process.env.ADMIN_PASSWORD))
      fail(401, "Incorrect password.");
    res.json({ token: await session("admin", "admin") });
  });
  app.post("/api/auth/register", guard, async (req, res) => {
    const { name, email, password, phone, company } = login
      .extend({
        name: z.string().trim().min(1).max(120),
        phone: z.string().trim().max(25).optional(),
        company: z.string().trim().max(120).optional(),
      })
      .parse(req.body);
    const salt = randomBytes(16).toString("hex"),
      c = {
        id: randomUUID(),
        email,
        name,
        phone: phone || "",
        company: company || "",
        balance: 0,
        hash: salt + ":" + (await digest(password, salt)),
      };
    await db.collection("customers").insertOne({ ...c });
    res.status(201).json({
      token: await session("customer", c.id),
      customer: safeCustomer(c),
    });
  });
  app.post("/api/auth/login", guard, async (req, res) => {
    const { email, password } = login.parse(req.body),
      c = await db.collection("customers").findOne({ email });
    const [salt, hash] = (
      c?.hash || "00000000000000000000000000000000:disabled"
    ).split(":");
    if (!compare(await digest(password, salt), hash) || !c)
      fail(401, "Incorrect email or password.");
    res.json({
      token: await session("customer", c.id),
      customer: safeCustomer(c),
    });
  });
  app.get("/api/auth/me", (req, res) => {
    if (!req.session) fail(401, "Please sign in.");
    res.json({ role: req.session.role, customer: safeCustomer(req.customer) });
  });
  app.post("/api/auth/logout", async (req, res) => {
    if (req.session)
      await db.collection("sessions").deleteOne({ _id: req.session._id });
    res.sendStatus(204);
  });
}
