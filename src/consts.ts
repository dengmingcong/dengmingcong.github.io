import type { Metadata, OgImage, Site, Socials } from "@types";

export const SITE: Site = {
  TITLE: "邓明聪",
  DESCRIPTION:
    "邓明聪的个人博客 —— 软件测试工程师，做接口自动化测试；工作之外用 AI 做自己的产品。",
  EMAIL: "mc.deng@outlook.com",
  LANGUAGE: "zh-CN",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3,
};

export const HOME: Metadata = {
  TITLE: "首页",
  DESCRIPTION:
    "邓明聪的个人博客 —— 软件测试工程师，做接口自动化测试；工作之外用 AI 做自己的产品。",
  DOCUMENT_TITLE: "邓明聪 · 个人博客",
};

/*
  全站共用的分享卡片配图。

  路径不变 —— 换图时只换文件内容，不换文件名，站点里也就不会留下
  指向旧图的引用。

  尺寸 1200 × 630（比例 1.91:1），与社交平台裁切卡片的比例一致，
  图上的标题与副标题在裁切后仍然完整可见。`WIDTH` 与 `HEIGHT`
  要与 `og:image:width` / `og:image:height` 保持一致。

  替代文字取站点对自身的描述 —— 图上画的就是这些内容。
*/
export const OG_IMAGE: OgImage = {
  PATH: "/og-default.jpg",
  WIDTH: 1200,
  HEIGHT: 630,
  ALT: SITE.DESCRIPTION,
};

export const BLOG: Metadata = {
  TITLE: "博客",
  DESCRIPTION: "接口自动化测试的实践与思考，以及用 AI 做自己的产品。",
};

export const NOT_FOUND: Metadata = {
  TITLE: "404",
  DESCRIPTION: "你访问的页面不存在，或者已经被移除。",
};

/*
  `NAME` is the machine key — it picks the icon in `SocialIcon` and the
  filter in `Footer`, so it stays English and stable. `LABEL` is what the
  reader sees and hears: the accessible name of the link. It is only
  needed where the English name is not the word we want to say, which
  for now is just "Email" → "邮件".
*/
export const SOCIALS: Socials = [
  {
    NAME: "GitHub",
    HREF: "https://github.com/dengmingcong",
  },
  {
    NAME: "Email",
    LABEL: "邮件",
    HREF: "mailto:mc.deng@outlook.com",
  },
  {
    NAME: "RSS",
    HREF: "/rss.xml",
  },
];
