import { cache } from "react";
import { query } from "./db";

import defaults from "@/data/default.json";

/** Konten lama (sebelum ada menu Desain): photo essay digabung ke Journalism. Tersimpan saat admin menyimpan. */
function migrate(data) {
  if ("design" in data) return data;
  const slugs = new Set(data.journalism.items.map((s) => s.slug));
  const moved = (data.essays?.items || []).map((s) => {
    const slug = slugs.has(s.slug) ? `${s.slug}-foto` : s.slug;
    slugs.add(slug);
    return { ...s, slug };
  });
  data.journalism.items = [...moved, ...data.journalism.items];
  delete data.essays;
  const groups = data.nav.groups;
  groups.forEach((g) => (g.links = g.links.filter((l) => l.href !== "/photo-essays")));
  const target = groups.find((g) => g.links.some((l) => l.href === "/journalism")) || groups[0];
  if (target) target.links.push({ label: "Desain", href: "/design" });
  data.home.tiles = data.home.tiles.map((t) =>
    t.href === "/photo-essays" ? { ...t, title: "Desain", text: "Poster, feed media sosial, dan banner.", href: "/design" } : t);
  if (data.home.secondaryHref === "/photo-essays") data.home = { ...data.home, secondaryLabel: "Baca liputan", secondaryHref: "/journalism" };
  if (data.home.essaysHeading === "Photo essay terbaru") data.home.essaysHeading = "Liputan terbaru";
  if (data.home.essaysLink === "Lihat semua essay") data.home.essaysLink = "Lihat semua liputan";
  return data;
}

const blankOf = (v) =>
  Array.isArray(v) ? [] : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankOf(x)]))
  : typeof v === "number" ? 0 : typeof v === "boolean" ? false : "";

/**
 * Lengkapi konten tersimpan dengan kolom yang baru ditambahkan.
 * Di dalam daftar, kolom baru diisi kosong (bukan contoh), termasuk di daftar bersarang.
 */
function fillMissing(value, model, blank = false) {
  if (Array.isArray(model)) {
    if (Array.isArray(value) && model[0] && typeof model[0] === "object") value.forEach((v) => fillMissing(v, model[0], true));
    return value;
  }
  if (!model || typeof model !== "object" || !value || typeof value !== "object") return value;
  for (const [k, v] of Object.entries(model)) {
    if (!(k in value)) value[k] = blank ? blankOf(v) : structuredClone(v);
    else fillMissing(value[k], v, blank);
  }
  return value;
}

function designItems(design) {
  return [...design.posters, ...design.feeds, ...design.banners];
}

/** Sebelum admin menyimpan pertama kali, situs memakai konten bawaan. */
export const getContent = cache(async () => {
  const { rows } = await query("SELECT data FROM site_content WHERE id = 1");
  const data = rows[0] ? fillMissing(migrate(rows[0].data), defaults) : structuredClone(defaults);
  uniqueSlugs(designItems(data.design), "desain");
  return data;
});

export function slugify(s) {
  return String(s || "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function uniqueSlugs(items, fallback = "cerita") {
  const seen = new Set();
  for (const item of items) {
    const base = slugify(item.slug || item.title) || fallback;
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
  uniqueSlugs(next.journalism.items);
  uniqueSlugs(designItems(next.design), "desain");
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
