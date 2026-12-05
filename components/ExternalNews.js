const isWeb = (url) => /^https?:\/\//i.test(url);

export default function ExternalNews({ heading, intro, label, items }) {
  // Hanya tautan web yang lengkap yang ditampilkan.
  const list = items.filter((x) => x.title && isWeb(x.url));
  if (!list.length) return null;
  return (
    <section aria-labelledby="media-lain" className="shell grid12 gap-y-10 pt-24 md:pt-40">
      <div className="md:col-span-4">
        <h2 id="media-lain" className="h-section">{heading}</h2>
        <p className="mt-5 max-w-sm leading-relaxed text-charcoal/70">{intro}</p>
      </div>
      <ul className="border-t border-charcoal md:col-span-8">
        {list.map((x, i) => (
          <li key={`${x.url}-${i}`} className="border-b border-warm">
            <a href={x.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-5 py-7">
              <span className="min-w-0 flex-1">
                <span className="meta block">{[x.media, x.date].filter(Boolean).join(", ")}</span>
                <span className="mt-2 block break-words font-display text-2xl leading-snug tracking-tight underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-300 group-hover:decoration-charcoal">{x.title}</span>
                {x.note && <span className="mt-2 block max-w-xl leading-relaxed text-charcoal/70">{x.note}</span>}
                <span className="link mt-4">{label}<span className="sr-only"> (terbuka di tab baru)</span></span>
              </span>
              {x.image && <span className="frame aspect-square w-20 shrink-0 sm:aspect-[4/3] sm:w-40"><img src={x.image} alt="" loading="lazy" /></span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
