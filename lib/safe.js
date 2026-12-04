/** Hanya izinkan tautan internal, http(s), mailto, dan tel. */
export function safeHref(href) {
  const h = String(href || "").trim();
  return /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(h) ? h : "#";
}
