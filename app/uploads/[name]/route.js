import sharp from "sharp";
import { query } from "@/lib/db";
import { WIDTHS } from "@/lib/img";

export async function GET(request, { params }) {
  const { name } = await params;
  if (!/^[a-f0-9-]{36}\.webp$/.test(name)) return new Response("Not found", { status: 404 });
  const { rows } = await query("SELECT data FROM photos WHERE name = $1", [name]);
  if (!rows.length) return new Response("Not found", { status: 404 });
  let body = rows[0].data;
  // ?w=800 mengecilkan foto saat diminta. Hanya ukuran yang terdaftar yang dilayani.
  const w = Number(new URL(request.url).searchParams.get("w"));
  if (WIDTHS.includes(w)) {
    try {
      body = await sharp(body).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    } catch (e) {
      console.error(e);
    }
  }
  // Nama file unik dan isinya tidak pernah berubah, jadi boleh di-cache lama.
  return new Response(body, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
