import Story from "@/components/Story";
import { findStory } from "@/lib/story";

export async function generateMetadata({ params }) {
  const { item } = await findStory("essays", (await params).slug);
  return { title: item.title, description: item.excerpt, openGraph: { images: item.cover ? [item.cover] : [] } };
}

export default async function Page({ params }) {
  const story = await findStory("essays", (await params).slug);
  return <Story story={story} base="/photo-essays" labels={{ back: story.data.backLabel, next: story.data.nextLabel }} />;
}
