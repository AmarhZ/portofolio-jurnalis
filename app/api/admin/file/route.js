import { randomUUID } from "node:crypto";
import { guard } from "@/lib/auth";
import { query } from "@/lib/db";

const MAX = 4 * 1024 * 1024; // batas body unggahan hosting serverless sekitar 4,5 MB
const fail = (error, status = 400) => Response.json({ error }, { status });

export async function POST(request) {
  const denied = await guard(request);
  if (denied) return denied;
  if (Number(request.headers.get("content-length")) > MAX + 100_000) return fail("Ukuran PDF maksimal 4 MB.", 413);
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!file || typeof file === "string") return fail("Tidak ada file.");
  if (file.size > MAX) return fail("Ukuran PDF maksimal 4 MB.", 413);
  const data = Buffer.from(await file.arrayBuffer());
  if (data.subarray(0, 5).toString("latin1") !== "%PDF-") return fail("File harus berformat PDF.");
  const base = String(file.name || "").replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N} ._-]+/gu, "").trim().slice(0, 80);
  const name = `${randomUUID()}.pdf`;
  try {
    await query("INSERT INTO files (name, filename, data) VALUES ($1, $2, $3)", [name, `${base || "dokumen"}.pdf`, data]);
  } catch (e) {
    console.error(e);
    return fail("Gagal menyimpan file ke database.", 500);
  }
  return Response.json({ url: `/files/${name}` });
}
