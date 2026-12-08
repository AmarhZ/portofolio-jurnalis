// Mendefinisikan formulir admin. Tambah kolom baru di sini dan di data/default.json.
const t = (key, label) => ({ key, label, type: "text" });
const a = (key, label, rows = 3) => ({ key, label, type: "textarea", rows });
const img = (key, label) => ({ key, label, type: "image" });
const file = (key, label) => ({ key, label, type: "file" });
const list = (key, label, fields, itemLabel, extra = {}) => ({ key, label, type: "list", fields, itemLabel, ...extra });
const group = (key, label, fields) => ({ key, label, type: "group", fields });

const PHOTO_BLOCKS = ["foto-penuh", "foto-sedang", "dua-foto"];
const blocks = list("blocks", "Isi cerita (blok teks dan foto)", [
  { key: "type", label: "Jenis blok", type: "select", options: ["teks", "subjudul", "kutipan", ...PHOTO_BLOCKS] },
  { ...a("text", "Teks (pisahkan paragraf dengan baris kosong)", 6), when: ["teks", "subjudul", "kutipan"] },
  { ...img("image", "Foto"), when: PHOTO_BLOCKS },
  { ...t("caption", "Keterangan foto"), when: PHOTO_BLOCKS },
  { ...t("credit", "Kredit foto (fotografer)"), when: PHOTO_BLOCKS },
  { ...img("image2", "Foto kedua"), when: ["dua-foto"] },
  { ...t("caption2", "Keterangan foto kedua"), when: ["dua-foto"] },
  { ...t("credit2", "Kredit foto kedua"), when: ["dua-foto"] },
], "type", { blank: { type: "teks", text: "", image: "", caption: "", credit: "", image2: "", caption2: "", credit2: "" } });

const stories = (label) => list("items", label, [
  t("title", "Judul"), t("slug", "Alamat URL (kosongkan agar otomatis)"), t("category", "Kategori"),
  t("location", "Lokasi"), t("date", "Waktu"), t("credit", "Kredit penulis / fotografer"),
  a("excerpt", "Ringkasan"), img("cover", "Foto sampul"), t("coverAlt", "Deskripsi foto sampul"), t("coverCredit", "Kredit foto sampul"), blocks,
], "title", { blank: { title: "Cerita baru", slug: "", category: "", location: "", date: "", credit: "", excerpt: "", cover: "", coverAlt: "", coverCredit: "", blocks: [] }, prepend: true });

const storyPage = (key, label) => ({ key, label, fields: [
  t("title", "Judul halaman"), a("intro", "Pengantar"),
  ...(key === "journalism" ? [t("allLabel", "Label filter semua")] : []),
  t("backLabel", "Label tombol kembali"), t("nextLabel", "Label cerita berikutnya"), t("relatedLabel", "Judul bagian liputan terkait"),
  stories("Daftar liputan dan photo essay"),
  ...(key === "journalism" ? [
    t("externalHeading", "Judul bagian berita di website lain"), a("externalIntro", "Pengantar bagian tersebut", 2), t("externalLabel", "Label tautan"),
    list("external", "Tautan berita di website lain", [
      t("title", "Judul berita"), t("media", "Nama media"), t("date", "Tanggal"), t("url", "Alamat berita (https://...)"),
      a("note", "Keterangan singkat (opsional)", 2), img("image", "Foto (opsional)"),
    ], "title", { blank: { title: "Berita baru", media: "", date: "", url: "", note: "", image: "" }, prepend: true }),
  ] : []),
] });

const designList = (key, label, hint = "") => list(key, label, [
  img("image", `Gambar utama${hint}`), t("title", "Judul"), t("slug", "Alamat URL (kosongkan agar otomatis)"), t("client", "Klien atau proyek"), t("year", "Tahun"),
  t("role", "Peran Anda (mis. desainer, ilustrator)"), t("tools", "Alat yang dipakai (mis. Photoshop, Illustrator)"), a("description", "Deskripsi proyek", 5), t("alt", "Deskripsi gambar"),
  list("gallery", "Gambar tambahan", [img("image", "Gambar"), t("caption", "Keterangan")], "caption", { blank: { image: "", caption: "" } }),
], "title", { blank: { image: "", title: "Desain baru", slug: "", client: "", year: "", role: "", tools: "", description: "", alt: "", gallery: [] }, prepend: true });

const links = list("links", "Tautan", [t("label", "Label"), t("href", "Alamat (mis. /about)")], "label", { blank: { label: "Tautan", href: "/" } });
const timeline = (key, label) => list(key, label, [t("year", "Tahun"), t("title", "Judul"), t("detail", "Keterangan")], "title", { blank: { year: "", title: "Baru", detail: "" } });

