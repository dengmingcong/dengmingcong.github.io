import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

/*
  The build-time projection of the blog's frontmatter.

  It exists because the two build-time consumers — the sitemap's
  `serialize` hook and the length check — run outside the page render.
  Astro's Content Collections API is not reachable from there:
  `astro.config.ts` is evaluated before the content loader is
  initialised, so `getCollection("blog")` is not an option (research.md
  D3 — three approaches tried, all of them dead ends).

  So the frontmatter is read straight off disk instead. Only three scalar
  fields are needed, and the schema in `src/content.config.ts` validates
  them again during the real build — the safety net moves up a step
  rather than disappearing.
*/

export type PostMeta = {
  /** The post's id — the path under `src/content/blog/` without the extension. */
  id: string;
  /** The route the post is served at. */
  path: string;
  title: string;
  description: string;
  /** The publish date, from the frontmatter. */
  date: Date;
  /** Whether the post is a draft. Drafts are never published. */
  draft: boolean;
  /**
   * When the post last changed, as an ISO 8601 string.
   *
   * It is the later of the publish date and the commit that last touched
   * the file. `lastmod` in the sitemap and `dateModified` in the
   * structured data both read this one value, so the two can never
   * disagree.
   */
  lastModified: string;
};

/*
  The glob is relative to this file, which lives in `scripts/` at the
  repository root — one level below `src/`.

  `query: "?raw"` asks for the file's text rather than a parsed module:
  only three scalar fields are wanted, and there is no YAML parser in
  this repository to reach for (`yaml` and `js-yaml` are both
  unresolvable under pnpm's strict isolation).
*/
const FILES = import.meta.glob("../src/content/blog/**/*.{md,mdx}", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const BLOG_DIR = "src/content/blog";

/*
  Frontmatter is the first `---` fenced block at the top of the file.
*/
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;

/*
  Pull one scalar field out of the frontmatter.

  The three fields this reads are always written on a single line. The
  value may or may not be quoted; both `date: 2026-12-03` and
  `date: "2026-12-03"` have to work.
*/
function scalar(frontmatter: string, field: string): string | undefined {
  const match = new RegExp(`^${field}:[ \\t]*(.*)$`, "m").exec(frontmatter);
  if (!match) return undefined;

  const value = match[1].trim();
  if (!value) return undefined;

  return value.replace(/^["'](.*)["']$/, "$1");
}

/*
  The commit that last touched a file, with its date.

  `%cI` is the committer date in strict ISO 8601 — the format the sitemap
  protocol accepts. The committer date is the right one: rebasing or
  amending rewrites it, which is exactly when a file's history changed.
*/
function gitCommit(file: string): { hash: string; date: Date } | undefined {
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%H%n%cI", "--", file],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();

    if (!out) return undefined;

    const [hash, iso] = out.split("\n");
    const date = new Date(iso);
    if (!hash || Number.isNaN(date.getTime())) return undefined;

    return { hash, date };
  } catch {
    // No git, no repository, or the file is not tracked. Not an error —
    // the publish date is a usable fallback.
    return undefined;
  }
}

/*
  The commits that mark where a shallow clone's history was cut off.

  A shallow clone cannot answer "when was this file last changed?"
  correctly: git only knows the commits it fetched, so it attributes a
  file to the newest one it has instead of the one that actually changed
  it. Git reports the *boundary* commit in that case — the newest commit
  the clone knows about.

  For a depth-1 clone that boundary is HEAD, so every article would get
  the build date — the one thing a `lastmod` must not be. Google warns
  about exactly this: dates that consistently say "yesterday" teach it
  to stop believing the field.
*/
function shallowBoundaries(): Set<string> {
  try {
    const dir = execFileSync("git", ["rev-parse", "--absolute-git-dir"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();

    const file = join(dir, "shallow");
    if (!existsSync(file)) return new Set();

    return new Set(
      readFileSync(file, "utf8")
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean)
    );
  } catch {
    return new Set();
  }
}

/**
 * Read every published-and-draft post's frontmatter off disk.
 *
 * The result has to be handed back as a return value. A module-level
 * constant does not survive the trip into an integration hook — vite-node
 * hands the hook `undefined` for it (research.md D3, measured). Call this
 * once and pass the array to whoever needs it.
 */
export function readPostMeta(): PostMeta[] {
  const boundaries = shallowBoundaries();
  const posts: PostMeta[] = [];

  for (const [key, raw] of Object.entries(FILES)) {
    const name = key.split("/").pop() ?? "";

    // Files starting with `_` never enter the collection — `_template.md`
    // is the one the author copies from.
    if (name.startsWith("_")) continue;

    const match = FRONTMATTER.exec(raw);
    if (!match) continue;

    const frontmatter = match[1];
    const title = scalar(frontmatter, "title");
    const description = scalar(frontmatter, "description");
    const dateText = scalar(frontmatter, "date");

    if (!title || !description || !dateText) continue;

    const date = new Date(dateText);
    if (Number.isNaN(date.getTime())) continue;

    const id = key.slice("../".length).slice(BLOG_DIR.length + 1).replace(/\.mdx?$/, "");
    if (!id) continue;

    /*
      The commit date, when it can be trusted.

      The glob's keys are relative to this file — `scripts/` sits one
      level below the repository root — so dropping the `../` leaves a
      path relative to the root, which is where the build runs from.
    */
    const file = resolve(process.cwd(), key.slice("../".length));
    const commit = gitCommit(file);

    let lastModified = date;
    if (commit && !boundaries.has(commit.hash)) {
      if (commit.date > date) lastModified = commit.date;
    } else if (commit) {
      /*
        The history is cut off at this commit, so its date is the clone's
        boundary rather than the file's real last change. Using it would
        overstate the date, which is the direction Google says erodes
        trust in the whole field. Fall back to the publish date and say so.

        `process.stderr.write` rather than `console.warn`: the repository's
        lint rules ban `console`, and this diagnostic has to reach stderr
        anyway — it is emitted while the config is being read, long before
        Astro's logger exists.
      */
      process.stderr.write(
        `[post-meta] ${id}: git 历史被截断（浅克隆），最后修改时间退回发布日期。` +
          `CI 里请给 actions/checkout 传 fetch-depth: 0。\n`
      );
    }

    posts.push({
      id,
      path: `/blog/${id}`,
      title,
      description,
      date,
      draft: scalar(frontmatter, "draft") === "true",
      lastModified: lastModified.toISOString(),
    });
  }

  return posts;
}
