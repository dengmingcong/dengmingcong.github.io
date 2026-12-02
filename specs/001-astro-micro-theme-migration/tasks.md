---

description: "Task list for 整体改用 Astro Micro 主题"
---

# Tasks: 整体改用 Astro Micro 主题

**Input**: Design documents from `/specs/001-astro-micro-theme-migration/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: 本项目无自动化测试套件。**不生成测试任务**。每个里程碑通过
`quickstart.md` 中的验证步骤独立验收。

**Organization**: 任务按**里程碑**切分 —— 每个任务是一个可构建、可验证的完整增量，
内部含多个子步骤。共 9 个任务。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 任务内的子步骤可并行（不同文件，无依赖）
- **[Story]**: 该任务主要服务于哪个用户故事
- 描述中包含确切文件路径

## Path Conventions

单项目结构，所有代码在 `src/`。Astro Micro 上游源码位于 `/tmp/astro-micro`
（`git clone --depth 1 https://github.com/trevortylerlee/astro-micro.git`）。

---

## T001 [US1] 建立 Astro Micro 基线：删除 AstroPaper，复制上游源码，迁移内容与配置

**目标**：清空 AstroPaper 的实现，把 Astro Micro 的源码落进项目，内容迁移到
Micro 的目录约定，配置对齐 Astro 7。本任务完成后，`pnpm build` 应能产出页面。

**为什么是第一个**：这是整体替换的起点，也是唯一不可逆的一步（`src/` 下 93 个
AstroPaper 文件被整体删除）。必须先确认工作区状态，再动手。

**独立验收**：`pnpm build` 通过（`astro check` 0 errors），站点可访问，
文章 URL 为 `/blog/<slug>/`，草稿不在产物中。

**子步骤**：

- [X] T001-1 确认工作区干净（`git status` 无输出）且位于 `feature/001-astro-micro-theme-migration` 分支，记录 `git log --oneline -1` 作为回滚锚点
- [X] T001-2 删除 AstroPaper 全部专有文件（FR-001、FR-005、FR-010）：`src/components/`、`src/config.ts`、`src/config/`、`src/custom/`、`src/i18n/`、`src/layouts/`、`src/assets/icons/`、`src/pages/`、`src/styles/`、`src/utils/`、`src/types/config.ts`、`src/remark-collapse.d.ts`、`astro-paper.config.ts`、`copy-pagefind.mjs`。归档页、动态 OG 图、「编辑此页」、分享按钮、图片放大预览属 AstroPaper 独有功能，一律不移植（FR-005）
- [X] T001-3 [P] 从 `/tmp/astro-micro` 复制基础组件到 `src/components/`：ArrowCard、BackToPrevious、BackToTop、CodeCopyButton、Container、FormattedDate、Link、PostNavigation、Tag、TagCloud、Callout
- [X] T001-4 [P] 从 `/tmp/astro-micro` 复制 `src/layouts/Layout.astro`、`src/lib/utils.ts`、`src/types.ts`、`src/consts.ts`
- [X] T001-5 [P] 从 `/tmp/astro-micro` 复制 `src/styles/global.css`，保留 `@import 'tailwindcss'`、`@plugin '@tailwindcss/typography'`、`@custom-variant dark (&:is(.dark *))` 与 `@theme` 块
- [X] T001-6 把 `src/content/posts/` 的三篇文章迁移到 `src/content/blog/<slug>/index.md`（hello-world、markdown-vs-mdx、draft-example），`pubDatetime` 改名为 `date`，删除 `featured` 与 `ogImage`（FR-002、FR-003）
- [X] T001-7 把 `src/content/pages/about.md` 迁移为 `src/content/info/about.mdx`，正文不变
- [X] T001-8 创建 `src/content.config.ts`（FR-002、FR-004），只导出 `blog` 集合，schema 为 `title: z.string()`、`description: z.string()`、`date: z.coerce.date()`、`draft: z.boolean().optional()`、`tags: z.array(z.string()).optional()`，loader 为 `glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' })`；**不得导出 `projects` 集合**（FR-027）
- [X] T001-9 重写 `astro.config.ts`（FR-004、FR-006、FR-007）：`integrations: [mdx(), sitemap()]`、`vite: { plugins: [tailwindcss()] }`、`markdown: { shikiConfig: { theme: "css-variables" } }`、`site: "https://dengmingcong.github.io/"`；移除 `@astrojs/markdown-remark` 的 `unified()` 处理器与三个 AstroPaper rehype 插件
- [X] T001-10 更新 `package.json` 依赖（FR-006、FR-007）：新增 `@fontsource/geist-sans`、`@fontsource/geist-mono`、`@fontsource-variable/geist`；移除 `@astrojs/markdown-remark`、`rehype-callouts`、`remark-collapse`、`remark-toc`、`satori`、`sharp`、`slugify`、`dayjs`、`lodash.kebabcase`、`@pagefind/default-ui`；保留 `astro@^7.4.12`、`@astrojs/mdx@^8.1.6`、`@astrojs/rss@^4.0.19`、`@astrojs/sitemap@^3.7.5`、`@tailwindcss/vite@^4.3.5`、`tailwindcss@^4.3.5`、`pagefind@^1.6.0`
- [X] T001-11 更新 `tsconfig.json` 路径别名为 `"@/*": ["./src/*"]`，移除 `@/astro-paper.config`
- [X] T001-12 重建 `copy-pagefind.mjs`（用 `node:fs` 的 `cpSync` 从 `dist/pagefind` 复制到 `public/pagefind`），build 脚本保持 `astro check && astro build && pagefind --site dist && node copy-pagefind.mjs`
- [X] T001-13 [P] 从 `/tmp/astro-micro` 复制 `public/` 需要的静态资源，**保留**现有 `favicon.ico`、`favicon.svg`、`og-default.jpg`；**不复制** Micro 的 `public/pagefind/`
- [X] T001-14 [P] 更新 `AGENTS.md`：主题来源改为 Astro Micro，内容目录 `src/content/blog/`，文章 URL `/blog/<slug>/`，界面英文 / 文章中文的分工不变
- [X] T001-15 [P] 更新 `README.md`：技术栈表格、目录结构示例、站点配置示例（改为 `src/consts.ts`）、构建与部署说明
- [X] T001-16 运行 `pnpm build` 并修复报错，直到 `astro check` 报 0 errors

