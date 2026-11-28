---

description: "Task list for 整体改用 Astro Micro 主题"
---

# Tasks: 整体改用 Astro Micro 主题

**Input**: Design documents from `/specs/001-astro-micro-theme-migration/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: 本项目无自动化测试套件（静态博客，现有项目亦无）。**不生成测试任务**。
每个用户故事通过 `quickstart.md` 中的验证步骤独立验收。

**Organization**: 任务按用户故事分组，每个故事可独立实现与验证。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行（不同文件，无依赖）
- **[Story]**: 所属用户故事（US1~US5）
- 描述中包含确切文件路径

## Path Conventions

单项目结构，所有代码在 `src/`。Astro Micro 的上游源码位于
`/tmp/astro-micro`（`git clone --depth 1 https://github.com/trevortylerlee/astro-micro.git`）。

---

## Phase 1: Setup（删除 AstroPaper，建立 Astro Micro 基线）

**Purpose**: 清空 AstroPaper 的实现，建立 Astro Micro 的源码基线。
本阶段是**破坏性**的 —— `src/` 下 93 个文件会被整体替换。

**⚠️ 执行前确认**：工作区必须干净（`git status` 无输出），且已在
`feature/001-astro-micro-theme-migration` 分支上。

- [ ] T001 确认工作区干净且位于 `feature/001-astro-micro-theme-migration` 分支，记录当前 `git log --oneline -1` 作为回滚锚点
- [ ] T002 删除 AstroPaper 全部专有文件（FR-001、FR-005、FR-010）：`src/components/`（Breadcrumb, Card, Comments, Datetime, Footer, Header, LinkButton, Main, Pagination, ResponsiveTable, Socials, Tag）、`src/config.ts`、`src/config/`、`src/custom/`、`src/i18n/`、`src/layouts/`、`src/assets/icons/`、`src/pages/`、`src/styles/`、`src/utils/`、`src/types/config.ts`、`src/remark-collapse.d.ts`、`astro-paper.config.ts`、`copy-pagefind.mjs`。其中归档页、动态 OG 图、「编辑此页」、分享按钮、图片放大预览均属 AstroPaper 独有功能，**一律不移植**（FR-005）；归档页以新功能另写（T024）
- [ ] T003 [P] 从 `/tmp/astro-micro` 复制 Astro Micro 的基础组件到 `src/components/`：ArrowCard.astro、BackToPrevious.astro、BackToTop.astro、CodeCopyButton.astro、Container.astro、FormattedDate.astro、Link.astro、PostNavigation.astro、Tag.astro、TagCloud.astro、Callout.astro
- [ ] T004 [P] 从 `/tmp/astro-micro` 复制 `src/layouts/Layout.astro`、`src/lib/utils.ts`（含 `cn()` / `formatDate()` / `readingTime()`）、`src/types.ts`、`src/consts.ts` 到项目对应位置
- [ ] T005 [P] 从 `/tmp/astro-micro` 复制 `src/styles/global.css` 到 `src/styles/global.css`，保留其 `@import 'tailwindcss'`、`@plugin '@tailwindcss/typography'`、`@custom-variant dark (&:is(.dark *))` 与 `@theme` 字体变量块
- [ ] T006 将 `src/content/posts/` 的三篇文章迁移到 `src/content/blog/<slug>/index.md`（hello-world、markdown-vs-mdx、draft-example），并把前置元数据的 `pubDatetime` 改名为 `date`；删除 `featured` 与 `ogImage` 字段（FR-002、FR-003）
- [ ] T007 将 `src/content/pages/about.md` 迁移为 `src/content/info/about.mdx`，正文内容不变
- [ ] T008 创建 `src/content.config.ts`（FR-002、FR-004），只导出 `blog` 集合，schema 为 `title: z.string()`、`description: z.string()`、`date: z.coerce.date()`、`draft: z.boolean().optional()`、`tags: z.array(z.string()).optional()`，loader 为 `glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' })`；**不得导出 `projects` 集合**（FR-027）
- [ ] T009 重写 `astro.config.ts`（FR-004、FR-006、FR-007）：`integrations: [mdx(), sitemap()]`、`vite: { plugins: [tailwindcss()] }`、`markdown: { shikiConfig: { theme: "css-variables" } }`、`site: "https://dengmingcong.github.io/"`；**移除** `@astrojs/markdown-remark` 的 `unified()` 处理器与 `rehypeCallouts` / `rehypeTableWrapper` / `rehypeInlineToc` 插件
- [ ] T010 更新 `package.json` 依赖（FR-006、FR-007）：新增 `@fontsource/geist-sans`、`@fontsource/geist-mono`、`@fontsource-variable/geist`；移除 `@astrojs/markdown-remark`、`rehype-callouts`、`remark-collapse`、`remark-toc`、`satori`、`sharp`、`slugify`、`dayjs`、`lodash.kebabcase`、`@pagefind/default-ui`；保留 `astro@^7.4.12`、`@astrojs/mdx@^8.1.6`、`@astrojs/rss@^4.0.19`、`@astrojs/sitemap@^3.7.5`、`@tailwindcss/vite@^4.3.5`、`tailwindcss@^4.3.5`、`pagefind@^1.6.0`
- [ ] T011 更新 `tsconfig.json` 的路径别名：`"@/*": ["./src/*"]`，移除 `@/astro-paper.config` 别名
- [ ] T012 更新 `package.json` 的 build 脚本为 `astro check && astro build && pagefind --site dist && node copy-pagefind.mjs`，并重新创建 `copy-pagefind.mjs`（用 `node:fs` 的 `cpSync` 从 `dist/pagefind` 复制到 `public/pagefind`）
- [ ] T013 [P] 更新 `AGENTS.md`：主题来源改为 Astro Micro，内容目录改为 `src/content/blog/`，文章 URL 为 `/blog/<slug>/`，界面英文 / 文章中文的分工不变
- [ ] T014 [P] 更新 `README.md`：技术栈表格、目录结构示例、站点配置示例（改为 `src/consts.ts`）、构建与部署说明
- [ ] T015 从 `/tmp/astro-micro` 复制 `public/` 下需要的静态资源到 `public/`，**保留**现有的 `favicon.ico`、`favicon.svg`、`og-default.jpg`；**不得**复制 Micro 的 `public/pagefind/`（过期产物）

