// The Learn and Reference pages, in order, with their addresses. A page's
// address is its file name without the number in front: 03-text.md is /learn/text.
import { getCollection, type CollectionEntry } from "astro:content";
import { url } from "./site";

export type Section = "learn" | "reference";

export interface DocPage<S extends Section = Section> {
  entry: CollectionEntry<S>;
  slug: string;
  href: string;
  title: string;
  description: string;
}

export async function pages<S extends Section>(section: S): Promise<DocPage<S>[]> {
  const entries = (await getCollection(section)) as CollectionEntry<S>[];
  return entries
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => {
      const slug = entry.id.replace(/^\d+-/, "");
      return { entry, slug, href: url(`/${section}/${slug}`), title: entry.data.title, description: entry.data.description };
    });
}

export interface NavGroup {
  heading?: string;
  links: { href: string; label: string; number?: number }[];
}
