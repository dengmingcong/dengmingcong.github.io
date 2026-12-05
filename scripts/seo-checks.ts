import type { AstroIntegration } from "astro";
import type { PostMeta } from "./post-meta";

/*
  The length rules, in one place.

  A search engine truncates a title at roughly 30 characters and a
  description at roughly 80 — an estimate of where the result text gets
  cut, not an exact pixel budget. They are the author's own convention:
  the check exists to keep the convention honest before a post goes out,
  not to enforce a rule the search engine owns.
*/
const TITLE_MAX = 30;
const DESCRIPTION_MIN = 30;
const DESCRIPTION_MAX = 80;

/*
  Openers that say nothing about the article.

  A summary that starts with one of these spends the most valuable
  characters it has — the first line a reader sees in the search
  results — on words that would be true of any article on the site.
*/
const FILLER_OPENERS = [
  "本文介绍",
  "这篇文章讲",
  "本文讲述",
  "本文探讨",
  "本文将",
  "接下来我们",
  "下面我们",
];

/*
  Length, counted in characters.

  Every character counts as one — a Chinese character and a Latin letter
  alike. The point is a single measure the author can apply without
  having to think about which script a word is written in, and one that
  does not change its verdict because a title happens to contain a
  proper noun in English.

  Code points, not UTF-16 units: an emoji is one character, not two.
*/
function length(text: string): number {
  return [...text].length;
}

type Problem = {
  /** Which post it is. */
  id: string;
  /** Which field is at fault. */
  field: "title" | "description";
  /** What is wrong, in one line. */
  message: string;
};

/*
  Check one post.

  The problems come back as data rather than as log lines, so the rules
  can be exercised without a build.
*/
export function checkPost(post: PostMeta): Problem[] {
  const problems: Problem[] = [];

  const titleLength = length(post.title);
  if (titleLength > TITLE_MAX) {
    problems.push({
      id: post.id,
      field: "title",
      message: `标题长度为 ${titleLength} 个字符，超出上限 ${TITLE_MAX} 个字符`,
    });
  }

  const descriptionLength = length(post.description);
  if (descriptionLength < DESCRIPTION_MIN) {
    problems.push({
      id: post.id,
      field: "description",
      message: `摘要长度为 ${descriptionLength} 个字符，低于下限 ${DESCRIPTION_MIN} 个字符`,
    });
  } else if (descriptionLength > DESCRIPTION_MAX) {
    problems.push({
      id: post.id,
      field: "description",
      message: `摘要长度为 ${descriptionLength} 个字符，超出上限 ${DESCRIPTION_MAX} 个字符`,
    });
  }

  const opener = FILLER_OPENERS.find(candidate =>
    post.description.startsWith(candidate)
  );
  if (opener) {
    problems.push({
      id: post.id,
      field: "description",
      message: `摘要以「${opener}」开头，没有直接说明文章主题`,
    });
  }

  return problems;
}

/*
  The integration.

  It warns, and it does not stop the build. The author decides whether
  a given summary is worth rewriting, and a build that refused to
  finish would take that decision away — a post that is 2 characters
  over the limit is still a post. The warning names the post, the field,
  the current length and the allowed range, so that finding the line to
  rewrite does not take a manual search through every file.
*/
export function seoChecks(posts: PostMeta[]): AstroIntegration {
  return {
    name: "seo-checks",
    hooks: {
      "astro:build:done": ({ logger }) => {
        const problems = posts
          .filter(post => !post.draft)
          .flatMap(post => checkPost(post));

        for (const problem of problems) {
          logger.warn(
            `[seo] ${problem.id} 的 ${problem.field}：${problem.message}`
          );
        }

        if (problems.length === 0) {
          logger.info("标题与摘要的检查：全部通过");
        }
      },
    },
  };
}
