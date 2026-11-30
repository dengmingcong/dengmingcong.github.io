import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/*
  The site's own timezone.

  The frontmatter timestamps are midnight UTC, so a build running west of
  Greenwich would otherwise render the date one day early — the built
  pages would say "2026年11月22日" for a post dated the 23rd. Pinning the
  zone makes the output depend on the post, not on the machine that
  happened to build it.
*/
const TIME_ZONE = "Asia/Shanghai";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: TIME_ZONE,
  }).format(date);
}

/*
  Reading time.

  A whitespace word count only works for space-separated scripts. The
  posts are written in Chinese, which does not put spaces between words,
  so every article came out as "1 min read".

  Han characters are counted individually instead — around 400 per minute
  is the usual estimate for Chinese reading — while the Latin words in the
  same post (code, identifiers, English terms) are still counted as words
  at the usual 200 per minute.
*/
const CJK_PATTERN = /[㐀-䶿一-鿿豈-﫿]/g;

export function readingTime(html: string) {
  const textOnly = html.replace(/<[^>]+>/g, "");

  const cjkChars = textOnly.match(CJK_PATTERN)?.length ?? 0;
  const latinWords = textOnly
    .replace(CJK_PATTERN, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  const minutes = Math.max(1, Math.round(cjkChars / 400 + latinWords / 200));
  return `阅读约 ${minutes} 分钟`;
}
