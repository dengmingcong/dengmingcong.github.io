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
matching the article's directory name. They carry no trailing slash — Astro
Micro upstream writes its links that way, and `astro.config.ts` sets
`trailingSlash: "never"` with `build.format: "file"` so GitHub Pages serves
them without a redirect.

Each article is a directory: `src/content/blog/<slug>/index.md` holds the
article, and the images that belong to it sit beside it in the same
directory. Reference them with a relative path — `![](./cover.png)` — and
Astro optimizes them (PNG → WebP) and serves them from `/_astro/`. The
directory name is the post's id, so `src/content/blog/stoma/index.md` is the
post `stoma` and is served at `/blog/stoma`.

Images in an article get a rounded corner, a hairline border and a soft
shadow by default — see the `prose-img:` rules in `src/styles/global.css`.
Nothing has to be written per image.

`src/content/blog/_template/` is the article template — copy the directory
to start a new post. Any path segment starting with `_` never enters the
collection (`src/content.config.ts` excludes them with a `!**/_*` negation),
so the template itself never shows up on the site.

## Project layout

```text
src/
├── components/     # UI components (Astro Micro based)
├── consts.ts       # SITE / HOME / BLOG / SOCIALS
├── content/
│   ├── blog/       # articles — one directory per article
│   │               #   `<slug>/index.md` is the article, images beside it
│   │               #   `_template/` is the template (never published)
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
