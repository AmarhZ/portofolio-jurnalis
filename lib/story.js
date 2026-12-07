import { notFound } from "next/navigation";
import { getContent } from "./content";

export async function findStory(section, slug) {
  const data = (await getContent())[section];
  const index = data.items.findIndex((s) => s.slug === slug);
  if (index < 0) notFound();
  const item = data.items[index];
  const others = data.items.filter((s) => s !== item);
  const same = others.filter((s) => s.category && s.category === item.category);
  // Kategori yang sama didahulukan, sisanya diisi cerita lain sampai tiga.
  const related = [...same, ...others.filter((s) => !same.includes(s))].slice(0, 3);
  const next = data.items.length > 1 ? data.items[(index + 1) % data.items.length] : null;
  return { item, next, related, data };
}
