"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login({ configured }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: new FormData(e.target).get("password") }),
      });
      if (res.ok) return router.refresh();
      setError((await res.json()).error);
    } catch { setError("Server tidak dapat dihubungi."); }
    setBusy(false);
  }
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-8">
        <h1 className="font-display text-4xl font-medium tracking-tight">Masuk admin</h1>
        {!configured && <p className="bg-warm p-4 text-sm">Admin belum aktif. Salin <code>.env.example</code> menjadi <code>.env.local</code>, isi nilainya, lalu jalankan ulang server.</p>}
        <label className="block"><span className="meta">Password</span><input type="password" name="password" required autoComplete="current-password" className="field" /></label>
        <button className="btn w-full" disabled={busy}>{busy ? "Memeriksa…" : "Masuk"}</button>
        <p role="alert" className="text-sm">{error}</p>
        <a href="/" className="link">Kembali ke situs</a>
      </form>
    </main>
  );
}
