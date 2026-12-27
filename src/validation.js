import { z } from "zod";
import { normalizeProduct } from "./product-options.js";
const short = z.string().trim().min(1).max(120);
const paragraph = z.string().trim().max(2400);
const url = z
  .string()
  .max(1000)
  .refine((v) => {
    if (!v) return true;
    try {
      return ["https:", "http:"].includes(new URL(v).protocol);
    } catch {
      return false;
    }
  }, "Enter an http(s) URL.");
const image = z.string().regex(/^\/media\/[a-zA-Z0-9_-]+\.webp$/);
export const id = z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
export const count = z.number().int().min(0).max(1000000);
const translations = z
  .object({
    gu: z
      .array(z.object({ source: paragraph.min(1), text: paragraph.min(1) }))
      .max(1500),
    hi: z
      .array(z.object({ source: paragraph.min(1), text: paragraph.min(1) }))
      .max(1500),
  })
  .optional();
const variant = z.object({
  id,
  size: z.string().trim().max(120).optional(),
  colour: z.string().trim().max(120).optional(),
  options: z
    .array(z.object({ fieldId: id, value: short }))
    .max(10)
    .optional(),
  price: z
    .number()
    .min(0.01)
    .max(1000000)
    .refine(
      (p) => Math.abs(p * 100 - Math.round(p * 100)) < 0.00001,
      "Use at most two decimal places.",
    ),
  tiers: z
    .array(
      z.object({
        minQty: z.number().int().min(2).max(10000),
        price: z
          .number()
          .min(0.01)
          .max(1000000)
          .refine((p) => Math.abs(p * 100 - Math.round(p * 100)) < 0.00001),
      }),
    )
    .max(8)
    .optional(),
  stock: count,
});
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const presentationSchema = z.object({
  primary: color,
  accent: color,
  surface: color,
  showHero: z.boolean(),
  showAnnouncement: z.boolean(),
  showBranchBar: z.boolean(),
  showAbout: z.boolean(),
  showPriceList: z.boolean(),
  showWishlist: z.boolean(),
  showBillPdf: z.boolean(),
  orderMode: z.enum(["whatsapp", "website", "both"]),
  defaultLanguage: z.enum(["gu", "en", "hi"]),
  minimumOrderValue: z
    .number()
    .min(0)
    .max(10000000)
    .refine((p) => Math.abs(p * 100 - Math.round(p * 100)) < 0.00001)
    .optional(),
  showQuickOrder: z.boolean().optional(),
  showStockQuantity: z.boolean().optional(),
  showPrices: z.boolean().optional(),
  showPricesOnlyAfterLogin: z.boolean().optional(),
  showStockStatus: z.boolean().optional(),
  enableCartAndCheckout: z.boolean().optional(),
  enableMeeshoFlipkartLinks: z.boolean().optional(),
  secondary: color.optional(),
  background: color.optional(),
  defaultWhatsAppNumber: z
    .string()
    .regex(/^(?:[1-9]\d{7,14})?$/)
    .optional(),
});
export const schemas = {
  products: z
    .object({
      translations,
      name: short,
      sku: short,
      categoryId: id,
      subcategoryId: id.optional(),
      mrp: z.number().positive().max(1000000).optional(),
      marketplaceLinks: z
        .array(z.object({ label: short, url: url.refine(Boolean) }))
        .max(5)
        .optional(),

      description: paragraph,
      fabric: z.string().trim().max(120),
      optionFields: z
        .array(z.object({ id, label: short }))
        .max(10)
        .optional(),
      specifications: z
        .array(z.object({ label: short, value: paragraph.min(1) }))
        .max(40)
        .optional(),
      images: z.array(image).min(1).max(8),
      video: url,
      active: z.boolean(),
      minimumQuantity: z.number().int().min(1).max(10000).optional(),
      quantityStep: z.number().int().min(1).max(10000).optional(),
      variants: z.array(variant).min(1).max(300),
    })
    .superRefine((p, ctx) => {
      const add = (message) => ctx.addIssue({ code: "custom", message });
      const fields = p.optionFields;
      if (fields) {
        if (
          new Set(fields.map((f) => f.id)).size !== fields.length ||
          new Set(fields.map((f) => f.label.toLowerCase())).size !==
            fields.length
        )
          add("Option field names and identifiers must be unique.");
        for (const v of p.variants) {
          const options = v.options;
          if (
            !options ||
            options.length !== fields.length ||
            new Set(options.map((o) => o.fieldId)).size !== fields.length ||
            fields.some((f) => !options.some((o) => o.fieldId === f.id))
          )
            add("Every variant must have a value for every option field.");
        }
      } else if (
        p.variants.some((v) => !v.size || !v.colour || v.options !== undefined)
      ) {
        add(
          "Legacy variants require size and colour. For custom variants, provide option fields.",
        );
      }
      for (const v of p.variants) {
        let previousPrice = v.price,
          previousQty = 1;
        for (const tier of v.tiers || []) {
          if (tier.minQty <= previousQty || tier.price > previousPrice)
            add(
              "Price slabs must have increasing quantities and non-increasing unit prices.",
            );
          previousPrice = tier.price;
          previousQty = tier.minQty;
        }
      }
      const normalized = normalizeProduct(p);
      const keys = normalized.variants.map((v) =>
        JSON.stringify(v.options.map((o) => o.value.toLowerCase())),
      );
      if (
        new Set(p.variants.map((v) => v.id)).size !== p.variants.length ||
        new Set(keys).size !== keys.length
      )
        add("Each variant combination must be unique.");
      const specs = p.specifications ?? [];
      if (
        new Set(specs.map((f) => f.label.toLowerCase())).size !== specs.length
      )
        add("Product information field names must be unique.");
    })
    .transform(normalizeProduct),
  categories: z.object({
    name: short,
    translations,
    active: z.boolean().optional(),
    image: z.union([image, z.literal("")]).optional(),
    parentId: id.optional(),
  }),
  branches: z.object({
    name: short,
    translations,
    address: paragraph.min(1),
    designation: z.string().trim().max(120).optional(),
    rating: z.number().min(0).max(5).optional(),
    reviewCount: count.optional(),
    hours: short,
    whatsapp: z
      .string()
      .regex(
        /^[1-9]\d{7,14}$/,
        "Use a full international WhatsApp number, digits only.",
      ),
    map: url,
  }),
  settings: z.object({
    presentation: presentationSchema.optional(),
    translations,
    contentVersion: z.literal(2).optional(),
    logo: z.union([image, z.literal("")]),
    favicon: z.union([image, z.literal("")]).optional(),
    supportPhone: z.string().max(30).optional(),
    supportEmail: z.union([z.email(), z.literal("")]).optional(),
    address: paragraph.optional(),
    map: url.optional(),

    catalogueLabel: short,
    studioLabel: short,
    branchesLabel: short,
    name: short,
    tagline: short,
    announcement: short,
    location: short,
    heroKicker: short,
    heroTitle: short,
    heroAccent: short,
    heroBody: paragraph,
    heroImage: image,
    heroSlides: z
      .array(z.object({ image, url: url.optional(), label: short.optional() }))
      .max(5)
      .optional(),
    trustBadges: z.array(short).max(6).optional(),
    heroButton: short,
    collectionTitle: short,
    collectionIntro: paragraph,
    aboutTitle: short,
    about: paragraph,
    footer: short,
    sections: z
      .array(
        z.object({
          key: id.optional(),
          enabled: z.boolean().optional(),
          showInHome: z.boolean().optional(),
          showInNav: z.boolean().optional(),
          showPrices: z.boolean().optional(),
          title: short,
          body: paragraph,
          cards: z
            .array(
              z.object({
                enabled: z.boolean().optional(),
                title: short,
                body: paragraph,
                items: z.array(paragraph).max(30).optional(),
                price: z.number().nonnegative().max(1000000).optional(),
                url: url.optional(),
              }),
            )
            .max(40)
            .optional(),
        }),
      )
      .max(60),
    links: z
      .array(
        z.object({
          label: short,
          url: url.refine(Boolean),
          enabled: z.boolean().optional(),
        }),
      )
      .max(60),
  }),
};
export const checkout = z.object({
  name: short,
  branchId: id,
  note: z.string().trim().max(500).optional(),
  purchaseRef: z.string().trim().max(80).optional(),
  expected: z
    .object({
      total: z.number().int().nonnegative(),
      balance: z.number().int().nonnegative(),
      whatsapp: z.string().regex(/^[1-9]\d{7,14}$/),
    })
    .optional(),
  items: z
    .array(
      z.object({
        productId: id,
        variantId: id,
        qty: z.number().int().min(1).max(10000),
      }),
    )
    .min(1)
    .max(150),
});
