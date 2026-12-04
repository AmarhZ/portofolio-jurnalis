import { cache } from "react";
import { query } from "./db";

import defaults from "@/data/default.json";

/** Sebelum admin menyimpan pertama kali, situs memakai konten bawaan. */
export const getContent = cache(async () => {
  const { rows } = await query("SELECT data FROM site_content WHERE id = 1");
  return rows[0]?.data ?? structuredClone(defaults);
});

export function slugify(s) {
  return String(s || "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function uniqueSlugs(items) {
  const seen = new Set();
  for (const item of items) {
    const base = slugify(item.slug || item.title) || "cerita";
    let slug = base;
    for (let n = 2; seen.has(slug); n++) slug = `${base}-${n}`;
    seen.add(slug);
    item.slug = slug;
  }
}

/** Pastikan bentuk data yang masuk sama dengan konten bawaan. */
function sameShape(value, model) {
  if (Array.isArray(model)) return Array.isArray(value) && value.every((v) => !model.length || sameShape(v, model[0]));
  if (model && typeof model === "object")
    return !!value && typeof value === "object" && !Array.isArray(value) &&
      Object.keys(model).every((k) => k in value && sameShape(value[k], model[k]));
  return typeof value === typeof model;
}

export async function saveContent(next) {
  if (!sameShape(next, defaults)) throw new Error("Format konten tidak valid.");
  uniqueSlugs(next.essays.items);
  uniqueSlugs(next.journalism.items);
  await query(
    `INSERT INTO site_content (id, data) VALUES (1, $1)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [JSON.stringify(next)],
  );
  return next;
}

export async function getMessages() {
  const { rows } = await query(
    "SELECT id, created_at, name, email, subject, message FROM messages ORDER BY created_at DESC LIMIT 500",
  );
  return rows.map(({ created_at, ...m }) => ({ ...m, date: created_at.toISOString() }));
}

export const addMessage = (m) =>
  query("INSERT INTO messages (id, name, email, subject, message) VALUES ($1, $2, $3, $4, $5)",
    [m.id, m.name, m.email, m.subject, m.message]);

export const deleteMessage = (id) => query("DELETE FROM messages WHERE id::text = $1", [String(id)]);
