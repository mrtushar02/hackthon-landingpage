/** Client-side helper to read and compress uploaded images (PNG/JPG/WebP/GIF/SVG) for database storage. */

const MAX_RAW_FILE_BYTES = 8 * 1024 * 1024;
const MAX_ENCODED_CHARS = 420_000;

export async function readUploadedImageFile(
  file: File,
  options: { maxDim?: number; preferPng?: boolean } = {}
): Promise<string> {
  const maxDim = options.maxDim ?? 720;
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error("Image file must be under 8 MB.");
  }

  const lower = file.name.toLowerCase();
  const isSvg = file.type === "image/svg+xml" || lower.endsWith(".svg");
  if (isSvg) {
    const rawText = await file.text();
    const cleaned = rawText
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    const bytes = new TextEncoder().encode(cleaned);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    const dataUrl = `data:image/svg+xml;base64,${btoa(binary)}`;
    if (dataUrl.length > MAX_ENCODED_CHARS) {
      throw new Error("SVG exceeds size limit (max ~300 KB).");
    }
    return dataUrl;
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(rawDataUrl)) {
    throw new Error("Unsupported format — upload PNG, JPG, WebP, GIF, or SVG.");
  }

  if (rawDataUrl.length <= 160_000) return rawDataUrl;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Invalid image file."));
    el.src = rawDataUrl;
  });

  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return rawDataUrl;
  ctx.drawImage(img, 0, 0, w, h);

  const output = options.preferPng
    ? canvas.toDataURL("image/png")
    : canvas.toDataURL("image/webp", 0.86);

  if (output.length > MAX_ENCODED_CHARS) {
    const smaller = canvas.toDataURL("image/jpeg", 0.78);
    if (smaller.length > MAX_ENCODED_CHARS) {
      throw new Error("Processed image is still too large — try a smaller file.");
    }
    return smaller;
  }
  return output;
}

export function isSafeMediaUrl(value: unknown, maxLen = 450_000): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLen) return false;
  return (
    /^https?:\/\//i.test(trimmed) ||
    /^\/[a-zA-Z0-9/_\-.% ()]+$/.test(trimmed) ||
    /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)
  );
}
