import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

// Only the `blog` collection is enabled. Astro Micro ships a `projects`
// collection as well, but this site does not use it (FR-027).
const blog = defineCollection({
  // The second pattern is a negation: files whose name starts with `_`
  // never enter the collection. That is what keeps `_template.md` — the
  // template the author copies from — off the site, and it gives the
  // author a place for private notes that must not be published.
  loader: glob({
    pattern: ["**/*.{md,mdx}", "!**/_*"],
    base: "./src/content/blog",
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

// Standalone pages such as `about` and the homepage `intro`. Not part of
// the `blog` collection.
const info = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/info" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
  }),
});

export const collections = { blog, info };