**Checkpoint**: Astro Micro 基线就位，但尚无页面。运行 `pnpm build` 应报错（缺页面），此为预期。

---

## Phase 2: Foundational（页面与路由，阻塞所有用户故事）

**Purpose**: 建立全部页面与路由，使站点可运行。这是所有用户故事的载体。

**⚠️ CRITICAL**: 本阶段完成前不能开始任何用户故事的工作。

- [ ] T016 创建 `src/pages/index.astro` 首页：从 `blog` 集合取最新文章列表（`filter(!draft)` + 按 `date` 倒序 + `slice(0, SITE.NUM_POSTS_ON_HOMEPAGE)`），用 `ArrowCard` 渲染；**不得**读取 `projects` 集合（FR-027）
- [ ] T017 创建 `src/pages/blog/index.astro` 文章列表页（FR-004）：按年份分组（`post.data.date.getFullYear()`），组内按 `date` 倒序，每组用 `ArrowCard` 渲染；**不做分页**（显式非目标，见 research.md 决策 6）
- [ ] T018 创建 `src/pages/blog/[...id].astro` 文章详情页（FR-004、FR-008）：`getStaticPaths` 返回 `params: { id: post.id }`（`post.id` 形如 `hello-world/index`，catch-all 路由会吞掉末尾 `index`，最终 URL 为 `/blog/hello-world/`），渲染标题、`FormattedDate`、`readingTime`、标签、`Content`、`PostNavigation`；`filter(!draft)` 排除草稿（FR-009）
- [ ] T019 创建 `src/pages/tags/index.astro` 标签总览页与 `src/pages/tags/[...id].astro` 标签详情页：从 `blog` 集合提取唯一标签，详情页筛选含该标签的文章并按 `date` 倒序
- [ ] T020 创建 `src/pages/about.astro` 关于页，读取 `src/content/info/about.mdx`
- [ ] T021 创建 `src/pages/404.astro` 404 页
- [ ] T022 创建 `src/pages/rss.xml.js`（`@astrojs/rss` 的 `rss()`，`items` 来自 `blog` 集合且排除草稿，`<language>en</language>`）
- [ ] T023 创建 `src/pages/robots.txt.ts` 静态文本端点
- [ ] T024 创建 `src/pages/archives/index.astro` 归档页：按年份分组，文章集合与 `/blog/` 一致（**新写功能，非移植 AstroPaper**，见 research.md 决策 7）
- [ ] T025 创建 `src/pages/search.astro` 搜索页：引入 `@pagefind/default-ui/css/ui.css`，用 `PagefindUI` 初始化，保留现有英文 `translations` 键集与 `focusOnSlash: true`
- [ ] T026 创建 `src/components/Head.astro`：从 `/tmp/astro-micro` 复制后改造 —— 保留 `ClientRouter`、主题预加载脚本、动画脚本、复制按钮脚本、Pagefind CSS/JS 引用；`og:image` 默认值改为 `/og-default.jpg`；favicon 保留项目现有的 `favicon.svg` / `favicon.ico`
- [ ] T027 创建 `src/components/Giscus.astro`：从 `/tmp/astro-micro` 复制，凭据从 `import.meta.env` 的 `PUBLIC_GISCUS_REPO` / `PUBLIC_GISCUS_REPO_ID` / `PUBLIC_GISCUS_CATEGORY` / `PUBLIC_GISCUS_CATEGORY_ID` 读取，四项任一为空则不渲染评论区
- [ ] T028 创建 `src/layouts/PostLayout.astro`：包裹 `Layout.astro`，提供文章页所需的正文与侧栏插槽（右侧 TOC 的容器留待 US3 填充）
- [ ] T029 运行 `pnpm build` 并修复所有报错，直到 `astro check` 报 0 errors、构建产出全部页面
- [ ] T030 运行 `pnpm lint` 与 `pnpm format:check`，修复至干净
- [ ] T031 用 `pnpm preview --port 4321` 验证 quickstart.md 第三关：8 条主要路由全部返回 200，`/posts/hello-world/` 返回 404，`dist/blog/` 中无 `draft-example` 目录
- [ ] T032 逐项核对 plan.md 的「删除清单」，确认 AstroPaper 专有文件残留数为 0（SC-012）

