"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Fields from "./Fields";
import { SECTIONS } from "@/lib/schema";

const PREVIEW = { home: "/", portfolio: "/portfolio", essays: "/photo-essays", journalism: "/journalism", about: "/about", contact: "/contact" };

export default function Dashboard({ initial, messages: initialMessages }) {
  const router = useRouter();
  const [content, setContent] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState("home");
  const [messages, setMessages] = useState(initialMessages);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const dirty = content !== saved;
  const section = SECTIONS.find((s) => s.key === tab);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save() {
    const sent = content;
    setBusy(true); setStatus("Menyimpan…");
    try {
      const res = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sent) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan.");
      setSaved(data.content);
      // Jika ada ketikan baru selama menyimpan, pertahankan dan biarkan statusnya belum tersimpan.
      setContent((now) => (now === sent ? data.content : now));
      setStatus("Tersimpan");
    } catch (e) { setStatus(e.message); }
    setBusy(false);
  }

  async function logout() {
    if (dirty && !confirm("Perubahan belum disimpan. Tetap keluar?")) return;
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function remove(id) {
    if (!confirm("Hapus pesan ini?")) return;
    const res = await fetch("/api/admin/messages", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (res.ok) setMessages((m) => m.filter((x) => x.id !== id));
    else setStatus("Pesan gagal dihapus.");
  }

  const tabButton = (key, label) => (
    <button key={key} type="button" aria-current={tab === key ? "page" : undefined} onClick={() => setTab(key)}
      className="whitespace-nowrap px-3 py-2 text-left text-sm transition-colors hover:bg-warm aria-[current=page]:bg-charcoal aria-[current=page]:text-paper">{label}</button>
  );

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="border-b border-warm p-4 md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <p className="mb-4 px-3 font-display text-lg font-semibold">Admin</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {SECTIONS.map((s) => tabButton(s.key, s.label))}
          {tabButton("messages", `Pesan masuk (${messages.length})`)}
        </nav>
      </aside>
      <main className="min-w-0">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-warm bg-paper px-5 py-3 md:px-10">
          <p role="status" className="text-sm">{status && !(dirty && status === "Tersimpan") ? status : dirty ? "Ada perubahan belum disimpan" : "Semua perubahan tersimpan"}</p>
          <div className="flex items-center gap-4">
            <a className="link" href={PREVIEW[tab] || "/"} target="_blank" rel="noreferrer">Lihat halaman</a>
            <button type="button" className="text-sm" onClick={logout}>Keluar</button>
            <button type="button" className="btn !py-2" disabled={!dirty || busy} onClick={save}>Simpan perubahan</button>
          </div>
        </div>
        <div className="max-w-3xl px-5 py-10 md:px-10">
          <h1 className="mb-8 font-display text-4xl font-medium tracking-tight">{section ? section.label : "Pesan masuk"}</h1>
          {section ? (
            <Fields key={tab} fields={section.fields} value={content[tab]} onChange={(v) => { setStatus(""); setContent((c) => ({ ...c, [tab]: v })); }} />
          ) : messages.length === 0 ? (
            <p className="meta">Belum ada pesan. Pesan dari halaman Contact akan muncul di sini.</p>
          ) : (
            <ul className="space-y-4">
              {messages.map((m) => (
                <li key={m.id} className="border border-warm bg-white p-5">
                  <p className="font-medium">{m.subject || "(tanpa subjek)"}</p>
                  <p className="meta">{m.name}, <a className="underline" href={`mailto:${m.email}`}>{m.email}</a>, {new Date(m.date).toLocaleString("id-ID")}</p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{m.message}</p>
                  <button type="button" className="mt-4 text-xs underline" onClick={() => remove(m.id)}>Hapus</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
