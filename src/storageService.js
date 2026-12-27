import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { mkdir, access } from "node:fs/promises";
import { resolve, basename } from "node:path";
import { fail } from "./store.js";
export const uploadDir = resolve(process.env.UPLOAD_DIR || "uploads");
await mkdir(uploadDir, { recursive: true });
export async function saveImage(buffer) {
  const file = randomUUID() + ".webp";
  try {
    await sharp(buffer, { limitInputPixels: 32000000 })
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toFile(resolve(uploadDir, file));
  } catch {
    fail(400, "Choose a supported image up to 8 MB and 32 megapixels.");
  }
  return "/media/" + file;
}
export async function validateImages(paths) {
  for (const path of paths) {
    try {
      await access(resolve(uploadDir, basename(path)));
    } catch {
      try {
        await access(resolve("media", basename(path)));
      } catch {
        fail(400, "Upload the image before saving.");
      }
    }
  }
}