**Checkpoint**: 站点可运行、可构建，全部路由可达。基础功能齐备。

---

## Phase 3: User Story 1 - 以 Astro Micro 作为站点基础 (Priority: P1) 🎯 MVP

**Goal**: 站点整体呈现 Astro Micro 的视觉语言 —— 窄栏正文、灰色底衬、顶栏毛玻璃、
载入淡入动画，浅色／深色／跟随系统三态切换。

**Independent Test**: 打开首页与任意文章页，确认布局、配色、动画与 Astro Micro
一致，三态主题切换生效且刷新后保持，三篇中文文章正常渲染。

- [ ] T033 [US1] 在 `src/styles/global.css` 中确认并完善 `@theme` 块的字体变量（FR-050、FR-054）：`--font-sans: "Geist", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`、`--font-mono: "Geist Mono", "Noto Sans Mono CJK SC", ui-monospace, monospace`（西文在前，顺序不可颠倒 —— 详见 research.md 决策 3）
- [ ] T034 [US1] 在 `src/components/Head.astro` 中引入 Geist 字体：`@fontsource/geist-sans/100.css` ~ `900.css` 与 `@fontsource/geist-mono/100.css` ~ `900.css`，并补引入 `@fontsource-variable/geist` 的斜体字重文件用于 FR-051
- [ ] T035 [US1] 在 `src/styles/global.css` 中设定正文根字号为 `16px`（FR-056），并设置中文正文 `line-height: 1.8`、标题 `1.3`、代码块 `1.6`
- [ ] T036 [US1] 收紧正文宽度至约 30–40 个汉字/行（Micro 默认的 `65ch` 对汉字偏宽），并为正文标题添加 `scroll-margin-top` 预留固定顶栏高度
- [ ] T037 [US1] 在 `src/styles/global.css` 中添加中文排版细节：`body { line-break: strict; text-justify: inter-ideograph; overflow-wrap: break-word; }`
- [ ] T038 [US1] 在 `src/components/Footer.astro` 中实现三态主题按钮（浅色 / 深色 / 跟随系统），沿用 Micro 的 `toggleTheme()` / `preloadTheme()` / `updateThemeButtons()` 逻辑与 `localStorage.theme` 键值
- [ ] T039 [US1] 验证淡入动画：确认 `.animate` 元素的 `show` class 在载入后依次添加，且 `<noscript>` 兜底样式使无 JS 时内容可见
- [ ] T040 [US1] 验证主题切换无 FOUC：切换到深色后刷新，确认 `<html>` 元素在首次绘制前已带上 `dark` class
- [ ] T041 [US1] 验证 `astro check` 通过且无 `@fontsource/geist-sans` 的 TS 导入错误

