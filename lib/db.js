import pg from "pg";
import { attachDatabasePool } from "@vercel/functions";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS site_content (
  id int PRIMARY KEY CHECK (id = 1),
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL
);
CREATE TABLE IF NOT EXISTS photos (
  name text PRIMARY KEY,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS files (
  name text PRIMARY KEY,
  filename text NOT NULL,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS rate_hits (
  key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_hits_key ON rate_hits (key, created_at);
`;

// Disimpan di globalThis agar mode dev tidak membuat pool baru setiap kali file berubah.
const store = (globalThis.__db ??= {});

function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi. Salin connection string dari Neon ke .env.local.");
  const pool = new pg.Pool({
    // verify-full: sertifikat Neon diperiksa penuh.
    connectionString: url.replace("sslmode=require", "sslmode=verify-full"),
    max: 5,
    idleTimeoutMillis: 5000,
    connectionTimeoutMillis: 15000, // beri waktu bila Neon baru "bangun"
  });
  pool.on("error", (e) => console.error("Koneksi database terputus:", e.message));
  if (process.env.VERCEL) attachDatabasePool(pool);
  return pool;
}

/** Menjalankan fn dalam satu transaksi dengan kunci bernama. */
export async function locked(pool, key, fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [key]);
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** Pool siap pakai. Tabel dibuat otomatis saat pertama kali dipakai. */
export async function db() {
  store.pool ??= createPool();
  store.ready ??= locked(store.pool, "schema", (c) => c.query(SCHEMA)).catch((e) => {
    store.ready = undefined;
    throw e;
  });
  await store.ready;
  return store.pool;
}

export const query = async (text, values) => (await db()).query(text, values);
