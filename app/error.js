"use client";

export default function ErrorPage({ reset }) {
  return (
    <main className="shell flex min-h-screen flex-col items-start justify-center gap-8">
      <h1 className="h-section">Halaman gagal dimuat</h1>
      <p className="lead">Coba muat ulang beberapa saat lagi.</p>
      <button type="button" className="btn" onClick={reset}>Muat ulang</button>
    </main>
  );
}
