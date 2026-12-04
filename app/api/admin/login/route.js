import { cookies } from "next/headers";
import { COOKIE, MAX_AGE, checkPassword, createToken, isConfigured, sameOrigin } from "@/lib/auth";
import { allow, clientIp } from "@/lib/rate";

const fail = (error, status) => Response.json({ error }, { status });

export async function POST(request) {
  if (!sameOrigin(request)) return fail("Asal permintaan ditolak.", 403);
  if (!isConfigured()) return fail("Isi DATABASE_URL, ADMIN_PASSWORD, dan SESSION_SECRET (min. 32 karakter).", 500);
  // Batas global juga dipakai karena header IP bisa dipalsukan.
  if (!(await allow(`login:${clientIp(request)}`, 8, 15)) || !(await allow("login:all", 50, 15)))
    return fail("Terlalu banyak percobaan. Coba lagi dalam 15 menit.", 429);
  const body = await request.json().catch(() => ({}));
  if (!checkPassword(body.password || "")) return fail("Password salah.", 401);
  const https = (request.headers.get("x-forwarded-proto") || new URL(request.url).protocol).startsWith("https");
  (await cookies()).set(COOKIE, createToken(), { httpOnly: true, sameSite: "strict", secure: https, path: "/", maxAge: MAX_AGE });
  return Response.json({ ok: true });
}
