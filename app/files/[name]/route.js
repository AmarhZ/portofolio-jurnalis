import { query } from "@/lib/db";

export async function GET(_request, { params }) {
  const { name } = await params;
  if (!/^[a-f0-9-]{36}\.pdf$/.test(name)) return new Response("Not found", { status: 404 });
  const { rows } = await query("SELECT filename, data FROM files WHERE name = $1", [name]);
  if (!rows.length) return new Response("Not found", { status: 404 });
  return new Response(rows[0].data, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(rows[0].filename)}`,
      "Content-Security-Policy": "sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
