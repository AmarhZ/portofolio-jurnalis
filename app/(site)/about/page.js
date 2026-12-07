import { PageIntro, Photo, Paragraphs } from "@/components/ui";
import { getContent } from "@/lib/content";

export async function generateMetadata() { return { title: (await getContent()).about.title }; }

function List({ heading, items }) {
  return (
    <section className="grid12 gap-y-6 border-t border-charcoal pt-8">
      <h2 className="font-display text-2xl font-medium md:col-span-4">{heading}</h2>
      <ul className="md:col-span-8">
        {items.map((x, i) => (
          <li key={i} className="grid gap-1 border-b border-warm py-4 first:pt-0 sm:grid-cols-[8rem_1fr] sm:gap-6">
            <span className="meta pt-0.5">{x.year}</span>
            <span><span className="block">{x.title}</span><span className="meta">{x.detail}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function About() {
  const { about } = await getContent();
  const files = about.downloads.filter((f) => f.label && f.file);
  return (
    <>
      <PageIntro title={about.title} intro={about.intro} />
      <section className="shell grid12 gap-y-10">
        <Photo src={about.portrait} alt={about.portraitAlt} ratio="4 / 5" priority className="md:col-span-6" />
        <div className="md:col-span-5 md:col-start-8 md:pt-24">
          <h2 className="h-section">{about.bioHeading}</h2>
          <Paragraphs text={about.bio} className="mt-8 leading-[1.8]" />
        </div>
      </section>
      <div className="shell space-y-20 pt-28 md:pt-44">
        <List heading={about.experienceHeading} items={about.experience} />
        <List heading={about.recognitionHeading} items={about.recognition} />
        <section className="grid12 gap-y-6 border-t border-charcoal pt-8">
          <h2 className="font-display text-2xl font-medium md:col-span-4">{about.servicesHeading}</h2>
          <div className="grid gap-10 sm:grid-cols-2 md:col-span-8">
            {about.services.map((s, i) => (
              <div key={i}><h3 className="text-xl font-medium">{s.title}</h3><p className="mt-2 leading-relaxed text-charcoal/70">{s.text}</p></div>
            ))}
          </div>
        </section>
        {files.length > 0 && (
          <section className="grid12 gap-y-6 border-t border-charcoal pt-8">
            <h2 className="font-display text-2xl font-medium md:col-span-4">{about.downloadsHeading}</h2>
            <ul className="md:col-span-8">
              {files.map((f, i) => (
                <li key={i} className="border-b border-warm">
                  <a href={f.file} className="group flex items-baseline justify-between gap-6 py-4">
                    <span>
                      <span className="block transition-opacity duration-300 group-hover:opacity-60">{f.label}</span>
                      {f.note && <span className="meta">{f.note}</span>}
                    </span>
                    <span className="link shrink-0">Unduh PDF</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
