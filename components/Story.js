import Link from "next/link";
import { Photo, Paragraphs, meta } from "./ui";
import ShareButton from "./ShareButton";

function Figure({ src, alt, caption, credit, ratio, className }) {
  if (!src) return null;
  return (
    <figure className={className}>
      <Photo src={src} alt={alt || caption} ratio={ratio} />
      {(caption || credit) && (
        <figcaption className="meta mt-3 max-w-xl">
          {caption}{caption && credit ? " " : ""}{credit && <span>Foto: {credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}

function Block({ b }) {
  switch (b.type) {
    case "foto-penuh":
      return <Figure src={b.image} caption={b.caption} credit={b.credit} className="md:col-span-12" />;
    case "foto-sedang":
      return <Figure src={b.image} caption={b.caption} credit={b.credit} className="md:col-span-8 md:col-start-4" />;
    case "dua-foto":
      return (
        <>
          <Figure src={b.image} caption={b.caption} credit={b.credit} ratio="4 / 5" className="md:col-span-5" />
          <Figure src={b.image2} caption={b.caption2} credit={b.credit2} ratio="3 / 2" className="md:col-span-7 md:self-end" />
        </>
      );
    case "kutipan":
      return <blockquote className="h-section py-6 md:col-span-9 md:col-start-3">{b.text}</blockquote>;
    case "subjudul":
      return <h2 className="font-display text-3xl font-medium tracking-tight md:col-span-6 md:col-start-4">{b.text}</h2>;
    default:
      return <Paragraphs text={b.text} className="max-w-[68ch] text-[1.075rem] leading-[1.8] md:col-span-7 md:col-start-4 lg:col-span-6 lg:col-start-4" />;
  }
}

export default function Story({ story, base, labels }) {
  const { item, next, related } = story;
  return (
    <article>
      <header className="shell grid12 gap-y-8 pb-12 pt-14 md:pb-20 md:pt-24">
        <div className="meta flex flex-wrap items-center justify-between gap-4 md:col-span-12"><Link href={base} className="link">{labels.back}</Link><ShareButton title={item.title} /></div>
        <h1 className="display text-[clamp(2.75rem,7vw,6.5rem)] md:col-span-11">{item.title}</h1>
        <dl className="meta space-y-1 md:col-span-3">
          <div><dt className="sr-only">Lokasi dan waktu</dt><dd>{meta(item.location, item.date)}</dd></div>
          <div><dt className="sr-only">Kategori</dt><dd>{item.category}</dd></div>
          <div><dt className="sr-only">Penulis</dt><dd>{item.credit}</dd></div>
        </dl>
        <p className="lead max-w-2xl md:col-span-7 md:col-start-6">{item.excerpt}</p>
      </header>
      <div className="shell">
        <Photo src={item.cover} alt={item.coverAlt} priority className="max-h-[88vh] min-h-72 w-full" ratio="16 / 9" />
        {item.coverCredit && <p className="meta mt-3">Foto: {item.coverCredit}</p>}
      </div>
      <div className="shell grid12 gap-y-12 pt-16 md:gap-y-24 md:pt-28">
        {item.blocks.map((b, i) => <Block key={i} b={b} />)}
      </div>
      {related.length > 0 ? (
        <section aria-labelledby="related" className="shell mt-28 border-t border-warm pt-10 md:mt-40">
          <h2 id="related" className="h-section">{labels.related}</h2>
          <div className="grid12 mt-10 gap-y-12">
            {related.map((r) => (
              <Link key={r.slug} href={`${base}/${r.slug}`} className="group md:col-span-4">
                <Photo src={r.cover} alt={r.coverAlt} ratio="3 / 2" />
                <p className="meta mt-4">{meta(r.category, r.date)}</p>
                <h3 className="mt-2 font-display text-2xl font-medium leading-tight tracking-tight underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-300 group-hover:decoration-charcoal">{r.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      ) : next && (
        <div className="shell mt-28 border-t border-warm pt-10">
          <p className="meta">{labels.next}</p>
          <Link href={`${base}/${next.slug}`} className="h-section mt-3 inline-block transition-opacity hover:opacity-60">{next.title}</Link>
        </div>
      )}
    </article>
  );
}
