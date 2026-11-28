import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

// Only the `blog` collection is enabled. Astro Micro ships a `projects`
// collection as well, but this site does not use it (FR-027).
const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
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
