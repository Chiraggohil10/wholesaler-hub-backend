import PDFDocument from "pdfkit";
import { fileURLToPath } from "node:url";
import { get, fail } from "./store.js";
import { unitRate, minOrderPaise, validQuantity } from "./pricing.js";
import { optionDetails, billOptions } from "./product-options.js";
export const money = (paise) => String(Number((paise / 100).toFixed(2)));
export async function quote(input, customer, session) {
  const site = await get("settings", "site", session),
    branch = await get("branches", input.branchId, session);
  if (branch && site.presentation?.defaultWhatsAppNumber)
    branch.whatsapp = site.presentation.defaultWhatsAppNumber;
  if (!branch) fail(400, "Please choose an available branch.");
  const grouped = new Map();
  for (const row of input.items) {
    const key = JSON.stringify([row.productId, row.variantId]);
    grouped.set(key, { ...row, qty: (grouped.get(key)?.qty || 0) + row.qty });
  }
  const lines = [];
  for (const row of grouped.values()) {
    const p = await get("products", row.productId, session),
      v = p?.variants.find((v) => v.id === row.variantId);
    const category = p ? await get("categories", p.categoryId, session) : null;
    const sub = p?.subcategoryId
      ? await get("categories", p.subcategoryId, session)
      : null;
    const parent = category?.parentId
      ? await get("categories", category.parentId, session)
      : null;
    if (
      !p?.active ||
      category?.active === false ||
      !category ||
      (p?.subcategoryId && (!sub || sub.active === false)) ||
      (category?.parentId && (!parent || parent.active === false)) ||
      !v ||
      v.stock < row.qty
    )
      fail(
        409,
        "Stock changed for " + (p?.name || "a product") + ". Update your bag.",
      );
    if (!validQuantity(p, row.qty))
      fail(400, "Quantity does not match the minimum or pack size.");
    const rate = unitRate(v, row.qty);
    lines.push({
      ...row,
      name: p.name,
      sku: p.sku,
      size: v.size,
      colour: v.colour,
      optionDetails: optionDetails(p, v),
      rate,
      total: rate * row.qty,
    });
  }
  const total = lines.reduce((n, l) => n + l.total, 0),
    balance = customer?.balance || 0;
  if (total < minOrderPaise(site)) fail(400, "Minimum order value is not met.");
  if (
    input.expected &&
    ((site.presentation?.showPrices !== false &&
      input.expected.total !== total) ||
      (site.presentation?.showPrices !== false &&
        input.expected.balance !== balance) ||
      input.expected.whatsapp !== branch.whatsapp)
  )
    fail(
      409,
      "The bill or branch details changed. Review the updated amounts and try again.",
    );
  const time = new Date().toISOString();
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "2-digit",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h12",
    })
      .formatToParts(new Date(time))
      .map((p) => [p.type, p.value]),
  );
  const stamp =
    parts.day +
    "/" +
    parts.month +
    "/" +
    parts.year +
    " " +
    parts.hour +
    ":" +
    parts.minute +
    " " +
    parts.dayPeriod.toUpperCase();
  return {
    business: site.name,
    showPrices: site.presentation?.showPrices !== false,
    company: customer?.company || "",
    phone: customer?.phone || "",
    city: customer?.city || "",
    state: customer?.state || "",
    name: customer?.name || input.name,
    note: input.note || "",
    purchaseRef: input.purchaseRef || "",
    branch: { id: branch.id, name: branch.name, whatsapp: branch.whatsapp },
    lines,
    total,
    balance,
    payable: total + balance,
    time,
    stamp,
  };
}
function parts(q) {
  return {
    header: [
      "◆ " + q.business.toUpperCase(),
      "◆ " + q.name.toUpperCase(),
      "◆ " + q.stamp,
      ...(q.orderNumber ? ["ORDER: " + q.orderNumber] : []),
      ...[
        q.company,
        q.phone,
        [q.city, q.state].filter(Boolean).join(", "),
      ].filter(Boolean),
    ],
    items: q.lines.map((l, i) => {
      const options = billOptions(l);
      return (
        i +
        1 +
        ". " +
        (q.orderNumber && l.sku ? l.sku + " · " : "") +
        l.name.toUpperCase() +
        (options ? " (" + options.toUpperCase() + ")" : "") +
        " " +
        l.qty +
        (q.showPrices === false
          ? " pcs"
          : "x" + money(l.rate) + "=" + money(l.total))
      );
    }),
    notes: [
      ...(q.purchaseRef ? ["PO REF: " + q.purchaseRef] : []),
      ...(q.note ? ["NOTE: " + q.note] : []),
    ],
    summary:
      q.showPrices === false
        ? ["Rates to be confirmed by the branch."]
        : [
            "◆ BILL TOTAL: ₹" + money(q.total),
            "OLD BAL: ₹" + money(q.balance),
            "NET PAYABLE: ₹" + money(q.payable),
          ],
    end: "◆ ORDER CONFIRM",
  };
}
export function whatsapp(q) {
  const p = parts(q);
  return [
    ...p.header,
    "",
    ...p.items,
    ...(p.notes.length ? ["", ...p.notes] : []),
    "",
    ...p.summary,
    "",
    p.end,
  ].join("\n");
}
const fontDir = fileURLToPath(new URL("../fonts/", import.meta.url));
function runs(text) {
  return (
    text.match(
      /[\u0A80-\u0AFF]+|[\u0900-\u097F]+|[^\u0A80-\u0AFF\u0900-\u097F]+/gu,
    ) || []
  );
}
const face = (s) =>
  /[\u0A80-\u0AFF]/u.test(s)
    ? "gu"
    : /[\u0900-\u097F]/u.test(s)
      ? "hi"
      : "base";
