import Link from "next/link";
import { notFound } from "next/navigation";
import { Paragraphs, Photo, meta } from "@/components/ui";
import ShareButton from "@/components/ShareButton";
import { getContent } from "@/lib/content";

async function find(slug) {
  const { design } = await getContent();
  for (const key of ["posters", "feeds", "banners"]) {
    const list = design[key].filter((x) => x.image);
    const i = list.findIndex((x) => x.slug === slug);
    if (i >= 0) return { item: list[i], next: list.length > 1 ? list[(i + 1) % list.length] : null, design };
  }
  notFound();
}

export async function generateMetadata({ params }) {
  const { item } = await find((await params).slug);
  return { title: item.title, description: item.description.slice(0, 160), openGraph: { images: [item.image] } };
}

export default async function DesignProject({ params }) {
  const { item, next, design } = await find((await params).slug);
  const gallery = item.gallery.filter((g) => g.image);
  return (
    <article>
      <header className="shell grid12 gap-y-8 pb-12 pt-14 md:pb-20 md:pt-24">
        <div className="meta flex flex-wrap items-center justify-between gap-4 md:col-span-12"><Link href="/design" className="link">{design.backLabel}</Link><ShareButton title={item.title} /></div>
        <h1 className="display text-[clamp(2.5rem,6vw,5.5rem)] md:col-span-11">{item.title}</h1>
      </header>
      <div className="shell grid12 gap-y-12">
        <div className="md:sticky md:top-28 md:col-span-4 md:self-start">
          <p className="meta">{meta(item.client, item.year)}</p>
          <Paragraphs text={item.description} className="mt-5 max-w-md leading-relaxed text-charcoal/80" />
          {(item.role || item.tools) && (
            <dl className="mt-8 space-y-4 border-t border-warm pt-6 text-sm">
              {item.role && <div><dt className="meta">{design.roleLabel}</dt><dd className="mt-1">{item.role}</dd></div>}
              {item.tools && <div><dt className="meta">{design.toolsLabel}</dt><dd className="mt-1">{item.tools}</dd></div>}
            </dl>
          )}
        </div>
        <div className="space-y-10 md:col-span-8">
          <figure><Photo src={item.image} alt={item.alt || item.title} priority /></figure>
          {gallery.map((g, i) => (
            <figure key={i}>
              <Photo src={g.image} alt={g.caption || item.title} />
              {g.caption && <figcaption className="meta mt-3">{g.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>
      {next && (
        <div className="shell mt-28 border-t border-warm pt-10">
          <p className="meta">{design.nextLabel}</p>
          <Link href={`/design/${next.slug}`} className="h-section mt-3 inline-block transition-opacity hover:opacity-60">{next.title}</Link>
        </div>
      )}
    </article>
  );
}
