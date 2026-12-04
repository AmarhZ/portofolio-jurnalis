import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell flex min-h-screen flex-col justify-center gap-8">
      <h1 className="h-page">Halaman tidak ditemukan</h1>
      <p><Link href="/" className="link">Kembali ke beranda</Link></p>
    </main>
  );
}