export function pdf(q, res) {
  const doc = new PDFDocument({
    size: [216, 360],
    margin: 0,
    info: { Title: q.business + " order" },
  });
  doc
    .registerFont("base", fontDir + "ReceiptLatin.ttf")
    .registerFont("gu", fontDir + "NotoSansGujarati.ttf")
    .registerFont("hi", fontDir + "NotoSansDevanagari.ttf");
  res.type("pdf").attachment("order-label.pdf");
  doc.pipe(res);
  const p = parts(q),
    width = 192;
  let y = 13;
  function room(h) {
    if (y + h > 346) {
      doc.addPage();
      y = 13;
    }
  }
  function measure(t) {
    return runs(t).reduce((s, r) => s + doc.font(face(r)).widthOfString(r), 0);
  }
  function line(t, size = 10) {
    doc.fontSize(size);
    function draw(s) {
      room(size + 5);
      let x = 12;
      for (const r of runs(s)) {
        doc.font(face(r)).text(r, x, y, { lineBreak: false });
        x += doc.widthOfString(r);
      }
      y += size + 5;
    }
    let out = "";
    for (const word of t.split(/\s+/)) {
      const next = out ? out + " " + word : word;
      if (measure(next) <= width) {
        out = next;
        continue;
      }
      if (out) draw(out);
      out = "";
      for (const ch of new Intl.Segmenter(undefined, {
        granularity: "grapheme",
      }).segment(word)) {
        if (out && measure(out + ch.segment) > width) {
          draw(out);
          out = "";
        }
        out += ch.segment;
      }
    }
    if (out) draw(out);
  }
  function rule() {
    room(10);
    doc
      .moveTo(12, y + 3)
      .lineTo(204, y + 3)
      .strokeColor("#bbbbbb")
      .stroke();
    y += 10;
  }
  p.header.forEach((t) => line(t, 11));
  rule();
  p.items.forEach((t) => {
    line(t);
    y += 3;
  });
  p.notes.forEach((t) => line(t));
  room(81);
  rule();
  p.summary.forEach((t) => line(t));
  rule();
  line(p.end);
  doc.end();
}

export function priceList(site, products, categories, res) {
  const doc = new PDFDocument({ size: "A4", margin: 38, bufferPages: true });
  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": 'attachment; filename="wholesale-price-list.pdf"',
  });
  doc.pipe(res);
  doc
    .fontSize(23)
    .fillColor(site.presentation?.primary || "#183c48")
    .text(site.name);
  doc
    .fontSize(15)
    .fillColor(site.presentation?.secondary || "#183c48")
    .text("Wholesale price list");
  doc
    .fontSize(10)
    .fillColor("#555")
    .text(
      "Rates in INR per piece. Availability and final order are subject to branch confirmation.",
    );
  doc.moveDown();
  for (const product of products) {
    if (doc.y > 680) doc.addPage();
    doc
      .fontSize(13)
      .fillColor(site.presentation?.primary || "#183c48")
      .text(product.name + "  •  " + product.sku);
    doc
      .fontSize(10)
      .fillColor("#555")
      .text(categories.find((c) => c.id === product.categoryId)?.name || "");
    for (const v of product.variants) {
      const options = optionDetails(product, v)
        .map((o) => o.label + ": " + o.value)
        .join(" / ");
      doc
        .fontSize(10)
        .fillColor("#222")
        .text(
          (options ? options + "  |  " : "") +
            "INR " +
            v.price +
            "  |  " +
            (site.presentation?.showStockStatus === false
              ? ""
              : v.stock
                ? "In stock"
                : "Out of stock") +
            ((v.tiers || []).length
              ? "  |  " +
                v.tiers
                  .map((t) => t.minQty + "+ pcs: INR " + t.price)
                  .join(", ")
              : ""),
        );
    }
    doc.moveDown(0.5);
  }
  if (!products.length) doc.fontSize(12).text("No active products.");
  doc.end();
}
