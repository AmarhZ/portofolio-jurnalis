"use client";
import { useEffect, useState } from "react";

const KEY = "portfolio-theme";

export default function PortfolioView({ defaultTheme, darkLabel, lightLabel, children }) {
  const [dark, setDark] = useState(defaultTheme === "gelap");

  // Pilihan pengunjung mengalahkan tema awal dari admin.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setDark(saved === "gelap");
    } catch {}
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    try { localStorage.setItem(KEY, next ? "gelap" : "terang"); } catch {}
  }

  // Saat gelap, area ini menutup jarak di atas footer yang juga gelap.
  return (
    <div className={`transition-colors duration-500 ${dark ? "theme-dark -mb-28 pb-28 md:-mb-44 md:pb-44" : ""}`}>
      <div className="shell flex justify-end pt-6">
        <button type="button" onClick={toggle} aria-pressed={dark} className="link">{dark ? lightLabel : darkLabel}</button>
      </div>
      {children}
    </div>
  );
}
