/**
 * One-shot asset diet — INNOVATEX 6.0.
 *
 * 1. Every photo in public/images/*.png  → .webp (max 1600px wide, q80) + PNG removed.
 *    Existing code references /images/*.png (including the untouched hero), so a
 *    beforeFiles rewrite in next.config maps those URLs to the .webp files.
 * 2. Brand PNGs (butterfly mark, wordmark) are quantized IN PLACE — code keeps
 *    referencing the same path.
 * 3. Unused protagonist.png is deleted.
 */
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const IMAGES = "public/images";
const BRAND = "public/brand";

async function toWebp(file) {
  const src = path.join(IMAGES, file);
  const dest = path.join(IMAGES, file.replace(/\.png$/i, ".webp"));
  const meta = await sharp(src).metadata();
  const pipe = sharp(src).resize({
    width: Math.min(meta.width ?? 1600, 1600),
    withoutEnlargement: true,
  });
  await pipe.webp({ quality: 80, effort: 4 }).toFile(dest);
  fs.unlinkSync(src);
  const kb = Math.round(fs.statSync(dest).size / 1024);
  console.log(`${file} → ${path.basename(dest)} ${kb}KB`);
}

async function quantizePng(file, maxWidth) {
  const src = path.join(BRAND, file);
  const tmp = src + ".tmp.png";
  const meta = await sharp(src).metadata();
  await sharp(src)
    .resize({ width: Math.min(meta.width ?? maxWidth, maxWidth), withoutEnlargement: true })
    .png({ palette: true, quality: 90, compressionLevel: 9, effort: 8 })
    .toFile(tmp);
  fs.renameSync(tmp, src);
  console.log(`${file} quantized in place ${Math.round(fs.statSync(src).size / 1024)}KB`);
}

const photos = fs.readdirSync(IMAGES).filter((f) => f.toLowerCase().endsWith(".png"));
for (const f of photos) await toWebp(f);
await quantizePng("butterfly-x.png", 512);
await quantizePng("innovatex-neon.png", 1024);

const protagonist = path.join(BRAND, "protagonist.png");
if (fs.existsSync(protagonist)) fs.unlinkSync(protagonist);

const total = ["public/images", "public/brand"].reduce(
  (sum, dir) =>
    sum +
    fs
      .readdirSync(dir)
      .reduce((s, f) => s + fs.statSync(path.join(dir, f)).size, 0),
  0
);
console.log(`TOTAL public assets: ${Math.round(total / 1024)}KB`);