**Checkpoint**: US1 完成 —— 站点在视觉上就是 Astro Micro。

---

## Phase 4: User Story 2 - 通过导航栏在主要栏目间跳转 (Priority: P1)

**Goal**: 顶栏呈现 Blog、Tags、About 三个文字链接 + Archive、Search 两个图标按钮，
样式与 flo-bit/blog-template 一致，当前栏目高亮。

**Independent Test**: 点击导航每一项验证跳转正确；逐个栏目页确认对应项高亮。

**依赖**: US1 的 `Header.astro` 基线。

- [ ] T042 [US2] 创建 `src/components/HeaderLink.astro`（FR-021）：接受 `href`、`active`、可选 `icon` prop，按 flo-bit 的 class 规则渲染 —— 激活态 `text-accent-700 hover:text-accent-600 dark:text-accent-500 dark:hover:text-accent-400`，常态 `text-base-900 dark:text-base-50`，基础类含 `text-sm font-semibold leading-6` 与 `transition-colors duration-300 ease-in-out`
- [ ] T043 [US2] 创建 `src/components/Header.astro` 顶栏（FR-020、FR-022）：左侧站点标题链接，右侧导航组 `flex items-center gap-1 text-sm`，依次渲染 Blog → Tags → About → 归档图标 → 搜索图标；**不得包含 Projects 项**（FR-027）
- [ ] T044 [US2] 为导航图标按钮实现 flo-bit 的圆角边框形态（FR-021、FR-028）：`rounded-sm border border-black/15 bg-neutral-100 px-2 py-1 text-xs`，深色 `border-white/20 bg-neutral-900`，悬停 `hover:bg-black/5`；搜索图标使用 flo-bit 的 16×16 放大镜 SVG path，归档图标用项目现有的 `IconArchive.svg` 或等价造型
- [ ] T045 [US2] 实现激活态判定（FR-022、FR-024）：为每个页面显式传入当前栏目标识（`blog` / `tags` / `about` / `archive` / `search`），文章详情页传 `blog`（FR-023），首页不传（所有项常态色）
- [ ] T046 [US2] 为激活项添加 `aria-current="page"`，为两个图标按钮添加 `sr-only` 文本标签（FR-025）
- [ ] T047 [US2] 在 375px 视口下验证五个导航入口全部可达、无横向滚动条、无裁切（FR-026）
- [ ] T048 [US2] 逐页验证激活态：`/blog/` → Blog；`/blog/hello-world/` → Blog；`/tags/` → Tags；`/about/` → About；`/archives/` → 归档图标；`/search/` → 搜索图标

**Checkpoint**: US1 + US2 完成 —— 导航可用且高亮正确。

---

