"use client";
import { useEffect, useRef, useState } from "react";

export default function DesignGrid({ items, columns, closeLabel, ratio }) {
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const current = index === null ? null : items[index];

  useEffect(() => {
    const el = dialog.current;
    if (index !== null && !el.open) el.showModal();
    if (index === null && el.open) el.close();
  }, [index]);

  return (
    <>
      <ul className={`grid items-start gap-x-5 gap-y-12 md:gap-x-8 md:gap-y-16 ${columns}`}>
        {items.map((p, i) => (
          <li key={`${p.image}-${i}`}>
            <figure>
              <button type="button" onClick={() => setIndex(i)} aria-label={`Perbesar: ${p.title}`} className="group block w-full cursor-zoom-in overflow-hidden bg-warm">
                <img src={p.image} alt={p.alt || p.title} loading="lazy" style={ratio ? { aspectRatio: ratio } : undefined} className={`w-full transition duration-700 group-hover:scale-[1.025] ${ratio ? "object-cover" : ""}`} />
              </button>
              <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-display text-lg">{p.title}</span>
                <span className="meta">{[p.client, p.year].filter(Boolean).join(", ")}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label="Tampilan desain" onClose={() => setIndex(null)} onClick={(e) => e.target === dialog.current && setIndex(null)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-charcoal p-5 text-paper md:p-10">
        {current && (
          <div className="flex h-full flex-col gap-4">
            <div className="flex justify-end"><button type="button" onClick={() => setIndex(null)} className="text-sm focus-visible:outline-paper">{closeLabel}</button></div>
            <img src={current.image} alt={current.alt || current.title} className="min-h-0 flex-1 object-contain" />
            <p className="text-center text-sm text-paper/75">{[current.title, current.client].filter(Boolean).join(", ")}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
