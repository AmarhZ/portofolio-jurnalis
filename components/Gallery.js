"use client";
import { useEffect, useRef, useState } from "react";
import { srcSet } from "@/lib/img";

const SPANS = [
  "md:col-span-7", "md:col-span-4 md:col-start-9 md:mt-32",
  "md:col-span-4 md:col-start-2", "md:col-span-6 md:col-start-7 md:mt-24",
  "md:col-span-10 md:col-start-2",
];

export default function Gallery({ photos, allLabel, labels }) {
  const categories = [...new Set(photos.map((p) => p.category).filter(Boolean))];
  const [filter, setFilter] = useState("");
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const list = filter ? photos.filter((p) => p.category === filter) : photos;
  const current = index === null ? null : list[index];
  const step = (d) => setIndex((i) => (i + d + list.length) % list.length);

  useEffect(() => {
    const el = dialog.current;
    if (index !== null && !el.open) el.showModal();
    if (index === null && el.open) el.close();
  }, [index]);

  return (
    <div className="shell">
      <div className="mb-12 flex flex-wrap gap-x-7 gap-y-3 border-b border-warm pb-5 md:mb-20" role="group" aria-label="Filter kategori">
        {["", ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}
            className="border-b border-transparent pb-1 text-sm font-medium text-charcoal/55 transition-colors hover:text-charcoal aria-pressed:border-charcoal aria-pressed:text-charcoal">
            {c || allLabel}
          </button>
        ))}
      </div>
      <div className="grid12 items-start gap-y-14 md:gap-y-24">
        {list.map((p, i) => (
          <figure key={`${p.image}-${i}`} className={SPANS[i % SPANS.length]}>
            <button type="button" className="group block w-full cursor-zoom-in overflow-hidden bg-warm" onClick={() => setIndex(i)} aria-label={`Perbesar: ${p.title}`}>
              <img src={p.image} srcSet={srcSet(p.image)} sizes="(min-width: 768px) 60vw, 100vw" alt={p.alt || p.title} loading={i < 2 ? "eager" : "lazy"} className="w-full transition duration-700 group-hover:scale-[1.025]" />
            </button>
            <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-lg">{p.title}</span>
              <span className="meta">{[p.location, p.year].filter(Boolean).join(", ")}</span>
              {(p.credit || p.license) && <span className="meta w-full">{[p.credit && `Foto: ${p.credit}`, p.license].filter(Boolean).join(", ")}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog ref={dialog} aria-label="Tampilan foto" onClose={() => setIndex(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#171717] p-5 text-[#f5f4f0] md:p-10">
        {current && (
          <div className="flex h-full flex-col gap-4">
            <div className="flex justify-end"><button type="button" onClick={() => setIndex(null)} className="text-sm focus-visible:outline-[#f5f4f0]">{labels.close}</button></div>
            <img src={current.image} alt={current.alt || current.title} className="min-h-0 flex-1 object-contain" />
            <div className="flex items-center justify-between gap-4 text-sm">
              <button type="button" onClick={() => step(-1)} className="focus-visible:outline-[#f5f4f0]">{labels.prev}</button>
              <p className="text-center text-[#f5f4f0]/75">{[current.title, current.location, current.credit && `Foto: ${current.credit}`].filter(Boolean).join(", ")}</p>
              <button type="button" onClick={() => step(1)} className="focus-visible:outline-[#f5f4f0]">{labels.next}</button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
