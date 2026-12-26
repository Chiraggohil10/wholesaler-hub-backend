import test from "node:test";
import assert from "node:assert/strict";
import { settings, products, categories, branches } from "../src/seed.js";
import { schemas } from "../src/validation.js";
import { sections, upgradeSettings } from "../src/content.js";
test("all reference sections and translations pass settings validation", () => {
  const result = schemas.settings.parse(settings);
  assert.equal(result.sections.length, 12);
  for (const section of sections) {
    for (const language of ["gu", "hi"]) {
      for (const value of [
        section.title,
        section.body,
        ...section.cards.flatMap((c) => [c.body, ...(c.items || [])]),
      ]) {
        assert.ok(
          result.translations[language].some(
            (t) => t.source === value && t.text.length > 0,
          ),
          language + ": " + value,
        );
      }
    }
  }
  assert.deepEqual(
    result.sections
      .find((s) => s.key === "seller-services")
      .cards.map((c) => c.price),
    [1200, 1500, 1500, 1200],
  );
});
test("content upgrade is idempotent and preserves admin custom settings", () => {
  const custom = {
    ...settings,
    contentVersion: undefined,
    sections: [{ key: "custom", title: "Custom", body: "Keep me" }],
    links: [{ label: "Custom", url: "https://example.com" }],
  };
  const result = upgradeSettings(custom);
  assert.ok(result.sections.some((s) => s.key === "custom"));
  assert.deepEqual(result.links, custom.links);
  assert.deepEqual(upgradeSettings(result), result);
});
test("localized records retain dynamic variant identifiers and pass validation", () => {
  for (const [kind, records] of Object.entries({
    products,
    categories,
    branches,
  })) {
    for (const record of records) {
      const parsed = schemas[kind].parse(record);
      assert.ok(parsed.translations.gu.some((t) => t.source === record.name));
      assert.ok(parsed.translations.hi.some((t) => t.source === record.name));
      if (kind === "products")
        assert.deepEqual(
          parsed.variants.map((v) => v.id),
          record.variants.map((v) => v.id),
        );
    }
  }
});
