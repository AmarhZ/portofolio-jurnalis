import { PageIntro, StoryGrid } from "@/components/ui";
import { getContent } from "@/lib/content";

export async function generateMetadata() { return { title: (await getContent()).essays.title }; }

export default async function Essays() {
  const { essays } = await getContent();
  return (
    <>
      <PageIntro title={essays.title} intro={essays.intro} />
      <section className="shell"><h2 className="sr-only">{essays.title}</h2><StoryGrid items={essays.items} base="/photo-essays" /></section>
    </>
  );
}