export const SECTIONS = [
  { key: "home", label: "Main page", fields: [
    img("heroImage", "Foto utama"), t("heroAlt", "Deskripsi foto utama"), t("heroCaption", "Keterangan foto utama"),
    t("title", "Judul besar"), t("primaryLabel", "Tombol utama"), t("primaryHref", "Alamat tombol utama"),
    t("secondaryLabel", "Tautan kedua"), t("secondaryHref", "Alamat tautan kedua"),
    t("selectedHeading", "Judul bagian karya pilihan"),
    list("tiles", "Karya pilihan", [t("title", "Judul"), a("text", "Deskripsi", 2), img("image", "Foto"), t("href", "Alamat tujuan")], "title", { blank: { title: "Baru", text: "", image: "", href: "/portfolio" } }),
    t("essaysHeading", "Judul bagian photo essay"), t("essaysLink", "Tautan semua essay"),
    t("journalismHeading", "Judul bagian jurnalisme"), t("journalismLink", "Tautan semua artikel"),
    img("aboutImage", "Foto bagian tentang"), t("aboutHeading", "Judul bagian tentang"), a("aboutText", "Teks bagian tentang"), t("aboutLink", "Tautan ke About"),
  ] },
  { key: "portfolio", label: "Portfolio", fields: [
    t("title", "Judul halaman"), a("intro", "Pengantar"), t("allLabel", "Label filter semua"),
    { key: "defaultTheme", label: "Tema awal halaman Portfolio (pengunjung tetap bisa mengganti)", type: "select", options: ["terang", "gelap"] },
    t("themeDark", "Tombol ke tampilan gelap"), t("themeLight", "Tombol ke tampilan terang"),
    group("viewer", "Tombol tampilan foto besar", [t("close", "Tutup"), t("prev", "Sebelumnya"), t("next", "Berikutnya")]),
    list("photos", "Foto", [img("image", "Foto"), t("title", "Judul"), t("category", "Kategori (menjadi filter)"), t("location", "Lokasi"), t("year", "Tahun"), t("alt", "Deskripsi foto"), t("credit", "Fotografer / kredit"), t("license", "Hak cipta atau lisensi (mis. © 2026 Amar Hamzah A)")], "title", { blank: { image: "", title: "Foto baru", category: "", location: "", year: "", alt: "", credit: "", license: "" }, prepend: true }),
  ] },
  storyPage("journalism", "Journalism"),
  { key: "design", label: "Desain", fields: [
    t("title", "Judul halaman"), a("intro", "Pengantar"), t("backLabel", "Label tombol kembali"), t("roleLabel", "Label peran"), t("toolsLabel", "Label alat"), t("nextLabel", "Label proyek berikutnya"),
    t("posterHeading", "Judul bagian poster"), a("posterIntro", "Pengantar poster", 2), designList("posters", "Desain poster"),
    t("feedHeading", "Judul bagian feed"), a("feedIntro", "Pengantar feed", 2), designList("feeds", "Desain feed", " (rasio 4:5, disarankan 1080 × 1350 px)"),
    t("bannerHeading", "Judul bagian banner"), a("bannerIntro", "Pengantar banner", 2), designList("banners", "Desain banner", " (rasio 2:1, mis. 2000 × 1000 px untuk cetak 1000 × 500 mm)"),
  ] },
  { key: "about", label: "About", fields: [
    t("title", "Judul halaman"), a("intro", "Pengantar"), img("portrait", "Foto potret"), t("portraitAlt", "Deskripsi potret"),
    t("bioHeading", "Judul biografi"), a("bio", "Biografi", 10),
    t("experienceHeading", "Judul pengalaman"), timeline("experience", "Pengalaman"),
    t("recognitionHeading", "Judul penghargaan"), timeline("recognition", "Penghargaan dan publikasi"),
    t("servicesHeading", "Judul layanan"),
    list("services", "Layanan", [t("title", "Nama"), a("text", "Deskripsi")], "title", { blank: { title: "Layanan", text: "" } }),
    t("downloadsHeading", "Judul bagian unduhan"),
    list("downloads", "Berkas unduhan (CV, media kit)", [t("label", "Nama berkas (mis. Unduh CV)"), a("note", "Keterangan", 2), file("file", "Berkas PDF (maks. 4 MB)")], "label", { blank: { label: "CV", note: "", file: "" } }),
  ] },
  { key: "contact", label: "Contact", fields: [
    t("title", "Judul halaman"), a("intro", "Pengantar"), img("image", "Foto"), t("imageAlt", "Deskripsi foto"),
    list("details", "Informasi kontak", [t("label", "Label"), t("value", "Isi")], "label", { blank: { label: "Label", value: "" } }),
    group("form", "Teks formulir", [t("name", "Label nama"), t("email", "Label email"), t("subject", "Label subjek"), t("message", "Label pesan"), t("send", "Tombol kirim"), t("sending", "Saat mengirim"), t("success", "Pesan berhasil"), t("error", "Pesan gagal")]),
  ] },
  { key: "site", label: "Identitas situs", fields: [t("name", "Nama"), t("tagline", "Tagline"), a("description", "Deskripsi (tampil di beranda dan mesin pencari)"), t("email", "Email publik")] },
  { key: "nav", label: "Navigasi", fields: [
    t("menuLabel", "Label menu (ponsel)"), t("closeLabel", "Label tutup (ponsel)"),
    list("groups", "Kelompok menu", [t("label", "Nama kelompok"), links], "label", { blank: { label: "Kelompok", links: [] } }),
  ] },
  { key: "footer", label: "Footer", fields: [
    t("heading", "Judul footer"), t("socialLabel", "Judul media sosial"),
    list("socials", "Media sosial", [t("label", "Nama"), t("href", "URL")], "label", { blank: { label: "Baru", href: "https://" } }),
    t("copyright", "Teks hak cipta"),
  ] },
];
