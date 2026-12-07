"use client";
import { useRef, useState } from "react";

const input = "w-full border border-warm bg-white px-3 py-2 text-sm outline-none focus:border-charcoal";
const small = "border border-warm px-2.5 py-1 text-xs transition-colors hover:border-charcoal disabled:opacity-30";

// Foto diperkecil di browser dulu agar muat dalam batas ukuran unggahan hosting serverless.
const LIMIT = 4 * 1024 * 1024;
async function shrink(file) {
  let bitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch {
    if (file.size <= LIMIT) return file;
    throw new Error("Format ini tidak bisa diperkecil di browser. Ubah ke JPG lalu unggah lagi.");
  }
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.92, 0.82, 0.7]) {
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= LIMIT) return blob;
  }
  throw new Error("Foto masih terlalu besar. Perkecil ukurannya lalu unggah lagi.");
}

function ImageField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef(null);
  async function upload(file) {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const body = new FormData();
      body.append("file", await shrink(file), "foto.jpg");
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unggah gagal.");
      onChange(data.url);
    } catch (e) { setError(e.message); }
    setBusy(false);
    picker.current.value = "";
  }
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="h-24 w-32 shrink-0 bg-warm">{value && <img src={value} alt="" className="h-full w-full object-cover" />}</div>
        <div className="flex-1 space-y-2">
          <input className={input} aria-label={`${label}: alamat`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Unggah foto atau tempel alamat gambar" />
          <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp,image/tiff,image/gif" hidden onChange={(e) => upload(e.target.files[0])} />
          <div className="flex gap-2">
            <button type="button" className={small} disabled={busy} onClick={() => picker.current.click()}>{busy ? "Mengunggah…" : "Unggah foto"}</button>
            {value && <button type="button" className={small} onClick={() => onChange("")}>Kosongkan</button>}
          </div>
          <p role="alert" className="text-xs">{error}</p>
        </div>
      </div>
    </div>
  );
}

function FileField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef(null);
  async function upload(file) {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/file", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unggah gagal.");
      onChange(data.url);
    } catch (e) { setError(e.message); }
    setBusy(false);
    picker.current.value = "";
  }
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <input className={input} aria-label={`${label}: alamat`} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Unggah PDF atau tempel alamat file" />
      <input ref={picker} type="file" accept="application/pdf" hidden onChange={(e) => upload(e.target.files[0])} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={small} disabled={busy} onClick={() => picker.current.click()}>{busy ? "Mengunggah…" : "Unggah PDF"}</button>
        {value && <a className={small} href={value} target="_blank" rel="noreferrer">Lihat file</a>}
        {value && <button type="button" className={small} onClick={() => onChange("")}>Kosongkan</button>}
      </div>
      <p role="alert" className="mt-1 text-xs">{error}</p>
    </div>
  );
}

// Kunci stabil per item agar status buka/tutup tidak tertukar saat urutan berubah.
const ids = new WeakMap();
let counter = 0;
const idOf = (o) => { if (!ids.has(o)) ids.set(o, ++counter); return ids.get(o); };

function ListField({ field, value, onChange }) {
  const [open, setOpen] = useState(() => new Set());
  const toggle = (id) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const add = () => {
    const item = structuredClone(field.blank);
    setOpen((s) => new Set(s).add(idOf(item)));
    onChange(field.prepend ? [item, ...value] : [...value, item]);
  };
  const move = (i, d) => { const n = [...value]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  const addButton = <button type="button" className={small} onClick={add}>Tambah</button>;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between"><p className="text-sm font-medium">{field.label} ({value.length})</p>{addButton}</div>
      {value.map((item, i) => {
        const id = idOf(item);
        const title = item[field.itemLabel] || `Item ${i + 1}`;
        return (
          <div key={id} className="border border-warm bg-paper">
            <div className="flex items-center gap-2 p-2">
              <button type="button" aria-expanded={open.has(id)} onClick={() => toggle(id)} className="flex min-w-0 flex-1 items-center gap-3 text-left text-sm">
                <span className="w-4 text-center">{open.has(id) ? "−" : "+"}</span>
                {(item.image || item.cover) && <img src={item.image || item.cover} alt="" className="h-8 w-10 object-cover" />}
                <span className="truncate">{title}</span>
              </button>
              <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Naikkan ${title}`}>↑</button>
              <button type="button" className={small} disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Turunkan ${title}`}>↓</button>
              <button type="button" className={small} onClick={() => confirm(`Hapus "${title}"?`) && onChange(value.filter((_, j) => j !== i))}>Hapus</button>
            </div>
            {open.has(id) && (
              <div className="border-t border-warm p-4">
                <Fields fields={field.fields} value={item} onChange={(next) => { ids.set(next, id); onChange(value.map((v, j) => (j === i ? next : v))); }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Fields({ fields, value, onChange }) {
  return (
    <div className="space-y-5">
      {fields.filter((f) => !f.when || f.when.includes(value.type)).map((f) => {
        const v = value[f.key];
        const set = (x) => onChange({ ...value, [f.key]: x });
        if (f.type === "list") return <ListField key={f.key} field={f} value={v} onChange={set} />;
        if (f.type === "file") return <FileField key={f.key} label={f.label} value={v} onChange={set} />;
        if (f.type === "image") return <ImageField key={f.key} label={f.label} value={v} onChange={set} />;
        if (f.type === "group") return <fieldset key={f.key} className="border border-warm p-4"><legend className="px-2 text-sm font-medium">{f.label}</legend><Fields fields={f.fields} value={v} onChange={set} /></fieldset>;
        return (
          <label key={f.key} className="block">
            <span className="mb-1.5 block text-sm font-medium">{f.label}</span>
            {f.type === "textarea" ? <textarea className={input} rows={f.rows} value={v} onChange={(e) => set(e.target.value)} />
              : f.type === "select" ? <select className={input} value={v} onChange={(e) => set(e.target.value)}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
              : <input className={input} value={v} onChange={(e) => set(e.target.value)} />}
          </label>
        );
      })}
    </div>
  );
}
