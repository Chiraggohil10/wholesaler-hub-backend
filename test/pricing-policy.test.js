import test from "node:test";
import assert from "node:assert/strict";
import { unitRate, validQuantity, minOrderPaise } from "../src/pricing.js";
import {
  canSeePrices,
  cartEnabled,
  publicProduct,
  publicBill,
} from "../src/site-policy.js";
import { whatsapp } from "../src/bill.js";
test("slabs select integer paise at exact thresholds", () => {
  const v = {
    price: 80.5,
    tiers: [
      { minQty: 6, price: 75.25 },
      { minQty: 12, price: 69 },
    ],
  };
  assert.equal(unitRate(v, 5), 8050);
  assert.equal(unitRate(v, 6), 7525);
  assert.equal(unitRate(v, 12), 6900);
  assert.equal(
    minOrderPaise({ presentation: { minimumOrderValue: 121.25 } }),
    12125,
  );
  assert.equal(
    validQuantity({ minimumQuantity: 6, quantityStep: 6 }, 12),
    true,
  );
  assert.equal(
    validQuantity({ minimumQuantity: 6, quantityStep: 6 }, 7),
    false,
  );
  assert.equal(validQuantity({}, 10001), false);
});
test("anonymous catalog redacts actual prices and price slabs", () => {
  const site = {
    presentation: {
      showPricesOnlyAfterLogin: true,
      enableCartAndCheckout: false,
    },
  };
  const p = {
    mrp: 100,
    variants: [
      { id: "a", price: 60, tiers: [{ minQty: 6, price: 50 }], stock: 10 },
    ],
  };
  assert.equal(canSeePrices(site, null), false);
  assert.equal(canSeePrices(site, {}), true);
  assert.equal(cartEnabled(site), false);
  const visible = publicProduct(p, site, null);
  assert.equal(visible.variants[0].price, null);
  assert.equal(visible.variants[0].tiers, undefined);
  assert.equal(visible.mrp, undefined);
  assert.equal(publicProduct(p, site, {}).variants[0].price, 60);
});
test("hidden price order receipt cannot leak rates or balance", () => {
  const bill = publicBill(
    {
      business: "Demo",
      name: "Buyer",
      stamp: "Today",
      total: 6000,
      balance: 300,
      payable: 6300,
      lines: [{ name: "Item", qty: 2, rate: 3000, total: 6000 }],
    },
    { presentation: { showPrices: false } },
  );
  assert.equal(bill.total, undefined);
  assert.equal(bill.lines[0].rate, undefined);
  assert.doesNotMatch(whatsapp(bill), /₹|BILL TOTAL|NET PAYABLE/);
  assert.match(whatsapp(bill), /2 pcs/);
});
