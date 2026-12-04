import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "admin_session";
export const MAX_AGE = 60 * 60 * 8;

export const isConfigured = () =>
  !!process.env.DATABASE_URL && !!process.env.ADMIN_PASSWORD && (process.env.SESSION_SECRET || "").length >= 32;

// Password ikut menjadi kunci: mengganti password membatalkan semua sesi lama.
const sign = (data) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(data).digest("base64url");

const equal = (a, b) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const checkPassword = (input) => isConfigured() && equal(String(input), process.env.ADMIN_PASSWORD);

export function createToken() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return `${exp}.${sign(exp)}`;
}

export async function isAdmin() {
  if (!isConfigured()) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value || "").split(".");
  return !!sig && equal(sig, sign(exp)) && Number(exp) > Date.now();
}

/** Tolak permintaan dari domain lain (perlindungan CSRF). */
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function guard(request) {
  if (!sameOrigin(request)) return Response.json({ error: "Asal permintaan ditolak." }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: "Sesi berakhir. Silakan masuk lagi." }, { status: 401 });
  return null;
}
