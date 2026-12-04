import Gallery from "@/components/Gallery";
import { PageIntro } from "@/components/ui";
import { getContent } from "@/lib/content";

export async function generateMetadata() { return { title: (await getContent()).portfolio.title }; }

export default async function Portfolio() {
  const { portfolio } = await getContent();
  return (
    <>
      <PageIntro title={portfolio.title} intro={portfolio.intro} />
      <Gallery photos={portfolio.photos} allLabel={portfolio.allLabel} labels={portfolio.viewer} />
    </>
  );
}
