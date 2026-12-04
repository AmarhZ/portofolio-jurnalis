import { guard } from "@/lib/auth";
import { saveContent } from "@/lib/content";

export async function PUT(request) {
  const denied = await guard(request);
  if (denied) return denied;
  try {
    const content = await saveContent(await request.json());
    return Response.json({ content });
  } catch (e) {
    console.error(e);
    const known = e.message === "Format konten tidak valid.";
    return Response.json({ error: known ? e.message : "Gagal menyimpan ke database. Coba lagi." }, { status: known ? 400 : 500 });
  }
}
