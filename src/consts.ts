import type { Metadata, Site, Socials } from "@types";

export const SITE: Site = {
  TITLE: "dengmingcong",
  DESCRIPTION: "Notes on Python, automated testing, and engineering practice.",
  EMAIL: "mc.deng@outlook.com",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3,
};

export const HOME: Metadata = {
  TITLE: "Home",
  DESCRIPTION: "Notes on Python, automated testing, and engineering practice.",
};

export const BLOG: Metadata = {
  TITLE: "Blog",
  DESCRIPTION: "A collection of articles on topics I am passionate about.",
};

export const SOCIALS: Socials = [
  {
    NAME: "GitHub",
    HREF: "https://github.com/dengmingcong",
  },
  {
    NAME: "Email",
    HREF: "mailto:mc.deng@outlook.com",
  },
  {
    NAME: "RSS",
    HREF: "/rss.xml",
  },
];
