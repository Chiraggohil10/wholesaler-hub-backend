import test from "node:test";
import assert from "node:assert/strict";
import { schemas } from "../src/validation.js";
import { products } from "../src/seed.js";
import { optionDetails, billOptions } from "../src/product-options.js";
import { whatsapp } from "../src/bill.js";

test("legacy stock and bill formatting survive option migration", () => {
  const p = schemas.products.parse(products[0]);
  assert.deepEqual(
    p.optionFields.map((f) => f.label),
    ["Size", "Colour"],
  );
  assert.equal(p.variants[0].stock, products[0].variants[0].stock);
  assert.equal(p.variants[0].id, products[0].variants[0].id);
  assert.equal(
    billOptions({ optionDetails: optionDetails(p, p.variants[0]) }),
    "28-Multicolor",
  );
});

const custom = {
  ...products[0],
  fabric: "",
  optionFields: [
    { id: "pack", label: "Pack Size" },
    { id: "pattern", label: "Pattern" },
  ],
  specifications: [{ label: "Wash care", value: "Hand wash" }],
  variants: [
    {
      id: "pack-3",
      price: 75,
      stock: 5,
      options: [
        { fieldId: "pack", value: "3 pcs" },
        { fieldId: "pattern", value: "Striped" },
      ],
    },
    {
      id: "pack-6",
      price: 135,
      stock: 2,
      options: [
        { fieldId: "pattern", value: "Striped" },
        { fieldId: "pack", value: "6 pcs" },
      ],
    },
  ],
};
test("custom option combinations preserve stock and appear in order bills", () => {
  const p = schemas.products.parse(custom),
    variant = p.variants[1];
  assert.equal(variant.stock, 2);
  const details = optionDetails(p, variant);
  assert.equal(
    billOptions({ optionDetails: details }),
    "Pack Size: 6 pcs | Pattern: Striped",
  );
  assert.match(
    whatsapp({
      business: "Demo",
      name: "Retailer",
      stamp: "1/1/26",
      total: 13500,
      balance: 0,
      payable: 13500,
      lines: [
        {
          name: "Demo Product",
          optionDetails: details,
          qty: 1,
          rate: 13500,
          total: 13500,
        },
      ],
    }),
    /PACK SIZE: 6 PCS \| PATTERN: STRIPED/,
  );
  assert.equal(p.specifications[0].value, "Hand wash");
});
test("duplicate, incomplete or unknown combinations are rejected", () => {
  assert.equal(
    schemas.products.safeParse({
      ...custom,
      variants: [custom.variants[0], { ...custom.variants[0], id: "other" }],
    }).success,
    false,
  );
  assert.equal(
    schemas.products.safeParse({
      ...custom,
      variants: [
        {
          ...custom.variants[0],
          options: [{ fieldId: "pack", value: "3 pcs" }],
        },
      ],
    }).success,
    false,
  );
  assert.equal(
    schemas.products.safeParse({
      ...custom,
      variants: [
        {
          ...custom.variants[0],
          options: [
            { fieldId: "pack", value: "3 pcs" },
            { fieldId: "wrong", value: "Blue" },
          ],
        },
      ],
    }).success,
    false,
  );
  assert.equal(
    schemas.products.safeParse({
      ...custom,
      optionFields: [
        { id: "pack", label: "Pack" },
        { id: "pattern", label: "pack" },
      ],
    }).success,
    false,
  );
});
test("products without selectable fields can use one standard variant", () => {
  const p = schemas.products.parse({
    ...custom,
    optionFields: [],
    variants: [{ id: "standard", options: [], price: 50, stock: 7 }],
  });
  assert.deepEqual(optionDetails(p, p.variants[0]), []);
  assert.equal(billOptions({ optionDetails: [] }), "");
});
