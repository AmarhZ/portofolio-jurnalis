import Articles from "@/components/Articles";
import { PageIntro } from "@/components/ui";
import { getContent } from "@/lib/content";

export async function generateMetadata() { return { title: (await getContent()).journalism.title }; }

export default async function Journalism() {
  const { journalism } = await getContent();
  return (
    <>
      <PageIntro title={journalism.title} intro={journalism.intro} />
      <Articles items={journalism.items} allLabel={journalism.allLabel} />
    </>
  );
}
