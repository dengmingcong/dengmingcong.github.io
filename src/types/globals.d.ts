/**
 * Per-post last modification times, keyed by post id, as ISO 8601 strings.
 *
 * `astro.config.ts` computes these while it reads the config — the
 * article files' publish dates and their last commit dates — and injects
 * them through `vite.define`. That is how a value produced at config
 * time reaches the components that render.
 *
 * The article pages read it for `dateModified`, and the sitemap reads
 * the same map for `lastmod`. One source, so the two cannot disagree:
 * a page claiming one modification date while its sitemap entry claims
 * another is the kind of inconsistency that makes a search engine stop
 * believing the field.
 */
declare const __POST_LAST_MODIFIED__: Record<string, string>;
