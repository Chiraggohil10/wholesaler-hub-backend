import test from "node:test";
import assert from "node:assert/strict";
import { PassThrough } from "node:stream";
import { whatsapp, pdf, money } from "../src/bill.js";

const bill = {
  business: "Apexa Enterprise",
  name: "Demo Retailer",
  stamp: "26/12/26 12:02 AM",
  total: 13000,
  balance: 0,
  payable: 13000,
  lines: [
    {
      name: "Apexa Rib Sporty",
      size: "28",
      colour: "Multicolor",
      qty: 1,
      rate: 5000,
      total: 5000,
    },
    {
      name: "Apexa Beauty Thong Panty",
      size: "28",
      colour: "Black",
      qty: 1,
      rate: 8000,
      total: 8000,
    },
  ],
};
test("WhatsApp bill contains exact INR lines and branch-independent text", () => {
  assert.equal(
    whatsapp(bill),
    "◆ APEXA ENTERPRISE\n◆ DEMO RETAILER\n◆ 26/12/26 12:02 AM\n\n1. APEXA RIB SPORTY (28-MULTICOLOR) 1x50=50\n2. APEXA BEAUTY THONG PANTY (28-BLACK) 1x80=80\n\n◆ BILL TOTAL: ₹130\nOLD BAL: ₹0\nNET PAYABLE: ₹130\n\n◆ ORDER CONFIRM",
  );
  assert.equal(money(5005), "50.05");
});
async function label(q) {
  const stream = new PassThrough(),
    chunks = [];
  stream.type = stream.attachment = () => stream;
  stream.on("data", (c) => chunks.push(c));
  const done = new Promise((ok, bad) => {
    stream.on("end", ok);
    stream.on("error", bad);
  });
  pdf(q, stream);
  await done;
  return Buffer.concat(chunks).toString("latin1");
}
test("short and long labels keep the uploaded 3 × 5 inch dimensions on every page", async () => {
  for (const multiplier of [1, 22]) {
    const raw = await label({
      ...bill,
      lines: Array.from({ length: multiplier }, () => bill.lines).flat(),
    });
    const boxes = [...raw.matchAll(/\/MediaBox\s*\[([^\]]+)\]/g)].map(
      (m) => m[1],
    );
    assert.ok(multiplier === 1 ? boxes.length === 1 : boxes.length > 1);
    assert.ok(boxes.every((b) => b === "0 0 216 360"));
  }
});