---

## T002 [US1] 建立全部页面与路由，使站点可运行可构建

**目标**：把首页、文章列表与详情、标签、归档、关于、404、RSS、robots、搜索
全部建起来，站点从「只有组件」变成「能访问的站点」。

**为什么独立成一个任务**：T001 结束时 `src/pages/` 是空的，站点无法访问。
这一里程碑的验收标准是**路由可达**，与视觉无关。

**独立验收**：`pnpm preview` 后 10 条路由全部 200；`/posts/hello-world/` 返回 404
（站点按新项目对待，不做重定向 —— FR-008）；`dist/blog/` 中无 `draft-example`；
`pnpm lint` 与 `pnpm format:check` 干净。

**子步骤**：

- [X] T002-1 创建 `src/pages/index.astro` 首页：取 `blog` 集合最新文章（`filter(!draft)` + 按 `date` 倒序 + `slice(0, SITE.NUM_POSTS_ON_HOMEPAGE)`），用 `ArrowCard` 渲染；**不得读取 `projects` 集合**（FR-027）
- [X] T002-2 创建 `src/pages/blog/index.astro` 文章列表页（FR-004）：按年份分组，组内按 `date` 倒序；**不做分页**（显式非目标，见 research.md 决策 6）
- [X] T002-3 创建 `src/pages/blog/[...id].astro` 文章详情页（FR-004、FR-008）：`getStaticPaths` 返回 `params: { id: post.id }`（`post.id` 形如 `hello-world/index`，catch-all 会吞掉末尾 `index`，最终 URL 为 `/blog/hello-world/`），渲染标题、`FormattedDate`、`readingTime`、标签、`Content`、`PostNavigation`；`filter(!draft)` 排除草稿（FR-009）
- [X] T002-4 创建 `src/pages/tags/index.astro` 与 `src/pages/tags/[...id].astro`：提取唯一标签，详情页筛选含该标签的文章并按 `date` 倒序
- [X] T002-5 创建 `src/pages/archives/index.astro` 归档页：按年份分组，文章集合与 `/blog/` 一致（**新写功能，非移植 AstroPaper**，见 research.md 决策 7）
- [X] T002-6 创建 `src/pages/about.astro`（读取 `src/content/info/about.mdx`）、`src/pages/404.astro`、`src/pages/robots.txt.ts`
- [X] T002-7 创建 `src/pages/rss.xml.js`：`items` 来自 `blog` 集合且排除草稿，`<language>zh-cn</language>`（界面汉化后由 `en` 改为 `zh-cn`）
- [X] T002-8 创建 `src/pages/search.astro`：引入 `@pagefind/default-ui/css/ui.css`，用 `PagefindUI` 初始化，保留现有英文 `translations` 键集与 `focusOnSlash: true`
- [X] T002-9 创建 `src/components/Head.astro`：从 `/tmp/astro-micro` 复制后改造 —— 保留 `ClientRouter`、主题预加载、动画、复制按钮脚本与 Pagefind CSS/JS 引用；`og:image` 默认值改为 `/og-default.jpg`；favicon 用项目现有的 `favicon.svg` / `favicon.ico`
- [X] T002-10 创建 `src/components/Giscus.astro`：从 `/tmp/astro-micro` 复制，凭据从 `import.meta.env` 的 `PUBLIC_GISCUS_REPO` / `PUBLIC_GISCUS_REPO_ID` / `PUBLIC_GISCUS_CATEGORY` / `PUBLIC_GISCUS_CATEGORY_ID` 读取，四项任一为空则不渲染评论区
- [X] T002-11 创建 `src/layouts/PostLayout.astro`：包裹 `Layout.astro`，提供正文与侧栏插槽（右侧 TOC 容器留待 T005 填充）
- [X] T002-12 运行 `pnpm build`，修复至 0 errors
- [X] T002-13 运行 `pnpm lint` 与 `pnpm format:check`，修复至干净
- [X] T002-14 用 `pnpm preview --port 4321` 验证 quickstart.md 第三关：10 条路由全部 200，`/posts/hello-world/` 返回 404，`dist/blog/` 中无 `draft-example`
- [X] T002-15 逐项核对 plan.md 的「删除清单」，确认 AstroPaper 专有文件残留数为 0（SC-012）；并确认每篇文章在产物中仅出现一次（SC-013）

---

## T003 [US1] 确立视觉语言与主题切换：字体栈、字号、行高、动画、主题切换

**目标**：让站点在视觉上就是 Astro Micro —— 窄栏正文、灰色底衬、毛玻璃顶栏、
载入淡入动画、浅色／深色两态切换，且排版为中文阅读优化。

**为什么独立**：T002 结束时站点「能用但不好看」。这一里程碑交付 Astro Micro 的
完整视觉语言。US2–US5 全部依赖这里的样式基线。

**独立验收**：目视与 Astro Micro 一致；主题切换生效、刷新后保持、无 FOUC；
根字号 15px；中文段落无缺字。

**子步骤**：

