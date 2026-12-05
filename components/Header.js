"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { safeHref } from "@/lib/safe";

export default function Header({ name, groups, menuLabel, closeLabel }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    // Dua ambang berbeda agar navbar tidak berkedip saat jari bergerak kecil di dekat puncak halaman.
    const onScroll = () => setScrolled((was) => window.scrollY > (was ? 8 : 32));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);
  // Selama menu ponsel terbuka: kunci gulir halaman, tutup dengan Esc atau saat layar melebar.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    const onKey = (e) => e.key === "Escape" && close();
    const onWide = () => desktop.matches && close();
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onWide);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onWide);
    };
  }, [open]);
  // Transparan hanya di puncak halaman Home, saat menu ponsel tertutup.
  const clear = path === "/" && !scrolled && !open;
  const active = (h) => (h === "/" ? path === "/" : path === h || path.startsWith(`${h}/`));

  // Tautan beranda selalu diletakkan paling depan, di kelompok mana pun ia diatur di admin.
  const home = groups.flatMap((g) => g.links).find((l) => l.href === "/");
  const ordered = [
    ...(home ? [{ label: "", links: [home] }] : []),
    ...groups.map((g) => ({ ...g, links: g.links.filter((l) => l !== home) })).filter((g) => g.links.length),
  ];

  const item = (l, className) => (
    <Link href={safeHref(l.href)} onClick={() => setOpen(false)} aria-current={active(l.href) ? "page" : undefined} className={className}>
      {l.label}
    </Link>
  );

  return (
    <header className={`sticky top-0 z-30 transition-colors duration-500 ease-in-out ${clear ? "text-white [&_:focus-visible]:outline-white" : "text-charcoal"}`}>
      {/* Latar putih dan bayangan saling memudar. Hanya opacity yang dianimasikan agar ringan di ponsel. */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 border-b border-warm bg-paper transition-opacity duration-500 ease-in-out ${clear ? "opacity-0" : "opacity-100"}`} />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-20 h-36 bg-linear-to-b from-black/65 to-transparent transition-opacity duration-500 ease-in-out ${clear ? "opacity-100" : "opacity-0"}`} />
      <div className="shell flex h-[calc(4.5rem+1px)] items-center justify-between gap-8 lg:h-[calc(5rem+1px)]">
        <Link href="/" className="whitespace-nowrap font-display text-xl font-semibold tracking-tight">{name}</Link>

        <nav aria-label="Navigasi utama" className="-mr-3 hidden h-full items-center lg:flex">
          {ordered.map((g, i) => (
            <div key={i} className="flex h-full items-center">
              {i > 0 && <span aria-hidden="true" className="mx-3 h-4 w-px bg-current opacity-30 xl:mx-5" />}
              <ul aria-label={g.label || undefined} className="flex h-full">
                {g.links.map((l, j) => (
                  <li key={j} className="h-full">
                    {item(l, "relative flex h-full items-center whitespace-nowrap px-3 text-sm font-medium opacity-75 transition-opacity duration-300 after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:opacity-100 hover:after:scale-x-100 aria-[current=page]:opacity-100 aria-[current=page]:after:scale-x-100")}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <button type="button" className="-mr-2 flex min-h-11 touch-manipulation items-center gap-3 px-2 text-sm font-medium lg:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          {open ? closeLabel : menuLabel}
          <span aria-hidden="true" className="relative block h-3 w-5">
            <span className={`absolute left-0 top-0.5 h-px w-full bg-current transition-transform duration-300 ease-out ${open ? "translate-y-1 rotate-45" : ""}`} />
            <span className={`absolute bottom-0.5 left-0 h-px w-full bg-current transition-transform duration-300 ease-out ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      {/* Menu selalu ada di halaman supaya bisa dianimasikan saat dibuka maupun ditutup. */}
      <nav id="mobile-nav" aria-label="Navigasi seluler" inert={!open}
        className={`shell absolute inset-x-0 top-full flex h-[calc(100dvh-4.5rem-1px)] flex-col gap-8 overflow-y-auto overscroll-contain bg-paper py-8 text-charcoal transition-[opacity,translate,visibility] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0"}`}>
        {ordered.map((g, i) => (
          <div key={i} style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms" }}
            className={`transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
            {g.label && <p className="mb-3 border-b border-warm pb-2 text-sm text-charcoal/60">{g.label}</p>}
            <ul className="space-y-1">
              {g.links.map((l, j) => (
                <li key={j}>{item(l, "inline-block touch-manipulation py-2 font-display text-2xl underline decoration-transparent underline-offset-8 aria-[current=page]:decoration-charcoal")}</li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </header>
  );
}
