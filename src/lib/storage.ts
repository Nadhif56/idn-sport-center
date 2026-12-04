import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export async function saveFile(file: File) {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  if (file.size > 3 * 1024 * 1024) throw new Error("Ukuran gambar maksimal 3 MB.");

  const extension = path.extname(file.name).toLowerCase().replace(/[^.a-z0]/g, "");
  const safeExtension = [".jpg", ".jpeg", ".png", ".webp"].includes(extension) ? extension : ".jpg";
  const filename = `${randomUUID()}${safeExtension}`;
  const directory = path.join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${filename}`;
}

export async function deleteFile(filePath: string) {
  if (!filePath.startsWith("/uploads/")) return;
  await unlink(path.join(process.cwd(), "public", filePath)).catch(() => undefined);
}
