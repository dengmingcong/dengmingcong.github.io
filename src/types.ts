export type Site = {
  TITLE: string;
  DESCRIPTION: string;
  EMAIL: string;
  NUM_POSTS_ON_HOMEPAGE: number;
  NUM_PROJECTS_ON_HOMEPAGE: number;
};

export type Metadata = {
  TITLE: string;
  DESCRIPTION: string;
};

export type Socials = {
  /** Machine key. Picks the icon; never shown to the reader. */
  NAME: string;
  /** The accessible name of the link. Falls back to `NAME`. */
  LABEL?: string;
  HREF: string;
}[];
