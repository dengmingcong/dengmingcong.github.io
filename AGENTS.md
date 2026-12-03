## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Project

Personal blog built with [Astro Micro](https://github.com/trevortylerlee/astro-micro).
Site config lives in `src/consts.ts` — read it before changing site metadata,
social links or page descriptions.

The interface is in Chinese, as is the article content under `src/content/blog/`.
Both should stay that way. Proper nouns — GitHub, RSS, Astro, Python, Markdown
and the like — keep their English spelling. Article URLs are `/blog/<slug>`,
matching the article's file name. They carry no trailing slash — Astro Micro
upstream writes its links that way, and `astro.config.ts` sets
`trailingSlash: "never"` with `build.format: "file"` so GitHub Pages serves
them without a redirect.

`src/content/blog/_template.md` is the article template — copy it to start a
new post. Files whose name starts with `_` never enter the collection
(`src/content.config.ts` excludes them with a `!**/_*` negation), so the
template itself never shows up on the site.

## Project layout

```text
src/
├── components/     # UI components (Astro Micro based)
├── consts.ts       # SITE / HOME / BLOG / SOCIALS
├── content/
│   ├── blog/       # articles — one file per article, `<slug>.md`
│   │               #   `_template.md` is the template (never published)
│   └── info/       # about page
├── content.config.ts  # the `blog` collection schema
├── layouts/        # Layout.astro, PostLayout.astro
├── lib/utils.ts    # cn() / formatDate() / readingTime()
├── pages/          # routes
└── styles/global.css  # Tailwind 4 + @theme fonts
```

Path alias `@/*` maps to `./src/*`.

## Upgrading the theme

Astro Micro is consumed as a source fork, not a dependency. To pull in upstream
changes:

```bash
git remote add upstream https://github.com/trevortylerlee/astro-micro.git
git fetch upstream
git diff upstream/main -- src/
```

Files in `src/components/`, `src/pages/` and `src/consts.ts` are heavily
customised and will conflict — resolve those by hand.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
