import DesignGrid from "@/components/DesignGrid";
import { PageIntro } from "@/components/ui";
import { getContent } from "@/lib/content";

export async function generateMetadata() { return { title: (await getContent()).design.title }; }

const GROUPS = [
  { id: "poster", items: "posters", heading: "posterHeading", intro: "posterIntro", columns: "grid-cols-2 md:grid-cols-3" },
  { id: "feed", items: "feeds", heading: "feedHeading", intro: "feedIntro", columns: "grid-cols-2 md:grid-cols-3", ratio: "4 / 5", size: "Ukuran 1080 × 1350 px (4:5), format feed Instagram" },
  { id: "banner", items: "banners", heading: "bannerHeading", intro: "bannerIntro", columns: "grid-cols-1 md:grid-cols-2", ratio: "2 / 1", size: "Ukuran 1000 × 500 mm (2:1)" },
];

export default async function Design() {
  const { design } = await getContent();
  const groups = GROUPS.filter((g) => design[g.items].some((x) => x.image));
  return (
    <>
      <PageIntro title={design.title} intro={design.intro} />
      {groups.length > 1 && (
        <nav aria-label="Kategori desain" className="shell flex flex-wrap gap-x-7 gap-y-3 border-b border-warm pb-5">
          {groups.map((g) => <a key={g.id} href={`#${g.id}`} className="border-b border-transparent pb-1 text-sm font-medium text-charcoal/60 transition-colors hover:border-charcoal hover:text-charcoal">{design[g.heading]}</a>)}
        </nav>
      )}
      {groups.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="shell grid12 scroll-mt-28 gap-y-10 pt-16 md:pt-28">
          <div className="md:col-span-4">
            <h2 id={`${g.id}-h`} className="h-section">{design[g.heading]}</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-charcoal/70">{design[g.intro]}</p>
            {g.size && <p className="meta mt-3">{g.size}</p>}
          </div>
          <div className="md:col-span-12"><DesignGrid items={design[g.items].filter((x) => x.image)} columns={g.columns} ratio={g.ratio} closeLabel={design.closeLabel} /></div>
        </section>
      ))}
    </>
  );
}
