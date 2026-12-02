import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "@consts";

export async function GET(context) {
  const posts = (await getCollection("blog"))
    .filter(post => !post.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  return rss({
    title: SITE.TITLE,
    description: SITE.DESCRIPTION,
    site: context.site,
    items: posts.map(post => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      /*
        An absolute URL, so the feed keeps the site's extensionless
        shape. The RSS integration appends a trailing slash to a
        relative link — its own `trailingSlash` option, defaulting to
        true — and that option also decides the channel's own `<link>`,
        which should stay `https://dengmingcong.github.io/`.
      */
      link: new URL(`/blog/${post.id}`, context.site).href,
      categories: post.data.tags,
    })),
    customData: `<language>zh-cn</language>`,
  });
}
