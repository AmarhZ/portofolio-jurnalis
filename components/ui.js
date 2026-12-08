import Link from "next/link";
import { safeHref } from "@/lib/safe";
import { srcSet } from "@/lib/img";

export function Photo({ src, alt, ratio, className = "", priority = false, sizes }) {
  return (
    <span className={`frame ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      {src ? <img src={src} srcSet={srcSet(src)} sizes={sizes || (priority ? "100vw" : "(min-width: 768px) 50vw, 100vw")} alt={alt || ""} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} /> : null}
    </span>
  );
}

export const Paragraphs = ({ text, className = "" }) => (
  <div className={`space-y-5 ${className}`}>
    {String(text || "").split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
  </div>
);

export const TextLink = ({ href, children }) => <Link href={safeHref(href)} className="link">{children}</Link>;

export function PageIntro({ title, intro }) {
  return (
    <section className="shell grid12 gap-y-8 pb-16 pt-16 md:pb-28 md:pt-28">
      <h1 className="h-page md:col-span-12">{title}</h1>
      <p className="lead max-w-xl md:col-span-6 md:col-start-7">{intro}</p>
    </section>
  );
}

export const meta = (...parts) => parts.filter(Boolean).join(", ");

// Pola grid asimetris yang berulang setiap tiga cerita.
const LAYOUT = [
  { box: "md:col-span-8", ratio: "3 / 2" },
  { box: "md:col-span-4 md:mt-40", ratio: "4 / 5" },
  { box: "md:col-span-7 md:col-start-4", ratio: "16 / 11" },
];

export function StoryGrid({ items, base }) {
  return (
    <div className="grid12 gap-y-16 md:gap-y-28">
      {items.map((s, i) => {
        const l = LAYOUT[i % 3];
        return (
          <article key={s.slug} className={l.box}>
            <Link href={`${base}/${s.slug}`} className="group block">
              <Photo src={s.cover} alt={s.coverAlt} ratio={l.ratio} priority={i === 0} />
              <p className="meta mt-5">{meta(s.location, s.date)}</p>
              <h3 className="mt-2 max-w-2xl font-display text-2xl font-medium leading-tight tracking-tight underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-300 group-hover:decoration-charcoal md:text-4xl">{s.title}</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-charcoal/70">{s.excerpt}</p>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
