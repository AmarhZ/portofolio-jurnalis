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
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);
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
    <header className={`sticky top-0 z-30 border-b transition-colors duration-300 ${clear
      ? "border-transparent bg-transparent text-white [&_:focus-visible]:outline-white"
      : "border-warm bg-paper/95 text-charcoal backdrop-blur"}`}>
      {/* Bayangan tipis agar tulisan putih tetap terbaca di atas foto yang terang. */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-36 bg-linear-to-b from-black/65 to-transparent transition-opacity duration-300 ${clear ? "opacity-100" : "opacity-0"}`} />
      <div className="shell flex h-18 items-center justify-between gap-8 lg:h-20">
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

        <button type="button" className="text-sm font-medium lg:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          {open ? closeLabel : menuLabel}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Navigasi seluler" className="shell flex h-[calc(100dvh-4.5rem)] flex-col gap-8 overflow-y-auto border-t border-warm py-8 lg:hidden">
          {ordered.map((g, i) => (
            <div key={i}>
              {g.label && <p className="mb-3 border-b border-warm pb-2 text-sm text-charcoal/60">{g.label}</p>}
              <ul className="space-y-3">
                {g.links.map((l, j) => (
                  <li key={j}>{item(l, "font-display text-2xl underline decoration-transparent underline-offset-8 aria-[current=page]:decoration-charcoal")}</li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