- [X] T003-1 在 `src/styles/global.css` 的 `@theme` 中设定字体变量（FR-050、FR-054）：`--font-sans: "Geist", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`、`--font-mono: "Geist Mono", "Noto Sans Mono CJK SC", ui-monospace, monospace`（西文在前，顺序不可颠倒 —— 详见 research.md 决策 3）
- [X] T003-2 在 `src/components/Head.astro` 中引入 Geist 字体：`@fontsource/geist-sans/100.css`~`900.css` 与 `@fontsource/geist-mono/100.css`~`900.css`
- [X] T003-3 在 `src/styles/global.css` 中设定正文根字号 `15px`（FR-056），中文正文 `line-height: 1.75`、标题 `1.3`、代码块 `1.6`
- [X] T003-4 收紧正文宽度至约 30–40 个汉字/行（Micro 默认的 `65ch` 对汉字偏宽），并为正文标题添加 `scroll-margin-top` 预留固定顶栏高度
- [X] T003-5 在 `src/styles/global.css` 中添加中文排版细节：`body { line-break: strict; text-justify: inter-ideograph; overflow-wrap: break-word; }`
- [X] T003-6 实现主题切换，沿用 Micro 的 `toggleTheme()` / `preloadTheme()` 逻辑与 `localStorage.theme` 键值。按钮最初放在 `Footer.astro`（浅色 / 深色 / 跟随系统三个按钮），后按 flo-bit 的布局移到顶栏并收成**单个**按钮：点击在浅色 / 深色之间切换，太阳 / 月亮两个图标由 CSS 按 `dark` 类决定显示哪一个
- [X] T003-7 确认 `dist/index.html` 中**无** `<Font>` 标签 —— 中文字体只用于构建期 OG 图，不得下发给浏览器
- [X] T003-8 验证：淡入动画的 `.animate` → `show` class 依次添加，且 `<noscript>` 兜底样式使无 JS 时内容可见
- [X] T003-9 验证：切换到深色后刷新，`<html>` 在首次绘制前已带 `dark` class（无 FOUC）
- [X] T003-10 验证：根字号实测 15px、中文段落无方框、深色模式对比度充足

---

## T004 [US2] 改造顶栏导航：六个入口、flo-bit 样式、激活态高亮

**目标**：顶栏呈现 博客、标签、关于、归档 四个文字链接 + 主题、搜索 两个图标按钮，
样式与 flo-bit/blog-template 一致，当前栏目高亮。

**独立验收**：点击每个导航项跳转正确；逐个栏目页确认对应项高亮；375px 下
六个入口全部可达且无横向滚动条。

**子步骤**：

- [X] T004-1 创建 `src/components/HeaderLink.astro`（FR-021）：接受 `href`、`active`、可选 `icon` prop，按 flo-bit 的 class 规则渲染 —— 激活态 `text-accent-700 hover:text-accent-600 dark:text-accent-500 dark:hover:text-accent-400`，常态 `text-base-900 dark:text-base-50`，基础类含 `text-sm font-semibold leading-6` 与 `transition-colors duration-300 ease-in-out`
- [X] T004-2 创建 `src/components/Header.astro` 顶栏（FR-020、FR-022）：左侧站点标题链接，右侧导航组 `flex items-center gap-1 text-sm`，依次渲染 博客 → 标签 → 关于 → 归档 → 主题图标 → 搜索图标；**不得包含 Projects 项**（FR-027）
- [X] T004-3 为图标按钮实现 flo-bit 的圆角边框形态（FR-021、FR-028）：`rounded-sm border border-black/15 bg-neutral-100 px-2 py-1 text-xs`，深色 `border-white/20 bg-neutral-900`，悬停 `hover:bg-black/5`；搜索图标用 flo-bit 的 16×16 放大镜 SVG path，主题图标用太阳 / 月亮两个 SVG
- [X] T004-4 实现激活态判定（FR-022、FR-024）：每个页面显式传入当前栏目标识（`blog` / `tags` / `about` / `archive` / `search`），文章详情页传 `blog`（FR-023），首页不传
- [X] T004-5 为激活项添加 `aria-current="page"`，为两个图标按钮添加 `sr-only` 文本标签（FR-025）
- [X] T004-6 验证 375px 视口下六个入口全部可达、无横向滚动条、无裁切（FR-026）
- [X] T004-7 逐页验证激活态：`/blog/` → 博客；`/blog/hello-world/` → 博客；`/tags/` → 标签；`/tags/<tag>/` → 标签；`/about/` → 关于；`/archives/` → 归档；首页不激活任何项

---

## T005 [US3] 把 TOC 移到右侧并支持跟随滚动高亮

**目标**：文章页右侧固定目录，层级与正文标题一致，滚动时高亮当前章节，
点击可跳转且不被顶栏遮挡。

**独立验收**：滚动时目录高亮跟随；点击条目跳转到对应标题，标题完整可见不被遮挡；
无标题文章不显示目录；窄屏不挤压正文。

**子步骤**：

