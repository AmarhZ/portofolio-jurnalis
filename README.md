# Portofolio Fotografi & Jurnalisme

Next.js 16 (App Router) + Tailwind CSS 4. Butuh Node.js 20.9 atau lebih baru.

## Menyiapkan Neon
1. Buat proyek di https://neon.com (pilih region terdekat, mis. Singapore).
2. Klik **Connect**, aktifkan **Connection pooling**, lalu salin connection string.
3. Tempel sebagai `DATABASE_URL` di `.env.local`.

Tabel (`site_content`, `messages`, `photos`, `rate_hits`) dibuat otomatis saat situs pertama kali dibuka.

## Menjalankan
```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET
npm run dev                  # http://localhost:3000
```
Produksi: `npm run build && npm start`

Membuat SESSION_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## Halaman
| Alamat | Isi |
|---|---|
| `/` | Main page |
| `/portfolio` | Galeri dengan filter kategori dan tampilan layar penuh |
| `/design`, `/design/[slug]` | Desain poster, feed, banner, dan halaman tiap proyek |
| `/journalism`, `/journalism/[slug]` | Daftar dan halaman liputan, termasuk photo essay |
| `/about`, `/contact` | Profil dan formulir kontak |
| `/admin` | Panel admin |

## Panel admin
Masuk di `/admin` dengan `ADMIN_PASSWORD`. Anda bisa mengubah teks dan foto semua halaman, navigasi, footer,
menambah/menghapus/mengurutkan foto serta cerita, dan membaca pesan dari formulir kontak.
Klik **Simpan perubahan** setelah mengedit.

Foto diperkecil ke maksimal 2400 px, diubah ke WebP, dan metadata EXIF (termasuk GPS) dibuang.
Simpan file asli Anda sendiri.

## Penyimpanan
Konten, pesan, dan foto unggahan disimpan di Neon Postgres. `data/default.json` hanya konten awal
yang dipakai sebelum Anda menyimpan pertama kali. Foto ikut memakai kuota penyimpanan Neon; foto yang
sudah diganti tetap tersimpan di tabel `photos`.

## Deploy ke Vercel
1. Unggah proyek ke repositori GitHub (jangan sertakan `.env.local`), lalu impor di Vercel.
2. Di **Settings > Environment Variables**, isi `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`.
3. Deploy. Pilih region fungsi yang sama atau dekat dengan region Neon.

Formulir kontak menyimpan pesan di admin, tidak mengirim email.

## Mengubah desain
Warna dan font ada di `app/globals.css` (blok `@theme`): Charcoal `#171717`, Off-white `#F5F4F0`,
Grey `#858585`, Warm grey `#D9D6CF`. Font: DM Sans (judul) dan Inter (teks).

Gambar di `public/placeholder/` adalah gambar buatan sebagai pengganti. Cerita dan data lain adalah contoh.

## Memperbarui dari versi lama
Folder ini sudah berisi semua pembaruan (animasi pembuka, navbar, tautan berita, halaman Desain,
unduhan PDF, kredit foto, liputan terkait). Tidak perlu memasang zip update satu per satu.

1. Ganti isi folder proyek Anda dengan isi folder ini. **Jangan timpa `.env.local`** dan jangan hapus folder `.git`.
2. Hapus folder lama `app/(site)/photo-essays` bila masih ada (halaman itu sudah digabung ke Journalism).
3. `npm install`, lalu `git add -A`, `git commit -m "Versi lengkap"`, dan `git push`.

Konten di Neon tidak perlu diubah: kolom dan tabel baru dibuat otomatis, dan data lama disesuaikan saat dibuka.
Klik **Simpan perubahan** di admin sekali agar penyesuaian itu tersimpan permanen.
