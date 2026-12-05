import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import rehypeCallouts from "rehype-callouts";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { rehypeTableWrapper } from "./src/utils/rehypeTableWrapper";
import { readPostMeta } from "./scripts/post-meta";
import { seoChecks } from "./scripts/seo-checks";

/*
  The callout titles are Chinese — the plugin's built-in ones are English
  ("Note", "Warning"), which would be the only English on the page in an
  otherwise Chinese article.

  Only the words are replaced: the plugin merges these over the GitHub
  theme's configuration, so the icons stay the ones it ships.
*/
const CALLOUT_TITLES = {
  note: "提示",
  tip: "技巧",
  important: "重要",
  warning: "警告",
  caution: "注意",
};

/*
  Read the blog's frontmatter once, here at the top of the config.

  Two build-time consumers need it, and neither of them is a page: the
  sitemap's `serialize` hook, and the length check that warns about
  titles and descriptions that are too long. Astro's Content Collections
  API is not reachable from either — the config is evaluated before the
  content loader is initialised — so `scripts/post-meta.ts` reads the
  files off disk instead.

  Reading once and handing the result to both keeps the two answers
  identical, which is the point: the sitemap's `lastmod` and the
  article's `dateModified` have to describe the same moment.
*/
const posts = readPostMeta();

/*
  The same map, keyed by post id, injected into the app.

  The article pages need the modification date too — for the structured
  data's `dateModified`. `vite.define` is how a value computed while the
  config is read reaches the components that render.
*/
const lastModifiedById = Object.fromEntries(
  posts.map(post => [post.id, post.lastModified])
);

/*
  The same dates, keyed by the route instead of the id.

  The sitemap deals in URLs and the article pages deal in ids, so the
  lookup happens in two different keys — but the value behind them is one
  and the same, which is the point: the sitemap's `lastmod` and the
  article's `dateModified` have to describe the same moment.

  Drafts are left out. A draft has no page, and a date attached to
  nothing is a claim nobody can check.
*/
const lastModifiedByPath = new Map(
  posts.filter(post => !post.draft).map(post => [post.path, post.lastModified])
);

export default defineConfig({
  site: "https://dengmingcong.github.io/",

  /*
    URLs carry no trailing slash — `/blog/<slug>`, not
    `/blog/<slug>/`. Astro Micro upstream writes its links this
    way, and the two are different URLs by RFC 3986 (the slashed form
    ends in an empty path segment), so one of them has to be picked and
    the other redirected away.

    `build.format: "file"` is what makes this work on GitHub Pages.
    The default `"directory"` writes `blog/<slug>/index.html`,
    and Pages serves that as `/blog/<slug>/` — it redirects the
    extensionless form to the slashed one, which is the opposite of
    what we want. With `"file"` the page is written as
    `blog/<slug>.html`, and Pages serves it at `/blog/<slug>`
    directly, no redirect.
  */
  trailingSlash: "never",
  build: { format: "file" },

  integrations: [
    mdx(),
    sitemap({
      /*
        The four namespace declarations the sitemap format offers, all of
        them switched off.

        They exist for sites that carry news items, for multilingual
        sites that need to point at the same page in several languages,
        for sites with image or video pages. This site has none of those,
        so the declarations are empty shells — every one of them adds a
        line of attributes to the root element and describes nothing.
      */
      namespaces: {
        news: false,
        xhtml: false,
        image: false,
        video: false,
      },

      /*
        The last-modified date, on the article pages only.

        A search engine reads `lastmod` as "this page changed recently,
        come back and look again" — so it is worth writing only when it
        is true. The static pages are rebuilt on every deploy, and a
        timestamp that moves every time is not a modification date; it is
        noise that teaches the engine to stop reading the field.

        The date itself comes from the same source as the article's
        `dateModified`, so the two can never disagree — they are the
        same ISO 8601 string, character for character.

        `serialize` has to *return* the item — it is given a copy, and
        changing it in place would do nothing at all.
      */
      serialize(item) {
        const lastModified = lastModifiedByPath.get(new URL(item.url).pathname);

        return lastModified ? { ...item, lastmod: lastModified } : item;
      },
    }),

    /*
      The title and description check.

      It is handed the posts that were read at the top of this file, so
      the frontmatter is parsed exactly once — the integration consumes
      what it is given and never goes looking for the files itself.
    */
    seoChecks(posts),
  ],
  vite: {
    plugins: [tailwindcss()],
    define: {
      __POST_LAST_MODIFIED__: JSON.stringify(lastModifiedById),
    },
  },
  markdown: {
    /*
      The `unified` processor rather than Astro 7's default Sätteri.

      Sätteri has its own plugin API, which the standard rehype plugins do
      not speak — `rehype-callouts` and every other remark/rehype plugin
      published on npm are unified transformers. Astro still ships
      `@astrojs/markdown-remark`, so the unified pipeline is available; it
      is simply not the default any more.

      Two plugins run here:

        rehypeCallouts      turns `> [!NOTE]` blockquotes into callout
                            boxes with an icon and a title
        rehypeTableWrapper  wraps every table in a scrollable container
                            so a wide table scrolls inside the article
                            instead of pushing the page sideways
    */
    processor: unified({
      rehypePlugins: [
        [
          rehypeCallouts,
          {
            theme: "github",
            callouts: Object.fromEntries(
              Object.entries(CALLOUT_TITLES).map(([type, title]) => [
                type,
                { title },
              ])
            ),
          },
        ],
        rehypeTableWrapper,
      ],
    }),
    shikiConfig: {
      theme: "css-variables",
      transformers: [
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
      ],
    },
  },
});