- [X] T005-1 改造 `src/components/TableOfContents.astro`（FR-030）：接收 `headings` prop，用 `buildToc()` 按 `depth` 构建两级树（`depth === 2` 为顶层，其余挂到 `depth - 1` 父节点），渲染为右侧固定定位的 `<nav>`（替换 Micro 原有的 `<details>` 折叠形态）
- [X] T005-2 改造 `src/components/TableOfContentsHeading.astro`（FR-030、FR-036）：渲染 `text` 与 `slug`，`depth === 3` 的项缩进一级；激活项附加 `data-toc-active` 标记与激活色 class
- [X] T005-3 在 `src/layouts/PostLayout.astro` 中把正文与目录排成 `grid lg:grid-cols-[minmax(0,34em)_minmax(0,16rem)]`，目录置于 `<aside class="hidden lg:block">`；窄屏下以可折叠控件置于正文上方，不得挤压正文宽度（FR-035）
- [X] T005-4 在 `src/pages/blog/[...id].astro` 中把 `render(post)` 返回的 `headings` 传给 `TableOfContents`；`headings.length === 0` 时不渲染目录且不留空白（FR-034）
- [X] T005-5 用 `IntersectionObserver` 观察所有 `h2[id]` 与 `h3[id]`，取视口顶部往下第一个已越过的标题作为当前项，切换 `data-toc-active` 标记（FR-031）
- [X] T005-6 高亮项移出目录容器可视区域时，调整容器 `scrollTop` 使其保持可见（FR-032）
- [X] T005-7 点击目录项滚动到对应标题，确保不被固定顶栏遮挡（FR-033）
- [X] T005-8 全部用原生 JS 实现（零客户端框架约束），不使用 Svelte / React 等
- [X] T005-9 在含 10 个以上标题的文章上验证滚动高亮准确率 ≥ 95%（SC-003），并验证点击后标题 `getBoundingClientRect().top` 大于 0 且未被顶栏覆盖

**T005 实施补充说明**：

1. **新增文章** `src/content/blog/article-structure-guide/index.md`（14 个 h2/h3，
   9 个 h2 + 5 个 h3）—— T005-9 需要「含 10 个以上标题」的文章来测准确率，
   站内原有文章最多只有 3 个标题。经用户确认，此文作为**正式文章**保留。
2. **新增组件** `src/components/TableOfContentsCollapsible.astro` —— 窄屏下
   正文上方的折叠式目录（FR-035）。同一篇文章会同时存在侧栏版与折叠版两个
   TOC 实例，脚本需对**每一个** `[data-toc-nav]` 单独初始化。
3. **滚动高亮的判定线**取 132px（顶栏 84px + 余量），与标题跳转后的落点一致。
4. **修正了一处重复的滚动偏移**：`global.css` 原本同时有
   `html { scroll-padding-top: 100px }` 与 `article h* { scroll-margin-top: 6rem }`，
   两者相加导致标题落在 196px 处。已保留 `scroll-padding-top`（统一作用于所有
   滚动定位）并删除 `scroll-margin-top`。

**T005 返工（正文居中）**：

初版把正文与目录放进同一个 grid（`lg:grid-cols-[minmax(0,34em)_minmax(0,16rem)]`），
正文被挤到容器左侧，右侧留下 456px 空白 —— 正文没有居中。改为参考 AstroPaper
的做法：

- 正文列居中，宽度与顶栏容器一致（`max-w-640px`），正文左边缘与站点标题对齐、
  右边缘与搜索按钮对齐（实测同为 405→1021）。
- 目录不与正文共享 grid，改为绝对定位浮在正文右侧的留白里，起点是正文列的
  右边缘，宽度 16rem，间距按可用空间收缩（`--toc-space` / `--toc-gap` /
  `--toc-edge` / `--toc-width`）。
- 浮动目录的断点为 80rem（1280px），与 AstroPaper 一致；折叠目录相应改为
  `min-[80rem]:hidden`，否则 64–80rem 之间会出现两个目录都没有的空档。
- 只有浮动版的列表限高并独立滚动，折叠版随页面完整展开。

正文行宽由 34 字变为 39 字（640px / 16px），仍在 T003 定的 30–40 区间内。

**T005 界面细节修正**：

- 目录标题 `On this page` → `Table of Contents` →（界面汉化后）`目录`。
- 去掉界面元素（标签胶囊、返回按钮、上下篇卡片）的下划线 —— `article a` 的
  下划线是给正文散文链接用的，这些界面元素本就有边框。新增
  `article a.no-underline` 规则，散文链接不受影响。
- `Back to blog` → `Back to Blog`，与顶栏的 Blog tab 一致 →（界面汉化后）
  `返回博客`。
- 目录高亮样式由「强调色 + 左侧 2px 竖条」改为**仅文字用主题色高亮**
  （不加粗、无背景）。
- 浮动的目录整体改为**贴右侧的实心面板**（`neutral-100/900`，无边框）。
  磨砂试过两版都没效果 —— 顶栏的磨砂成立是因为正文从它下面滚过，
  而目录浮在右侧留白里，背后永远只有页面底色，`backdrop-filter` 技术上
  生效但视觉上看不出变化，只是一层灰蒙蒙的色块。

**T005 面板定位返工（两个真实缺陷）**：

1. **面板跟随页面滚动**：面板的 sticky 父容器高度不对，导致页面滚过容器
   底部后面板就跟着滚走了。现由 `aside`（`position: absolute; inset-block: 0`，
   高度=正文高度）承载 sticky 子元素。
2. **面板被顶栏的磨砂遮挡**：面板 `top: 5rem`（80px）比顶栏高度（84px）矮 4px，
   顶栏的玻璃直接盖在上面。现改为 `top: 6rem`（96px），并加 `z-index: 10`
   （低于顶栏的 50）。

> 这次返工中，`global.css` 里一度出现**三份重复的 `@media (width >= 80rem)`
> 块** —— 后写的规则覆盖先写的，导致「改了没效果」。教训：改 CSS 前先确认
> 没有重复的规则块。

---

## T006 [US4] 中英混排排版：英文真斜体、中文正立、基线一致

**目标**：中文与英文各用协调的字体，英文以真斜体呈现而汉字保持正立，
两者基线一致、无缺字。

**独立验收**：混排文章中英文为真斜体、汉字不倾斜；基线偏差 ≤1px；
中文无方框缺字；深色模式对比度充足。

**子步骤**：

