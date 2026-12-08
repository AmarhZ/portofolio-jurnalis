"use client";
import Link from "next/link";
import { useState } from "react";
import { srcSet } from "@/lib/img";

export default function Articles({ items, allLabel }) {
  const categories = [...new Set(items.map((a) => a.category).filter(Boolean))];
  const [filter, setFilter] = useState("");
  const list = filter ? items.filter((a) => a.category === filter) : items;
  const [lead, ...rest] = list;
  return (
    <div className="shell">
      <div className="flex flex-wrap gap-x-7 gap-y-3 border-b border-charcoal pb-5" role="group" aria-label="Filter rubrik">
        {["", ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}
            className="border-b border-transparent pb-1 text-sm font-medium text-charcoal/55 transition-colors hover:text-charcoal aria-pressed:border-charcoal aria-pressed:text-charcoal">
            {c || allLabel}
          </button>
        ))}
      </div>
      {lead && (
        <Link href={`/journalism/${lead.slug}`} className="grid12 gap-y-6 border-b border-warm py-10 md:py-16">
          <span className="frame aspect-[3/2] md:col-span-8"><img src={lead.cover} srcSet={srcSet(lead.cover)} sizes="(min-width: 768px) 66vw, 100vw" alt={lead.coverAlt} /></span>
          <span className="self-end md:col-span-4">
            <span className="meta block">{[lead.category, lead.date].filter(Boolean).join(", ")}</span>
            <span className="h-section mt-3 block">{lead.title}</span>
            <span className="mt-4 block leading-relaxed text-charcoal/70">{lead.excerpt}</span>
          </span>
        </Link>
      )}
      <ul>
        {rest.map((a) => (
          <li key={a.slug} className="border-b border-warm">
            <Link href={`/journalism/${a.slug}`} className="grid12 items-start gap-y-4 py-9">
              <span className="meta md:col-span-2">{a.date}<br />{a.category}</span>
              <span className="md:col-span-6">
                <span className="block font-display text-2xl leading-snug tracking-tight md:text-3xl">{a.title}</span>
                <span className="mt-3 block max-w-xl leading-relaxed text-charcoal/70">{a.excerpt}</span>
              </span>
              <span className="frame aspect-[4/3] md:col-span-3 md:col-start-10"><img src={a.cover} srcSet={srcSet(a.cover)} sizes="(min-width: 768px) 25vw, 100vw" alt={a.coverAlt} loading="lazy" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
