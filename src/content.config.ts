import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

// Only the `blog` collection is enabled. Astro Micro ships a `projects`
// collection as well, but this site does not use it (FR-027).
const blog = defineCollection({
  /*
    Each post is a directory: `src/content/blog/stoma/index.md` is the
    post `stoma`, and the images that belong to it sit beside it. The
    directory name is the id, and the `index.md` inside it only says
    which file holds the article.

    The second pattern is a negation: any path segment starting with
    `_` keeps a file out of the collection. That is what keeps
    `_template/` — the template the author copies from — off the site,
    and it gives the author a place for private notes that must not be
    published. It has to match the rule `scripts/post-meta.ts` applies,
    or the two halves of the build disagree about what a post is.
  */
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