- [X] T006-1 **更换字体方案（用户确认，偏离原计划）**：西文改为 **Inter Variable**（`@fontsource-variable/inter`），中文保持 **Noto Sans SC**，等宽改为 **Fira Code**（`@fontsource-variable/fira-code`）。三款均为 Google 开源字体，且**去掉了字体栈里的本机 CJK 字体**（PingFang SC / 微软雅黑 / Hiragino）

- [X] T006-2 在 `src/components/Head.astro` 中引入 `@fontsource-variable/inter/wght.css` + `wght-italic.css`、`@fontsource-variable/fira-code/wght.css`、`@fontsource/noto-sans-sc/400.css`；移除 `@fontsource/geist-sans`、`@fontsource/geist-mono`、`@fontsource-variable/geist`

- [X] T006-3 在 `src/styles/global.css` 的 `@theme` 中更新字体栈：`--font-sans: "Inter Variable", "Noto Sans SC", ui-sans-serif, system-ui, sans-serif, ...`；`--font-mono: "Fira Code Variable", "Noto Sans SC", ui-monospace, ...`（西文在前，顺序不可颠倒）

- [X] T006-4 在 `src/styles/global.css` 中设置 `font-synthesis-style: none` 阻止浏览器合成倾斜的汉字（FR-051）

- [X] T006-5 确认代码块使用 `--font-mono` 栈且中英文混排时基线对齐（FR-055）

- [X] T006-6 确认正文字体不引入中文字体 webfont：`dist/index.html` 中无 `<Font>` 标签，中文字体仅用于构建期 OG 图

- [X] T006-7 目视验证中文无方框（tofu）、无缺字（FR-052），深色模式对比度充足（FR-053）

- [X] T006-8 测量中英文基线偏差 ≤1px（SC-005）：同一行放置西文字符与汉字，比较 `getBoundingClientRect().bottom`

**T006 关键发现（与原计划的偏差）**：

1. **静态 Geist 没有斜体文件**。`@fontsource/geist-sans` 只提供 `normal`，`files/` 目录下全是
   `*-normal.woff2` —— 原计划「为 Geist 声明斜体 `@font-face`」根本无从下手，
   因为没有斜体字形可用。改用**可变字体**后问题自然消失：Inter 的
   `wght-italic.css` 自带 `font-style: italic` 的字体文件，且 `unicode-range`
   天然限定在拉丁区段，汉字永远匹配不到斜体 face。

2. **`font-synthesis-style: none` 可以全局设置**（原计划禁止）。research.md 决策 3
   的顾虑是「全局禁用会连带破坏回退字体的斜体」—— 那个顾虑针对的是
   **回退字体**（fallback face）。本项目栈里每一个字体都是 webfont，
   没有任何回退 face：西文有自己的真斜体文件，唯一的合成风险是中文。
   实测（同一行渲染两遍，逐列比对像素）：
   - 英文斜体区（x 31–150）**逐像素完全一致** → 真斜体不受影响
   - 中文区（x ≥ 170）有差异 → 合成倾斜被成功阻止

3. **中文只发 400 字重**。CJK 分片每个字重一套完整的，400 + 600 一起发要
   1090KB（超 SC-006 的 1MB 预算）。只发 400 时标题的 600 由浏览器合成，
   汉字笔画本就密集，与真 600 视觉差异极小。

**T006 实测数据**：

| 项 | 结果 |
| --- | --- |
| 正文基线偏差 | **0px**（西文 bottom 28.80 / 中文 bottom 28.80） |
| 代码块基线偏差 | **0px** |
| 英文斜体 | 真字形（`Inter Variable\|italic` 已加载；关闭合成后宽度不变 113.28） |
| 汉字 | 正立（宽度 32.00 → 32.00，无合成倾斜） |
| 对比度 | 浅色 **9.66:1**、深色 **11.98:1**（阈值 4.5:1） |
| `<Font>` 标签 | 0 个 |
| 字体栈 | 无系统 CJK 字体 |

**SC-006 字体体积（实测，站点各页）**：

| 页面 | 总量 | 构成 |
| --- | --- | --- |
| `/about/` | 47KB | inter 47KB |
| `/tags/` | 132KB | inter 47KB + noto-sans-sc 84KB |
| `/` `/blog/` `/archives/` | 666KB | inter 47KB + noto-sans-sc 618KB |
| `/blog/hello-world/` | 668KB | + fira-code 36KB |
| `/blog/markdown-vs-mdx/` | 687KB | inter 98KB(含斜体) + fira-code 36KB + noto 553KB |
| `/blog/cjk-typography-test/` | 914KB | inter 98KB + fira-code 36KB + noto 780KB |
| `/blog/article-structure-guide/` | 960KB | inter 47KB + fira-code 36KB + noto 877KB |

全部 ≤ 1MB 预算。**最重的一篇（367 个不同汉字）已到 960KB，逼近上限** ——
若后续文章用字更杂，需重新评估（见「遗留项」）。

**T006 遗留项**：

- **`article-structure-guide` 已达 960KB**，距 SC-006 上限只剩 64KB。中文
  体积随「不同汉字数」线性增长，站点现有文章用到 367 个不同汉字，再多几篇
  类似的文章就会超预算。可选缓解：中文改用可变字体（覆盖更全但单片更大）、
  或为长文做子集化、或上调 SC-006 预算。
- **Fira Code 无斜体**（`@fontsource-variable/fira-code` 只有 `wght.css`）。
  代码注释里的斜体不会合成，会保持正立 —— 这符合「不要假斜体」的原则，
  但与 JetBrains Mono 的行为不同。

---

## T007 [US5] 页脚联系图标改为 flo-bit 造型

