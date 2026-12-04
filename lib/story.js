import { notFound } from "next/navigation";
import { getContent } from "./content";

export async function findStory(section, slug) {
  const data = (await getContent())[section];
  const index = data.items.findIndex((s) => s.slug === slug);
  if (index < 0) notFound();
  const next = data.items.length > 1 ? data.items[(index + 1) % data.items.length] : null;
  return { item: data.items[index], next, data };
}
