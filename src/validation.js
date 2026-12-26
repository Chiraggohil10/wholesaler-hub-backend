import { z } from "zod";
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
const variant = z.object({
  id,
  size: short,
  colour: short,
  price: z
    .number()
    .min(0.01)
    .max(1000000)
    .refine(
      (p) => Math.abs(p * 100 - Math.round(p * 100)) < 0.00001,
      "Use at most two decimal places.",
    ),
  stock: count,
});
export const schemas = {
  products: z
    .object({
      name: short,
      sku: short,
      categoryId: id,
      description: paragraph,
      fabric: short,
      images: z.array(image).min(1).max(8),
      video: url,
      active: z.boolean(),
      variants: z.array(variant).min(1).max(300),
    })
    .superRefine((p, ctx) => {
      if (
        new Set(p.variants.map((v) => v.id)).size !== p.variants.length ||
        new Set(
          p.variants.map((v) =>
            JSON.stringify([v.size.toLowerCase(), v.colour.toLowerCase()]),
          ),
        ).size !== p.variants.length
      )
        ctx.addIssue({
          code: "custom",
          message: "Each size and colour combination must be unique.",
        });
    }),
  categories: z.object({ name: short }),
  branches: z.object({
    name: short,
    address: short,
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
    logo: z.union([image, z.literal("")]),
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
    heroButton: short,
    collectionTitle: short,
    collectionIntro: paragraph,
    aboutTitle: short,
    about: paragraph,
    footer: short,
    sections: z.array(z.object({ title: short, body: paragraph })).max(60),
    links: z
      .array(z.object({ label: short, url: url.refine(Boolean) }))
      .max(60),
  }),
};
export const checkout = z.object({
  name: short,
  branchId: id,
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