**目标**：页脚以 flo-bit 的图标造型呈现 GitHub、邮件、RSS 三个联系入口，
各带无障碍标签，未配置的链接不占位。

**独立验收**：页脚显示三个图标，点击在新标签页打开正确地址，浅色深色均清晰。

**子步骤**：

- [X] T007-1 新建 `src/components/SocialIcon.astro`，从 flo-bit 的 `Footer.astro` 取 GitHub、Email、RSS 三个内联 SVG path，按平台名选择渲染；尺寸 `h-6 w-6`，`fill="currentColor"`，图标本身加 `aria-hidden="true"`（FR-040、FR-043）

- [X] T007-2 改造 `src/components/Footer.astro` 的图标区（FR-040、FR-043）：颜色 `text-base-600 dark:text-base-400`，悬停 `hover:text-base-800 dark:hover:text-base-200`，图标组 `gap-1.5`，链接带 `target="_blank" rel="noopener noreferrer"`

- [X] T007-3 在 `src/consts.ts` 的 `SOCIALS` 中配置实际链接（FR-044）：GitHub `https://github.com/dengmingcong`、Email `mailto:mc.deng@outlook.com`、RSS `/rss.xml`（T001 已配置，本步确认无需改动）

- [X] T007-4 `Footer.astro` 按平台名映射到 SVG，**仅渲染已配置的链接**，不出现空占位（FR-041）：`ICON_NAMES` 白名单过滤掉没有造型的条目

- [X] T007-5 为每个图标链接添加 `sr-only` 文本标签（`GitHub` / `Email` / `RSS`）（FR-042）

- [X] T007-6 保留 Micro 的页脚布局（FR-040）：版权文字在左（`md:order-1`），图标组靠右（`md:order-2`）—— 与 flo-bit 的页脚一致。主题按钮组已移到顶栏，页脚不再有第三组

- [X] T007-7 验证浅色与深色模式下图标均清晰可见、悬停有颜色反馈（FR-043）

**T007 实测**：

| 项 | 结果 |
| --- | --- |
| 图标链接数 | 3（GitHub / Email / RSS） |
| 链接地址 | 全部正确，`/rss.xml` 实测 200 且 RSS 内容正确 |
| 新标签页 | 三个均 `target="_blank"` + `rel="noopener noreferrer"` |
| 无障碍 | 三个均有 `sr-only` 文本；三个 SVG 均有 `aria-hidden="true"` |
| 尺寸 | 三个均 `h-6 w-6` |
| 颜色 | 浅色 `oklch(0.439)`（base-600）、深色 `oklch(0.708)`（base-400） |
| 悬停 | `hover:text-base-800` + `dark:hover:text-base-200` 都在 |
| 布局顺序 | `md:order-1 / 2 / 3` 三个子块顺序正确 |
| 主题按钮 | 3 个保留 |
| 版权文字 | `© 2026 • dengmingcong` 保留 |
| 响应式 | 375 / 768 / 1024 / 1440px 均无横向滚动，3 个图标均可见 |

---

## T008 [Polish] 全面验证：九关验收清单、sitemap / RSS / 搜索复核、文档更新

**目标**：跑完 quickstart.md 的全部验证关卡，核对规格的每一条成功标准，
更新文档。

**独立验收**：quickstart.md 末尾的验收清单全部勾选；13 条 SC 逐条核对通过。

**子步骤**：

- [X] T008-1 运行 quickstart.md 第四关至第九关，逐项勾选验收清单（SC-001 视觉一致性、SC-002 导航跳转与高亮、SC-004 锚点不被遮挡、SC-007 文章无回归、SC-008 原生功能完整、SC-009 窄屏可达、SC-010 键盘可达、SC-011 字号 16px）

- [X] T008-2 复核 sitemap：不含 `/posts/` 路径，含 `/blog/`、`/tags/`、`/archives/`、`/about/`

- [X] T008-3 复核 RSS：`<language>zh-cn</language>`、条目来自 `blog` 集合、URL 为 `/blog/<slug>/`、不含草稿

- [X] T008-4 复核搜索：`pnpm build` 后点击顶栏放大镜（或按 `/` / `Cmd+K`）能搜到中文文章标题，Pagefind `translations` 为中文

- [X] T008-5 复核 robots.txt 与 sitemap 的 `site` 域名为 `https://dengmingcong.github.io/`

- [X] T008-6 确认 `pnpm build` 在干净状态下可复现（删除 `node_modules/.astro` 与 `dist/` 后重跑）；并复核 SC-006 的字体体积口径

- [X] T008-7 运行 `pnpm lint` 与 `pnpm format:check`，确保全部干净

- [X] T008-8 最终核对 plan.md 的删除清单与 SC-012（残留数为 0）、SC-013（无重复构建）

- [X] T008-9 更新 `README.md` 的「界面语言 / 内容语言」说明与主题来源链接

- [X] T008-10 [P] 检查 `CHANGELOG.md`，记录主题替换这一重大变更

**T008 验收结果**：13 条成功标准**全部通过**，完整记录见
quickstart.md 的「验收记录（T008）」小节。逐条摘要：

| 编号 | 实测 |
|---|---|
| SC-001 | 六页浅色／深色截图逐页目视通过；结构标记一致 |
| SC-002 | 6 项导航顺序正确；7 个页面的 `aria-current="page"` 全部正确 |
| SC-003 | 滚动高亮准确率 **100%**（121/121） |
| SC-004 | 锚点跳转 14/14，标题落点 96px（顶栏底 84px） |
| SC-005 | 基线偏差 **0px**；对比度 9.66:1 / 12.09:1 |
| SC-006 | 47KB～960KB，全部 ≤ 1MB |
| SC-007 | 三篇文章正文与原版**逐字相同**，U+FFFD = 0 |
| SC-008 | 列表／标签／归档／搜索／RSS／站点地图／代码高亮／主题切换全部正常 |
| SC-009 | 375–1440px 无横向滚动 |
| SC-010 | `<nav>` 6 项可聚焦，焦点环可见，搜索弹窗焦点管理正确 |
| SC-011 | 根字号 15px |
| SC-012 | AstroPaper 残留 **0**（仅剩 3 处解释性注释） |
| SC-013 | 两次干净构建的 437 个产物 SHA-256 **逐个一致** |

