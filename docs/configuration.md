# 站点配置

绝大多数配置集中在 `src/consts.ts`：

```ts
export const SITE: Site = {
  TITLE: "邓明聪",
  DESCRIPTION:
    "邓明聪的个人博客 —— 软件测试工程师，做接口自动化测试；工作之外用 AI 做自己的产品。",
  EMAIL: "mc.deng@outlook.com",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3, // 残留：projects 集合已移除，此项无人读取
};

export const SOCIALS: Socials = [
  { NAME: "GitHub", HREF: "https://github.com/dengmingcong" },
  { NAME: "Email", LABEL: "邮件", HREF: "mailto:mc.deng@outlook.com" },
  { NAME: "RSS", HREF: "/rss.xml" },
];
```

`SOCIALS` 的 `NAME` 是机器键 —— 它决定用哪个图标，不直接展示给读者；
`LABEL` 是链接的可访问名，只有英文名不是我们想说的那个词时才需要
（目前只有 `Email` → `邮件`）。

其余构建相关配置在 `astro.config.ts`（Tailwind、MDX、sitemap、Shiki）。

> `astro.config.ts` 里设了 `trailingSlash: "never"` 和 `build.format: "file"`，
> 文章 URL 是 `/blog/<slug>`，不带结尾斜杠 —— GitHub Pages 直接命中文件，
> 不会多一次重定向。

## 界面语言

界面与文章都是**中文**，没有 i18n 层 —— 文案写在各个 `.astro` 文件里，
页面的标题与描述则集中在 `src/consts.ts` 的 `SITE` / `HOME` / `BLOG` /
`NOT_FOUND`。

- 专有名词保留英文：GitHub、RSS、Astro、Python、Markdown 等
- URL 路径保留英文：`/blog/` `/tags/` `/about/` `/archives/`
- `<html lang="zh-CN">`，RSS 的 `<language>` 是 `zh-cn`，Giscus 的 `data-lang` 是 `zh-CN`
- 日期显示为 `2026年11月23日`，时区固定为 `Asia/Shanghai`（`Asia/Shanghai` 之外
  的构建机上，frontmatter 的午夜 UTC 会被显示成前一天）
- 阅读时长按**汉字数**估算（约 400 字/分钟），英文按词数算（约 200 词/分钟）——
  中文没有空格，按词数分词只会得出「1 分钟」
- 搜索弹窗的 31 条文案在 `src/components/PageFind.astro` 的 `translations` 里；
  搜索词用「」包住，中文与西文都能读通
