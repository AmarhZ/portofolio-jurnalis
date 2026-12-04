import { db, locked } from "./db";

/** Maksimal `limit` percobaan per `minutes` menit. Dicatat di database agar berlaku di semua server. */
export async function allow(key, limit, minutes) {
  return locked(await db(), `rate:${key}`, async (c) => {
    await c.query("DELETE FROM rate_hits WHERE created_at < now() - interval '1 hour'");
    const { rows } = await c.query(
      "SELECT count(*)::int AS n FROM rate_hits WHERE key = $1 AND created_at > now() - make_interval(mins => $2)",
      [key, minutes],
    );
    if (rows[0].n >= limit) return false;
    await c.query("INSERT INTO rate_hits (key) VALUES ($1)", [key]);
    return true;
  });
}

export const clientIp = (req) =>
  req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