**T008 复核中确认的非缺陷**（验证脚本判据过窄，非实现问题）：

- Archives 现在是文字链接，可访问名来自链接文字本身；搜索按钮用
  `aria-label`，两种写法都合法
- 目录层级由嵌套 `<ul>` 表达（10 个一级 + 4 个二级），不是 `data-depth` 属性
- sticky 挂在 `.toc-floating > *`（面板本身）上，实测滚动 2000px 后仍停在 96px
- 375px 下可见的是正文**上方**的折叠版目录，侧栏版已隐藏
- 首页与 `/blog/` 没有 `<h1>` —— 这是 Astro Micro 上游的结构，
  SC-001 要求与上游一致

**T008 确认的既有问题（非本次回归）**：

`astro preview` 上 `/sitemap-index.xml` 与 `/sitemap-0.xml` 返回 404，
但 `dist/` 里两份文件都正确存在，用普通静态服务器访问同一份产物则是 200。
已用 `backup-before-astro-micro`（原始 AstroPaper）单独构建验证 ——
**原版本表现完全相同**。这是 `astro preview` 自身的行为，
部署到 GitHub Pages 后由静态托管直接提供 `dist/`，不受影响。

**T008 顺带修复的文档与配置问题**：

| 文件 | 问题 | 处理 |
|---|---|---|
| `README.md` | 字体章节仍写着 Geist Sans / Geist Mono /「400 + 600」/「系统字体兜底」/「642KB」——全是 T006 之前的信息 | 按实际实现重写：Inter Variable + Fira Code + Noto Sans SC（仅 400）、去掉本机 CJK 字体、各页实测体积表、英文真斜体与 `font-synthesis-style` 的说明 |
| `README.md` | 搜索章节没说明「弹窗而非独立页面」 | 补上，并说明 Pagefind UI 首次打开时才加载 |
| `README.md` | 没有提文章目录（TOC） | 新增小节 |
| `CHANGELOG.md` | 主题替换这一重大变更没有记录 | 新增 `Unreleased` 段，含 BREAKING CHANGES（URL 变更、内容目录变更、移除的功能） |
| `.gitignore` | 缺 `*.log` 与 `.env.*` | 补上 |
| `.dockerignore` | 缺 `.git/`、`.env*`、`*.log` | 补上 |
| `.prettierignore` | 未覆盖 `CHANGELOG.md`；缺 `!/README.md` 之类的条目顺序也不对（`!/README.md` 在 `/*` 之后才生效） | 重写，覆盖 CHANGELOG |

---

## T009 [Polish] 合并到 main 并部署上线

**目标**：本地最终目视确认，推送 `main`，确认 GitHub Actions 部署成功，
验证线上与本地一致。

**独立验收**：线上 https://dengmingcong.github.io/ 与本地 `pnpm preview` 表现一致，
浅色与深色模式均正常。

**子步骤**：

- [ ] T009-1 本地 `pnpm preview` 逐页目视检查浅色与深色两种模式
- [ ] T009-2 提交本分支的最终改动
- [ ] T009-3 合并到 `main`（`git merge --no-ff feature/001-astro-micro-theme-migration`），推送
- [ ] T009-4 确认 GitHub Actions 部署工作流成功
- [ ] T009-5 验证线上站点：主要路由可达、导航高亮正确、TOC 跟随滚动、搜索可用、中文渲染正常

---

## T010 [Polish] 界面整体汉化

**目标**：把界面从英文改成中文。没有 i18n 层 —— 文案直接写在各个 `.astro`
文件里。专有名词（GitHub、RSS、Astro、Python、Markdown 等）保留英文，
URL 路径不变。

**独立验收**：构建产物的可见文本里不再有英文界面文案（代码示例、专有名词、
排版测试文章里的刻意混排除外）。

**子步骤**：

- [X] T010-1 顶栏：四个文字项（博客 / 标签 / 关于 / 归档）、两个图标按钮的
  `aria-label` 与 `sr-only`（切换主题 / 搜索）、两个 `<nav>` 的 `aria-label`
  （主导航 / 工具导航）
- [X] T010-2 搜索弹窗：关闭提示 + Pagefind 的 30 条 `translations`；搜索词用
  「」包住，中文与西文都读得通
- [X] T010-3 文章页与目录：目录标题、返回按钮、回到顶部
- [X] T010-4 列表页：最近文章 / 标签 / 归档 / 关于 / 404 的标题与计数文案
  （中文没有单复数，「N 篇文章」「共 N 个标签」不再需要条件分支）
- [X] T010-5 站点元数据：`consts.ts` 的描述与标题、`SOCIALS` 的 `LABEL`、
  `<html lang="zh-CN">`、RSS 的 `<language>zh-cn</language>`、Giscus 的
  `data-lang="zh-CN"`
- [X] T010-6 `src/content/info/intro.mdx` 与 `about.mdx` 整篇翻译
- [X] T010-7 日期格式改为 `2026年11月23日`，时区固定 `Asia/Shanghai` ——
  frontmatter 的午夜 UTC 在格林尼治以西的构建机会被显示成前一天
- [X] T010-8 阅读时长改为按汉字数估算（约 400 字/分钟），英文按词数算，
  文案改为「阅读约 N 分钟」
