import test from "node:test";
import assert from "node:assert/strict";
import { canTransition, stockDirection } from "../src/order-status.js";
import { schemas } from "../src/validation.js";
import { settings } from "../src/seed.js";
test("pickup lifecycle reserves stock once, completes without duplicate deduction", () => {
  for (const [from, to, delta] of [
    ["Requested", "Confirmed", -1],
    ["Confirmed", "Ready for pickup", 0],
    ["Ready for pickup", "Completed", 0],
    ["Confirmed", "Cancelled", 1],
    ["Ready for pickup", "Cancelled", 1],
    ["Requested", "Cancelled", 0],
    ["Confirmed", "Confirmed", 0],
  ]) {
    assert.ok(canTransition(from, to));
    assert.equal(stockDirection(from, to), delta);
  }
  assert.equal(canTransition("Requested", "Completed"), false);
  assert.equal(canTransition("Completed", "Cancelled"), false);
});
test("site visibility and theme config validate and hidden service cards retain price", () => {
  const s = {
    ...settings,
    presentation: {
      ...settings.presentation,
      orderMode: "both",
      showWishlist: false,
    },
    sections: settings.sections.map((x) =>
      x.key === "seller-services"
        ? {
            ...x,
            showPrices: false,
            cards: x.cards.map((c) => ({ ...c, enabled: false })),
          }
        : x,
    ),
  };
  const out = schemas.settings.parse(s);
  assert.equal(out.presentation.orderMode, "both");
  assert.equal(out.presentation.showWishlist, false);
  assert.equal(
    out.sections.find((x) => x.key === "seller-services").showPrices,
    false,
  );
  assert.throws(() =>
    schemas.settings.parse({
      ...s,
      presentation: { ...s.presentation, primary: "javascript:bad" },
    }),
  );
});
