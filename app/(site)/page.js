import Link from "next/link";
import { getContent } from "@/lib/content";
import { safeHref } from "@/lib/safe";
import { Photo, StoryGrid, TextLink } from "@/components/ui";

export default async function Home() {
  const { home, journalism, site } = await getContent();
  const more = journalism.items.slice(3, 7);
  return (
    <>
      <section>
        <Photo src={home.heroImage} alt={home.heroAlt} priority className="-mt-[calc(4.5rem+1px)] h-[calc(56svh+4.5rem)] min-h-96 w-full md:h-svh lg:-mt-[calc(5rem+1px)]" />
        <div className="shell grid12 gap-y-8 pt-8 md:pt-12">
          <p className="meta md:col-span-12">{home.heroCaption}</p>
          <h1 className="h-page md:col-span-12">{home.title}</h1>
          <div className="md:col-span-6 md:col-start-6 lg:col-span-5 lg:col-start-7">
            <p className="lead">{site.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-8">
              <Link href={safeHref(home.primaryHref)} className="btn">{home.primaryLabel}</Link>
              <TextLink href={home.secondaryHref}>{home.secondaryLabel}</TextLink>
            </div>
          </div>
        </div>
      </section>

      <section className="shell grid12 gap-y-12 pt-28 md:pt-48">
        <h2 className="h-section max-w-3xl md:col-span-9">{home.selectedHeading}</h2>
        {home.tiles.map((t, i) => (
          <Link key={i} href={safeHref(t.href)} className={["md:col-span-5", "md:col-span-4 md:mt-32", "md:col-span-3 md:mt-12"][i % 3]}>
            <Photo src={t.image} alt={t.title} ratio={["4 / 5", "3 / 4", "3 / 4"][i % 3]} />
            <h3 className="mt-5 text-2xl font-medium tracking-tight">{t.title}</h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-charcoal/65">{t.text}</p>
          </Link>
        ))}
      </section>

      <section className="shell pt-28 md:pt-48">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-20">
          <h2 className="h-section">{home.essaysHeading}</h2>
          <TextLink href="/journalism">{home.essaysLink}</TextLink>
        </div>
        <StoryGrid items={journalism.items.slice(0, 3)} base="/journalism" />
      </section>

      {more.length > 0 && (
      <section className="shell grid12 gap-y-10 pt-28 md:pt-48">
        <div className="md:col-span-4">
          <h2 className="h-section">{home.journalismHeading}</h2>
          <div className="mt-6"><TextLink href="/journalism">{home.journalismLink}</TextLink></div>
        </div>
        <ul className="border-t border-charcoal md:col-span-8">
          {more.map((a) => (
            <li key={a.slug} className="border-b border-warm">
              <Link href={`/journalism/${a.slug}`} className="grid gap-2 py-7 transition-opacity hover:opacity-60 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <span className="meta pt-1">{a.date}</span>
                <span className="font-display text-2xl leading-snug tracking-tight">{a.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      )}

      <section className="shell grid12 gap-y-8 pt-28 md:pt-48">
        <Photo src={home.aboutImage} alt={home.aboutHeading} ratio="4 / 5" className="md:col-span-4 md:col-start-2" />
        <div className="self-center md:col-span-5 md:col-start-7">
          <h2 className="h-section">{home.aboutHeading}</h2>
          <p className="lead mt-6">{home.aboutText}</p>
          <div className="mt-8"><TextLink href="/about">{home.aboutLink}</TextLink></div>
        </div>
      </section>
    </>
  );
}