- [X] T010-9 顺手修正文章里的过时文案：`hello-world` 写的 `src/content/posts/`
  实际是 `src/content/blog/`；`cjk-typography-test` 说代码块用 JetBrains Mono，
  实际早已换成 Fira Code

---

## T011 [Polish] 汉化后的三处打磨

**目标**：汉化之后暴露出来的三个问题 —— 站点标题还是英文、导航字号偏小、
日期的字距不匀。

**独立验收**：顶栏显示「邓明聪」；导航文字 15px；日期读起来均匀；375px 下
顶栏仍在一行且无横向滚动。

**子步骤**：

- [X] T011-1 站点标题从 `dengmingcong` 改为 `邓明聪`（`SITE.TITLE`）。页脚版权、
  `<title>`、RSS 频道名跟着变；GitHub 用户名与域名不变
- [X] T011-2 导航文字从 `text-sm`（13.125px）提到 `text-base`（15px），与正文同号；
  站点标题相应提到 `text-lg`（16.875px），保住「标题 > 导航」的层级。
  顶栏高度从 78.75px 变成 82.5px，仍在 `scroll-padding-top`（90px）与 sticky
  目录面板的 `top: 6rem`（90px）之下 —— 实测锚点落点 90px、顶栏底 83px，
  标题不被遮挡
- [X] T011-3 日期加 `tracking-[0.06em]`。日期是混排：数字走 Inter（窄、字距紧），
  年月日走 Noto Sans SC（全角），数字紧贴全角字，「2026年」糊成一团。
  字距把数字与汉字之间的缝匀开

- [X] T011-4 顺手修掉 `ArrowCard` 用 `<time>` 包 `FormattedDate` 的嵌套 ——
  `<time>` 不能嵌套 `<time>`，是无效 HTML。改成 `FormattedDate` 接收
  `class` 自己渲染 `<time>`

- [X] T011-5 顶栏导航的字重定在 500。600 在 15px 下笔画撑不开（汉字本来就密，
  粗体的细横被填死），400 又太轻。500 必须真的发出来 —— 只发 400/600 时
  浏览器请求 500 会落到 400 字面（实测像素相同）。正文里声明了 500 的地方
  （typography 插件的正文链接 / 引用块 / kbd、标签胶囊、目录折叠标题）随之
  一起变 500。字体体积最重的一篇 951KB → 1226KB，超出 SC-006 原定的 1MB

- [X] T011-6 修正三处过期的注释：`Head.astro` 与 `global.css` 都写「中文只发
  400、600 由浏览器合成」，实际 400 与 600 都发了，合成的是 500。README 的
  字体体积表是汉化前测的，一并重测更新

---

## Dependencies & Execution Order

### 任务依赖

| 任务 | 依赖 | 说明 |
|---|---|---|
| T001 | 无 | 起点。破坏性操作，执行前须确认工作区干净 |
| T002 | T001 | 需要组件与配置基线 |
| T003 | T002 | 需要页面才能看到视觉 |
| T004 | T003 | 依赖 T003 的样式基线（激活色等） |
| T005 | T003、T002 | 依赖样式基线与 `PostLayout.astro` |
| T006 | T003 | 依赖字体栈基线 |
| T007 | T003 | 依赖 `Footer.astro` 基线 |
| T008 | T004–T007 | 全面验证需要全部故事完成 |
| T009 | T008 | 部署前必须验证通过 |
| T010 | T008 | 汉化是界面层改动，不依赖新的功能；可与 T009 并行 |
| T011 | T010 | 汉化后的打磨，依赖中文文案已经就位 |

### 并行机会

- **T001 内部**：T001-3 / T001-4 / T001-5 / T001-13 / T001-14 / T001-15 落在不同文件，可并行
- **T002 内部**：13 个页面与组件任务全部落在不同文件，可并行铺开
- **T004 / T005 / T006 / T007 之间**：无文件冲突（T005 与 T004 分别动 TOC 与 Header，
  T006 与 T007 分别动 `global.css` 与 `Footer.astro`），可并行

### 关键路径

```
T001 → T002 → T003 → T004 ─┐
                  ├→ T005 ─┤
                  ├→ T006 ─┤→ T008 → T009
                  └→ T007 ─┘
```

T003 之后是关键路径的分叉点 —— 四个故事并行推进，汇合到 T008。

---

## Implementation Strategy

### MVP 范围（T001 + T002 + T003）

完成后站点在视觉上就是 Astro Micro，路由全通、中文文章正常渲染，
可独立部署。这是最小可用版本。

### 增量交付

1. T001 + T002 → 站点可运行可构建（**能用但不好看**）
2. T003 → 视觉达标（**MVP，可部署**）
3. T004 → 导航可用
4. T005 → 目录可用
5. T006 → 排版达标
6. T007 → 页脚完成
7. T008 → 全面验证
8. T009 → 上线

### 风险提示

- **T001 是不可逆的**。中途要回退，`git checkout main` 即可回到 AstroPaper 版本
- T002 结束时站点「能用但不好看」，此时验收重点是**路由与构建**，不是视觉
- 部署只发生在 T009。T001–T008 全程在分支上进行
- 遇到与规格冲突时，先报告再调整，不静默扩大范围（章程原则 II）

---

## Notes

- 每个任务完成后提交（章程原则 III：逐任务与用户确认后再进行下一个）
- 任务内部的子步骤可在同一次实现中批量完成，但每个里程碑结束需向用户汇报
- 无自动化测试任务 —— 本项目无测试套件，验收依据为 quickstart.md
- [P] 标记表示子步骤可并行
- [Story] 标签映射到 spec.md 的用户故事，便于追溯
