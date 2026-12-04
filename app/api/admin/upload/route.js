import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { guard } from "@/lib/auth";
import { query } from "@/lib/db";

const MAX = 20 * 1024 * 1024;
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(request) {
  const denied = await guard(request);
  if (denied) return denied;
  if (Number(request.headers.get("content-length")) > MAX + 100_000) return fail("Ukuran foto maksimal 20 MB.", 413);
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!file || typeof file === "string") return fail("Tidak ada file.");
  if (file.size > MAX) return fail("Ukuran foto maksimal 20 MB.", 413);
  let output;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()));
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp", "tiff", "gif", "heif"].includes(format)) throw new Error("format");
    // Diperkecil ke 2400px dan metadata EXIF (termasuk lokasi GPS) dibuang.
    output = await image.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 }).toBuffer();
  } catch {
    return fail("File bukan foto yang didukung. Gunakan JPG, PNG, atau WebP.");
  }
  const name = `${randomUUID()}.webp`;
  try {
    await query("INSERT INTO photos (name, data) VALUES ($1, $2)", [name, output]);
  } catch (e) {
    console.error(e);
    return fail("Gagal menyimpan foto ke database. Periksa koneksi atau kuota Neon.", 500);
  }
  return Response.json({ url: `/uploads/${name}` });
}
