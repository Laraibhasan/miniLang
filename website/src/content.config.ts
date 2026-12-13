// The Learn and Reference pages are Markdown files in src/content. Each file
// is one page; its file name is the end of its address (learn/variables).
// Every ```minilang example in them is run by scripts/check-examples.mjs.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const page = z.object({
  title: z.string(),
  description: z.string(),
  order: z.number(), // position in the sidebar and in the next/previous links
});

export const collections = {
  learn: defineCollection({ loader: glob({ pattern: "*.md", base: "./src/content/learn" }), schema: page }),
  reference: defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/reference" }),
    schema: page.extend({ group: z.string() }), // the sidebar heading it sits under
  }),
};
