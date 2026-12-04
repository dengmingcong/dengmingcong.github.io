export type Site = {
  TITLE: string;
  DESCRIPTION: string;
  EMAIL: string;
  /**
   * 站点使用的语言，BCP 47 写法（如 `zh-CN`）。
   * Open Graph 的 `og:locale` 用的是下划线写法（`zh_CN`），
   * 两者指向同一个语言，只是拼写不同。
   */
  LANGUAGE: string;
  NUM_POSTS_ON_HOMEPAGE: number;
  NUM_PROJECTS_ON_HOMEPAGE: number;
};

export type Metadata = {
  TITLE: string;
  DESCRIPTION: string;
  /**
   * 完整的 `<title>` 内容。给了就用它，不给则拼成「页面标题 | 站点名」。
   * 目前只有首页用 —— 它要的是「邓明聪 · 个人博客」这一句，
   * 而不是「首页 | 邓明聪」这种没有信息量的组合。
   */
  DOCUMENT_TITLE?: string;
};

/**
 * The article metadata an article page hands down to `Head`.
 *
 * Its presence is what marks a page as an article. With it, `og:type`
 * becomes `article`, the `article:*` tags appear, and the `BlogPosting`
 * and `BreadcrumbList` structured data is emitted.
 */
export type ArticleMeta = {
  /** The article's own title — without the " | 站点名" suffix. */
  headline: string;
  /** The publish date, ISO 8601. */
  publishedTime: string;
  /**
   * When the article last changed, ISO 8601.
   *
   * The same value the sitemap's `lastmod` carries, so the page and the
   * sitemap cannot disagree about when the content changed.
   */
  modifiedTime: string;
  tags?: string[];
};

/**
 * 全站共用的分享卡片配图。
 *
 * 它只被社交平台的爬虫拉取 —— 页面里只有 `og:image` 指向它，
 * `<body>` 里没有 `<img>` —— 所以它的体积不计入首屏预算。
 */
export type OgImage = {
  PATH: string;
  WIDTH: number;
  HEIGHT: number;
  /** 描述图片内容的替代文字，供 `og:image:alt` 与 `twitter:image:alt` 使用。 */
  ALT: string;
};

export type Socials = {
  /** Machine key. Picks the icon; never shown to the reader. */
  NAME: string;
  /** The accessible name of the link. Falls back to `NAME`. */
  LABEL?: string;
  HREF: string;
}[];