## Phase 5: User Story 3 - 在文章页通过右侧目录跳转章节 (Priority: P2)

**Goal**: 文章页右侧固定目录，层级与正文标题一致，跟随滚动高亮当前章节。

**Independent Test**: 打开含多级标题的文章，滚动时目录高亮跟随；点击条目跳转到对应标题且不被顶栏遮挡。

- [ ] T049 [US3] 改造 `src/components/TableOfContents.astro`（FR-030）：接收 `headings` prop，用 `buildToc()` 按 `depth` 构建两级树（`depth === 2` 为顶层，其余挂到 `depth - 1` 父节点），渲染为右侧固定定位的 `<nav>`（替换 Micro 原有的 `<details>` 折叠形态）
- [ ] T050 [US3] 改造 `src/components/TableOfContentsHeading.astro`（FR-030、FR-036）：渲染 `text` 与 `slug`，`depth === 3` 的项缩进一级；激活项附加 `data-toc-active` 标记与激活色 class
- [ ] T051 [US3] 在 `src/layouts/PostLayout.astro` 中把正文与目录排成 `grid lg:grid-cols-[1fr_16rem]`，目录置于 `<aside class="hidden lg:block">`；窄屏下目录以可折叠控件置于正文上方，不得挤压正文宽度（FR-035）
- [ ] T052 [US3] 在 `src/pages/blog/[...id].astro` 中把 `render(post)` 返回的 `headings` 传给 `TableOfContents`；`headings.length === 0` 时不渲染目录且不留空白（FR-034）
- [ ] T053 [US3] 实现滚动高亮：用 `IntersectionObserver` 观察所有 `h2[id]` 与 `h3[id]`，取视口顶部往下第一个已越过的标题作为当前项，切换 `data-toc-active` 标记（FR-031）
- [ ] T054 [US3] 实现目录自动滚动：高亮项移出目录容器可视区域时，调整容器 `scrollTop` 使其保持可见（FR-032）
- [ ] T055 [US3] 实现锚点跳转：点击目录项滚动到对应标题，确保目标标题不被固定顶栏遮挡（配合 T036 的 `scroll-margin-top`）（FR-033）
- [ ] T056 [US3] 用原生 JS 实现（零客户端框架约束），不使用 Svelte/React 等
- [ ] T057 [US3] 在含 10 个以上标题的文章上验证滚动高亮准确率 ≥ 95%（SC-003），并验证点击后标题 `getBoundingClientRect().top` 大于 0 且未被顶栏覆盖

**Checkpoint**: US1~US3 完成 —— 目录在右侧且跟随滚动高亮。

---

## Phase 6: User Story 4 - 阅读中英文混排的文章 (Priority: P2)

**Goal**: 中英文混排美观 —— 英文真斜体、中文正立不倾斜、基线一致、无缺字。

**Independent Test**: 打开混排文章，对比中英文的字形、行高、基线，确认无缺字、英文斜体正确。

- [ ] T058 [US4] 在 `src/styles/global.css` 中为 Geist 声明带 `unicode-range` 的斜体 `@font-face`（`font-style: italic`，`unicode-range` 限定拉丁区段如 `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`），使汉字永远匹配不到该字体（FR-051）
- [ ] T059 [US4] 在 `src/styles/global.css` 中对中文字体族作用域化设置 `font-synthesis-style: none`，防止浏览器合成倾斜汉字；**不得全局禁用** —— 全局禁用会连带破坏回退字体的斜体（详见 research.md 决策 3）
- [ ] T060 [US4] 确认代码块使用 `--font-mono` 栈且中英文混排时基线对齐（FR-055）；若 Geist Mono 的中文回退宽度不匹配，可接受现状并在后续单独处理
- [ ] T061 [US4] 确认正文字体不引入中文字体 webfont：验证 `dist/index.html` 中无 `<Font>` 标签，中文字体仅用于构建期 OG 图
- [ ] T062 [US4] 目视验证中文段落无方框（tofu）、无缺字（FR-052），深色模式下对比度充足（FR-053）
- [ ] T063 [US4] 测量并确认中英文基线偏差在 1 像素以内（SC-005）：在同一行放置西文字符与汉字，比较 `getBoundingClientRect().bottom`

