import { randomUUID } from "node:crypto";
import { addMessage } from "@/lib/content";
import { allow, clientIp } from "@/lib/rate";
import { sameOrigin } from "@/lib/auth";

const fail = (error, status = 400) => Response.json({ error }, { status });
const clean = (v, max) => String(v ?? "").trim().slice(0, max);

export async function POST(request) {
  if (!sameOrigin(request)) return fail("Asal permintaan ditolak.", 403);
  if (!(await allow(`msg:${clientIp(request)}`, 5, 10)) || !(await allow("msg:all", 60, 10)))
    return fail("Terlalu banyak pesan. Coba lagi beberapa menit lagi.", 429);
  const body = await request.json().catch(() => null);
  if (!body) return fail("Data tidak valid.");
  if (body.website) return Response.json({ ok: true }); // jebakan bot
  const msg = {
    id: randomUUID(),
    name: clean(body.name, 100), email: clean(body.email, 200),
    subject: clean(body.subject, 150), message: clean(body.message, 5000),
  };
  if (!msg.name || !msg.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msg.email))
    return fail("Lengkapi nama, email yang valid, dan pesan.");
  await addMessage(msg);
  return Response.json({ ok: true });
}
