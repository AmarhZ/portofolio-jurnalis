import { query } from "@/lib/db";

export async function GET(_request, { params }) {
  const { name } = await params;
  if (!/^[a-f0-9-]{36}\.webp$/.test(name)) return new Response("Not found", { status: 404 });
  const { rows } = await query("SELECT data FROM photos WHERE name = $1", [name]);
  if (!rows.length) return new Response("Not found", { status: 404 });
  // Nama file unik dan isinya tidak pernah berubah, jadi boleh di-cache lama (menghemat kuota database).
  return new Response(rows[0].data, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
