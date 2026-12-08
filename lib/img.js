export const WIDTHS = [480, 800, 1200, 1600];

/** Daftar ukuran untuk foto unggahan (/uploads/...). Foto contoh di /public dibiarkan apa adanya. */
export const srcSet = (src) =>
  typeof src === "string" && src.startsWith("/uploads/") ? WIDTHS.map((w) => `${src}?w=${w} ${w}w`).join(", ") : undefined;