**Checkpoint**: US1~US4 完成 —— 中英混排排版达标。

---

## Phase 7: User Story 5 - 通过页脚图标联系作者 (Priority: P3)

**Goal**: 页脚以 flo-bit 造型呈现 GitHub、邮件、RSS 三个联系图标，各带无障碍标签。

**Independent Test**: 查看页脚图标，点击任一图标在新标签页打开正确地址。

- [ ] T064 [US5] 改造 `src/components/Footer.astro` 的图标区：从 flo-bit 的 `Footer.astro` 取 GitHub、Email、RSS 三个内联 SVG path，尺寸 `h-6 w-6`，颜色 `text-base-600 dark:text-base-400`，悬停 `hover:text-base-800 dark:hover:text-base-200`，图标组 `gap-1.5`（FR-040、FR-043）
- [ ] T065 [US5] 在 `src/consts.ts` 的 `SOCIALS` 中配置实际链接（FR-044）：GitHub `https://github.com/dengmingcong`、Email `mailto:mc.deng@outlook.com`、RSS `/rss.xml`；`Footer.astro` 按平台名映射到对应 SVG，**仅渲染已配置的链接**，不出现空占位（FR-041）
- [ ] T066 [US5] 为每个图标链接添加 `sr-only` 文本标签，SVG 本身加 `aria-hidden="true"`（FR-042）
- [ ] T067 [US5] 保留 Micro 的页脚布局：版权文字在左（`md:order-1`），图标组居中（`md:order-2`），主题按钮组在右
- [ ] T068 [US5] 验证浅色与深色模式下图标均清晰可见、悬停有颜色反馈（FR-043）

**Checkpoint**: 全部用户故事完成。

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 跨用户故事的收尾工作。

- [ ] T069 [P] 运行 quickstart.md 第四关至第九关的全部验证项，逐项勾选验收清单（SC-001 视觉一致性、SC-002 导航跳转与高亮、SC-004 锚点不被遮挡、SC-007 文章无回归、SC-008 原生功能完整、SC-009 窄屏可达、SC-010 键盘可达、SC-011 字号 16px）
- [ ] T070 更新 `README.md` 的「界面语言 / 内容语言」说明与主题来源链接（若 T014 已覆盖该内容则合并，避免重复编辑同一文件）
- [ ] T071 [P] 检查 `CHANGELOG.md`，记录主题替换这一重大变更
- [ ] T072 复核 sitemap：确认 `dist/` 中的 sitemap 不含 `/posts/` 路径，且含 `/blog/`、`/tags/`、`/archives/`、`/about/`
- [ ] T073 复核 RSS：确认 `<language>en</language>`、条目来自 `blog` 集合、URL 为 `/blog/<slug>/`、不含草稿
- [ ] T074 复核搜索：确认 `pnpm build` 后 `/search/` 能搜到中文文章标题，Pagefind `translations` 为英文
- [ ] T075 复核站点地图与 robots.txt 的 `site` 域名为 `https://dengmingcong.github.io/`
- [ ] T076 确认 `pnpm build` 在干净克隆上可复现（删除 `node_modules/.astro` 与 `dist/` 后重跑），并复核 SC-006 的字体体积口径（浏览器实际下载的字体体积；若口径为「构建产物中最大字体文件」则需另行引入切片方案，见 plan.md 的 Phase 1 后复核）
- [ ] T077 运行 `pnpm lint` 与 `pnpm format:check`，确保全部干净
- [ ] T078 最终核对 plan.md 的删除清单与 SC-012（残留数为 0）、SC-013（无重复构建）
- [ ] T079 合并到 `main` 前的最终确认：本地 `pnpm preview` 逐页目视检查浅色与深色两种模式
- [ ] T080 推送 `main` 并确认 GitHub Actions 部署成功，验证线上站点与本地一致

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖，可立即开始。**破坏性操作**，执行前须确认工作区干净
- **Foundational (Phase 2)**: 依赖 Phase 1 —— 阻塞所有用户故事
- **User Stories (Phase 3+)**: 均依赖 Phase 2。US1 为 MVP，可独立交付；US2 依赖 US1 的 Header 基线；US3/US4/US5 依赖 US1 的样式基线
- **Polish (Phase 8)**: 依赖全部用户故事完成

