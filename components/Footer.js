import Link from "next/link";
import { safeHref } from "@/lib/safe";

export default function Footer({ site, footer, groups }) {
  return (
    <footer className="mt-28 bg-charcoal text-paper md:mt-44">
      <div className="shell grid12 gap-y-12 py-16 md:py-24">
        <div className="md:col-span-6">
          <h2 className="h-section max-w-lg">{footer.heading}</h2>
          <a href={`mailto:${site.email}`} className="mt-8 inline-block border-b border-paper/40 pb-1 text-lg transition-colors hover:border-paper">{site.email}</a>
        </div>
        {groups.map((g, i) => (
          <div key={i} className="md:col-span-2">
            <p className="mb-4 text-sm text-grey">{g.label}</p>
            <ul className="space-y-2 text-sm">
              {g.links.map((l, j) => <li key={j}><Link href={safeHref(l.href)} className="transition-opacity hover:opacity-60">{l.label}</Link></li>)}
            </ul>
          </div>
        ))}
        <div className="md:col-span-2">
          <p className="mb-4 text-sm text-grey">{footer.socialLabel}</p>
          <ul className="space-y-2 text-sm">
            {footer.socials.map((s, i) => <li key={i}><a href={safeHref(s.href)} target="_blank" rel="noreferrer" className="transition-opacity hover:opacity-60">{s.label}</a></li>)}
          </ul>
        </div>
        <p className="border-t border-paper/15 pt-6 text-sm text-grey md:col-span-12">{footer.copyright}</p>
      </div>
    </footer>
  );
}
