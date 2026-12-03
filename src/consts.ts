import type { Metadata, Site, Socials } from "@types";

export const SITE: Site = {
  TITLE: "邓明聪",
  DESCRIPTION:
    "邓明聪的个人博客 —— 软件测试工程师，做接口自动化测试；工作之外用 AI 做自己的产品。",
  EMAIL: "mc.deng@outlook.com",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3,
};

export const HOME: Metadata = {
  TITLE: "首页",
  DESCRIPTION:
    "邓明聪的个人博客 —— 软件测试工程师，做接口自动化测试；工作之外用 AI 做自己的产品。",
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
