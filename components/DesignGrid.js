import Link from "next/link";
import { Photo } from "./ui";

export default function DesignGrid({ items, columns, ratio }) {
  return (
    <ul className={`grid items-start gap-x-5 gap-y-12 md:gap-x-8 md:gap-y-16 ${columns}`}>
      {items.map((p, i) => (
        <li key={p.slug || i}>
          <Link href={`/design/${p.slug}`} className="group block">
            <Photo src={p.image} alt={p.alt || p.title} ratio={ratio} />
            <span className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-display text-lg underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-300 group-hover:decoration-charcoal">{p.title}</span>
              <span className="meta">{[p.client, p.year].filter(Boolean).join(", ")}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
