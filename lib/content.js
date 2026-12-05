import { cache } from "react";
import { query } from "./db";

import defaults from "@/data/default.json";

/** Lengkapi konten tersimpan dengan kolom yang baru ditambahkan di versi berikutnya. */
function fillMissing(value, model) {
  if (!model || typeof model !== "object" || Array.isArray(model)) return value;
  for (const [k, v] of Object.entries(model)) {
    if (!(k in value)) value[k] = structuredClone(v);
    else fillMissing(value[k], v);
  }
  return value;
}

/** Sebelum admin menyimpan pertama kali, situs memakai konten bawaan. */
export const getContent = cache(async () => {
  const { rows } = await query("SELECT data FROM site_content WHERE id = 1");
  return rows[0] ? fillMissing(rows[0].data, defaults) : structuredClone(defaults);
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

const text = (v) => String(v ?? "").trim();

/** Rapikan tautan berita: alamat tanpa "https://" dilengkapi otomatis. */
function cleanLinks(items) {
  return items.map((x) => {
    let url = text(x?.url);
    if (url && !/^[a-z][a-z0-9+.-]*:/i.test(url)) url = `https://${url.replace(/^\/+/, "")}`;
    return { title: text(x?.title), media: text(x?.media), date: text(x?.date), url, note: text(x?.note), image: text(x?.image) };
  });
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
  next.journalism.external = cleanLinks(next.journalism.external);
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