### User Story Dependencies

- **US1 (P1)**: Phase 2 完成后即可开始，无其他故事依赖 —— **MVP**
- **US2 (P1)**: 依赖 US1（`Header.astro` 基线）
- **US3 (P2)**: 依赖 US1（`global.css` 的排版基线）
- **US4 (P2)**: 依赖 US1（字体栈基线）
- **US5 (P3)**: 依赖 US1（`Footer.astro` 基线）

### Within Each User Story

- 样式类改动先于组件引用改动（否则新样式未生效时无法判断问题来源）
- 组件实现先于验证任务
- 每个故事完成后按其 Independent Test 独立验收

### Parallel Opportunities

- Phase 1 的 T003 / T004 / T005 / T007 / T013 / T014 / T015 互不依赖，可并行
- Phase 2 的 T016~T028 全部可并行（不同文件）
- US3 的 TOC 组件改造（T049 / T050）与 PostLayout 布局改造（T051）可并行
- US4 的字体声明（T058 / T059）可与 US3 的 TOC 工作并行
- US5 与 US3 / US4 无文件冲突，可并行

---

## Parallel Example: Phase 2

```bash
# 页面与组件全部落在不同文件，可一次铺开
Task: "创建 src/pages/index.astro 首页"
Task: "创建 src/pages/blog/index.astro 文章列表页"
Task: "创建 src/pages/blog/[...id].astro 文章详情页"
Task: "创建 src/pages/tags/index.astro 与 src/pages/tags/[...id].astro"
Task: "创建 src/pages/archives/index.astro 归档页"
Task: "创建 src/components/Head.astro"
Task: "创建 src/components/Giscus.astro"
```

## Parallel Example: User Story 4

```bash
Task: "在 src/styles/global.css 中为 Geist 声明带 unicode-range 的斜体 @font-face"
Task: "在 src/styles/global.css 中对中文字体族作用域化设置 font-synthesis-style: none"
```

---

## Implementation Strategy

### MVP First（User Story 1 only）

1. 完成 Phase 1: Setup —— Astro Micro 基线就位
2. 完成 Phase 2: Foundational —— 站点可运行、可构建
3. 完成 Phase 3: User Story 1 —— 视觉上就是 Astro Micro
4. **STOP 并验证**：按 US1 的 Independent Test 独立验收
5. 此时站点已可用 —— 可部署或继续做后续故事

### Incremental Delivery

1. Setup + Foundational → 基线就绪
2. US1 → 独立验证 → 部署（**MVP**）
3. US2 → 独立验证 → 部署（导航可用）
4. US3 → 独立验证 → 部署（目录可用）
5. US4 → 独立验证 → 部署（排版达标）
6. US5 → 独立验证 → 部署（页脚完成）
7. Polish → 全面验证 → 合并到 `main`

### 风险提示

- Phase 1 是破坏性的。若中途需要回退，`git checkout main` 即可回到 AstroPaper 版本
- Phase 2 结束时站点应当「能用但不够好看」—— 此时的验证重点是**路由与构建**，不是视觉
- 部署在 Phase 8 的 T080 才发生。Phase 1~7 全部在分支上进行

---

## Notes

- [P] 任务 = 不同文件，无依赖
- [Story] 标签映射到 spec.md 的用户故事，便于追溯
- 无自动化测试任务 —— 本项目无测试套件，验收依据为 quickstart.md
- 每个任务完成后提交（按章程原则 III，逐任务与用户确认后再进行下一个）
- 遇到与规格冲突时，先报告再调整，不静默扩大范围
