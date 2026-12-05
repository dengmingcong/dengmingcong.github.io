---
description: "提升站点 SEO 友好度 —— 任务清单"
---

# Tasks: 提升站点 SEO 友好度

**Input**: `specs/003-improve-seo/` 下的设计文档（spec.md、plan.md、research.md、data-model.md、contracts/seo-contract.md、quickstart.md）

**分支**: `feature/003-improve-seo` · **日期**: 2026-12-04

**进度**: **29 / 29 完成** —— 全部任务做完，下一步是把分支合进 `main` 并部署

| 阶段 | 状态 | 任务 |
|---|---|---|
| Phase 1 Setup | ✅ 完成 | T001 ✓ · T002 ✓ |
| Phase 2 Foundational | ✅ 完成 | T003 ✓ · T004 ✓ · T005 ✓ |
| Phase 3 US1 结构化数据（P1）🎯 MVP | ✅ 完成 | T006 ✓ · T007 ✓ · T008 ✓ · T009 ✓ |
| Phase 4 US2 分享卡片（P1） | ✅ 完成 | T010 ✓ · T011 ✓ · T012 ✓ · T013 ✓ · T014 ✓ · T015 ✓ |
| Phase 5 US3 面包屑（P2） | ✅ 完成 | T016 ✓ · T017 ✓ |
| Phase 6 US4 索引清单（P2） | ✅ 完成 | T018 ✓ · T019 ✓ · T020 ✓ · T021 ✓ |
| Phase 7 US5 标题摘要约束（P2） | ✅ 完成 | T022 ✓ · T023 ✓ · T024 ✓ |
| Phase 8 Polish | ✅ 完成 | T025 ✓ · T026 ✓ · T027 ✓ · T029 ✓ |
| Phase 9 定位文案（2026-12-05 追加） | ✅ 完成 | T028 ✓ |

**格式**: `- [ ] [ID] [P?] [Story?] 描述（含文件路径）`（完成的任务勾成 `- [x]`）

- **[P]**: 可与同阶段其它任务并行（文件不同、无依赖）
- **[Story]**: 所属用户故事（US1 ~ US5）。Setup / Foundational / Polish 阶段**不带**故事标签
- 每条任务的描述末尾给出**本任务完成后要跑的验证命令与期望结果** —— 章程原则 I 要求「每一步都能被验证」

**执行约束**（章程原则 III）：一次只做一个任务，完成并汇报后等作者确认再继续。
**测试套件**：本轮**不引入**自动化测试套件（计划阶段已定，见 plan.md「显式非目标」第 8 条）——
验证靠 `astro check` / `eslint` / `prettier` + 产物文本扫描 + 人工核对，命令见 quickstart.md。

---

## Phase 1: Setup（共享基础设施）

**目的**: 准备好本轮要用到的依赖与公共文案常量。

- [x] T001 [P] 在 `package.json` 的 `devDependencies` 中加入 `schema-dts@2.1.0`（执行 `pnpm add -D schema-dts@2.1.0`）；确认 `pnpm-lock.yaml` 同步更新且 `dependencies` 不变 —— 它是纯类型包（运行时零代码），只用于给结构化数据对象做字段名类型保障。验证：`node -e "console.log(require('./node_modules/schema-dts/package.json').version)"` 输出 `2.1.0`
- [x] T002 [P] 在 `src/consts.ts` 与 `src/types.ts` 中新增本轮共享常量：① 分享图常量（路径 `/og-default.jpg`、宽 `1200`、高 `630`、替代文字取 `SITE.DESCRIPTION` 的值 —— FR-019 要求它与站点对自身的描述一致）；② 站点语言 `zh-CN`（供 `inLanguage` 使用，`og:locale` 另按 Open Graph 协议写成 `zh_CN`）；③ 首页文档标题「邓明聪 · 个人博客」。新增界面文案一律写入 `src/consts.ts`（章程「附加约束」要求），类型定义放在 `src/types.ts`。验证：`pnpm check` 0 errors，且 `pnpm build` 的产物与改动前逐字一致

---

## Phase 2: Foundational（阻塞性前置）

**目的**: 建立所有用户故事都依赖的两条通路 —— 构建期的取数函数、页面 → Layout → Head 的 props 传递。
**⚠️ 关键**: 本阶段未完成前，任何用户故事都不能开始。

- [x] T003 新建 `scripts/post-meta.ts`（仓库根目录的 `scripts/`，与既有的 `copy-pagefind.mjs` 并列；**不要放进 `src/`**，避免被应用的 Vite 模块图收录）：导出 `readPostMeta(): PostMeta[]`，用 `import.meta.glob("../src/content/blog/**/*.{md,mdx}", { eager: true, query: "?raw", import: "default" })` 读原始文本，定向提取 frontmatter 的 `title` / `description` / `date` / `draft` 四个标量字段；跳过文件名以 `_` 开头的文件（如 `_template.md`）；`date` 要能解析 `2026-12-03` 与 `2026-12-03T00:00:00.000Z` 两种写法，解析失败的条目**跳过而非报错**。**结果必须经函数返回值传出** —— 模块级 `const` 在集成钩子里取到的是 `undefined`（research.md D3 实测）。另外算出 `lastModified`：取 `max(发布日期, 该文件最后一次 git 提交时间)`，git 用 `git log -1 --format=%H%n%cI -- <文件>`；并读 `.git/shallow` 的边界提交判断历史是否被截断，若某篇文章的提交落在边界上就退回发布日期并打印告警（research.md D11）。验证：探针打印 `readPostMeta()` 的结果，确认 `id` / `path` / `title` / `description` / `date` / `draft` / `lastModified` 七个字段都对
- [x] T004 把文章数据送到页面：在 `astro.config.ts` 调用 `readPostMeta()` **一次**，把结果里的 `lastModified` 按 id 建成映射，通过 `vite.define` 注入为全局常量 `__POST_LAST_MODIFIED__`；在 `src/types/globals.d.ts` 里给它加类型声明（`Record<string, string>`）；同时给 `.github/workflows/deploy.yml` 的 `actions/checkout` 加 `fetch-depth: 0`（浅克隆里 git 拿不到真实的最后提交时间 —— research.md D11）。验证：`pnpm build` 通过且 `astro check` 0 errors；探针能读到 `__POST_LAST_MODIFIED__` 且值与 `readPostMeta()` 一致
- [x] T005 扩展 `src/layouts/Layout.astro` 与 `src/components/Head.astro` 的 Props 并建立透传通路：`Layout` 新增可选 `documentTitle`（给了就用它作完整 `<title>`，不给则拼 `${title} | ${SITE.TITLE}`）、`article`（形状 `{ headline: string; publishedTime: string; modifiedTime: string; tags?: string[] }`）、`noindex`（boolean），三者都传给 `Head`；`Head` 侧只接收并声明，**本任务不改动任何标签的输出** —— 各用户故事再分别填内容。验证：`pnpm build` exit 0，`dist/**/*.html` 与改动前逐字一致

---

## Phase 3: User Story 1 - 搜索引擎能准确读出每篇文章是什么（Priority: P1）🎯 MVP

**目标**: 让搜索引擎能直接读出「这是一篇文章，作者是谁，什么时候发的，在哪」。

**独立测试**: 打开任意一篇文章页，检查页面中是否存在机器可读的文章元信息，且其中的标题、发布日期、作者、标签、地址与页面上肉眼可见的内容完全一致；同一份元信息能被主流搜索引擎的结构化数据校验工具判定为无错误。

**范围提醒**: 本故事交付 `WebSite`、`Person`、`BlogPosting` 三个节点。`BreadcrumbList` 属于 US3。

- [x] T006 [US1] 在 `src/components/Head.astro` 建立结构化数据的输出机制：**每个顶层类型输出一个独立的** `<script type="application/ld+json">`（不是一个 `@graph` —— Google 自己的文档示例是分开的脚本，富媒体搜索结果测试按类型分别报错，作者拿它验收时报告更清楚）。内容为 `JSON.stringify` 序列化后把 `<` 替换成 `\u003c` 的字符串，用 `set:html` 渲染；`is:inline` 不必显式写（`<script>` 上有 `src` 以外的属性时 Astro 自动内联）。**不要用 HTML 实体转义** —— `<script>` 是 raw text 元素，实体在脚本内容里不会被解码，标题里的 ASCII 引号会变成字面量 `&quot;`。验证：`pnpm check` 0 errors、`pnpm lint` 与 `pnpm format:check` 无告警；`pnpm build` exit 0 且 `dist/**/*.html` 与改动前**逐字一致**（节点列表此刻为空，产物里 `application/ld+json` 出现 **0** 次）。另用一次性探针（临时塞两个节点，值里带 `<`、`</script>`、`"`、`&`，验证后已删除）确认机制本身：两个节点产出**两个独立**脚本、标签形状恰为 `<script type="application/ld+json">`（无多余属性、无 `type="module"`）、内容可 `JSON.parse` 且值逐字还原、不含 `<` 与 `&amp;`/`&quot;` 实体、值里的 `</script>` 不会提前闭合标签（开闭标签数相等）
- [x] T007 [P] [US1] 在 `src/components/Head.astro` 输出两个恒定节点（每个页面都有）：`WebSite`（`@id` 为 `{站点地址}#website`，字段 `url` / `name` / `description` / `inLanguage`）与 `Person`（`@id` 为 `{站点地址}#person`，字段 `name` / `url` / `email` / `sameAs`，`sameAs` 只放本人 GitHub 主页，不放 `?tab=repositories` 这类变体，也不放仓库 URL）。用 `schema-dts` 的 `WithContext<WebSite>` / `WithContext<Person>` 做字段名类型保障（`WithContext<T>` 会强制要求 `@context: "https://schema.org"`）。**不输出** `publisher`（不在 Google 的站点名称推荐表里）与 `potentialAction`（搜索框结构化数据已于 2024-11-21 全局下线）。验证：`pnpm check` 0 errors、`pnpm lint` 与 `pnpm format:check` 无告警、`pnpm build` exit 0；8 个页面（首页 / 博客列表 / 归档 / 标签列表 / 标签页 / 关于 / 文章页 / 404）**各 2 个** ld+json 块且依次为 `WebSite`、`Person`；每块可 `JSON.parse`、不含 `<` 与 HTML 实体、`@context` 均为 `https://schema.org`、**无** `publisher` 与 `potentialAction`；字段集合恰为契约 §2.1 的两组（`WebSite`：`@id` `https://dengmingcong.github.io/#website`、`url` `https://dengmingcong.github.io/`、`name` 邓明聪、`description` 同 `SITE.DESCRIPTION`、`inLanguage` `zh-CN`；`Person`：`@id` `…/#person`、`name` 邓明聪、`url` `https://dengmingcong.github.io/about`、`email` `mc.deng@outlook.com`、`sameAs` `https://github.com/dengmingcong`）。另用两个一次性探针确认类型保障真的生效（验证后已删除）：字段名拼错成 `desciption` 被 `TS2561` 挡住并提示「Did you mean to write 'description'?」；`Person` 漏 `@context` 被 `TS2322` 挡住
- [x] T008 [P] [US1] 在 `src/pages/blog/[...id].astro` 组装 `ArticleMeta` 并传给 `Layout`：`headline` 取 `post.data.title`（**原标题，不带**「| 邓明聪」后缀）、`publishedTime` 为 `post.data.date.toISOString()`、`modifiedTime` 为 `__POST_LAST_MODIFIED__[post.id]`（取不到时退回 `publishedTime`）—— **与站点地图的 `lastmod` 是同一个值**（research.md D11）、`tags` 取 `post.data.tags`（为空时传 `undefined`）。草稿文章本就不在 `getStaticPaths()` 里，无需额外过滤。验证：`pnpm check` 0 errors、`pnpm lint` 与 `pnpm format:check` 无告警、`pnpm build` exit 0；另用一次性探针（把组装好的 `article` 临时渲染进产物，验证后已删除）确认四个字段都传到位：`headline` = `Stoma`（**原标题**，与页面 `<h1>` 逐字相同）、`publishedTime` = `2026-12-03T00:00:00.000Z`（与页面 `<time datetime="…">` **逐字相同**）、`modifiedTime` = `2026-12-04T14:46:01.000Z`（**git 最后提交时间**，不是发布日期 —— 本仓库虽是浅克隆，但边界提交 `af69926` ≠ stoma 的 `8de93a6`，故 git 时间可信）、`tags` = `["stoma","projects"]`。本任务只铺管道、`Head` 尚未消费 `article`，产物与 T007 状态**逐字一致**（9 / 9）
- [x] T009 [US1] 在 `src/components/Head.astro` 输出 `BlogPosting` 节点：**仅当 `article` prop 存在时输出**，字段为 `headline` / `description`（与 `<meta name="description">` 逐字相同）/ `image`（ImageObject，含 `url` / `width` / `height` / `caption`）/ `datePublished` / `dateModified` / `author`（`{ "@id": "{站点地址}#person" }`）/ `mainEntityOfPage` / `inLanguage` / `keywords`（取 `article.tags`）/ `isPartOf`（`{ "@id": "{站点地址}#website" }`）。用 `schema-dts` 的 `WithContext<BlogPosting>` 做类型保障。**不输出** `publisher`（Google 的文章文档里根本没有这个属性，加上去等于塞一个假的 Organization）。⚠️ `image` 的 `width` / `height` **必须写成字符串**（`"1200"` / `"630"`）—— schema.org 把这两个属性定义为 `QuantitativeValue | Text`，`schema-dts` 会拒绝数字（实测 `TS2322`）；Google 的解析器两种都认。验证：`pnpm check` 0 errors、`pnpm lint` 与 `pnpm format:check` 无告警、`pnpm build` exit 0；文章页 **3** 个 ld+json 块（`WebSite`、`Person`、`BlogPosting`），非文章页 **2** 个；每块可 `JSON.parse` 独立解析，不含 `<` 字符与 `&amp;` / `&quot;` 实体。逐条核对：`headline` = `Stoma`（与页面 `<h1>` 逐字相同）、`description` 与 `<meta name="description">` 逐字相同、`datePublished` = `2026-12-03T00:00:00.000Z`（与页面 `<time datetime>` 逐字相同）、`dateModified` = `2026-12-04T14:46:01.000Z`（git 提交时间）、`mainEntityOfPage.@id` 与 canonical **逐字相同**、`author.@id` 与 `isPartOf.@id` 指向**同一页面上存在**的节点（无悬空引用）、`image.width` / `height` 是字符串 `"1200"` / `"630"`、`image.url` 为绝对地址、`image.caption` 非空、`keywords` = `["stoma","projects"]`、**无** `publisher`、**无** `@graph`。另用一次性探针确认类型保障真的生效（验证后已删除）：`width` / `height` 改成数字被 `TS2322` 挡住。产物对比：只有文章页变了（仅新增那一个块），其余 8 个页面与 T007 状态**逐字一致**

---

## Phase 4: User Story 2 - 文章被分享出去时，呈现的是一篇文章而不是一个网页（Priority: P1）

**目标**: 分享卡片上写着标题、摘要、发布日期，一眼能看出这是什么时候写的、来自哪个站点。

**独立测试**: 把任意一篇文章的链接粘贴到任意社交平台的预览框，确认卡片显示文章标题、摘要、发布日期；确认文章页的分享类型被标记为「文章」而非「网页」；确认全站使用同一张默认配图，且该配图带有非空的替代文字与准确的像素宽高。

- [x] T010 [US2] 在 `src/components/Head.astro` 把 `og:type` 从硬编码的 `website` 改为分支：**有 `article` prop 时输出 `article`，否则输出 `website`**。验证：`pnpm build` 后 `dist/blog/stoma.html` 的 `og:type` 为 `article`，其余 8 个页面（含 404）为 `website`
- [x] T011 [US2] 在 `src/components/Head.astro` 补齐 Open Graph 标签：`og:site_name`（`邓明聪`）、`og:locale`（`zh_CN` —— Open Graph 协议用**下划线**分隔语言与地区，与 `<html lang>` 的 `zh-CN` 不同）、`og:image`（默认配图的**绝对地址**）、`og:image:alt`（非空）、`og:image:type`（`image/jpeg`）、`og:image:secure_url`（与 `og:image` 同址）、`og:image:width`（`1200`）、`og:image:height`（`630`）。验证：9 个页面逐条核对 —— `og:url` 与 canonical 相同、`og:title` 与 `<title>` 相同、`og:description` 与 `meta description` 相同、`og:image` 为绝对地址 `https://dengmingcong.github.io/og-default.jpg`、`og:image:alt` 非空、`og:image:type` = `image/jpeg`、`og:image:secure_url` 与 `og:image` 同址、`og:image:width` / `height` = `1200` / `630`、`og:site_name` = `邓明聪`、`og:locale` = `zh_CN`（下划线）
- [x] T012 [US2] 在 `src/components/Head.astro` 把 Twitter 标签的属性名从 `property="twitter:…"` 改为 `name="twitter:…"`（X 的官方文档用 `name`，Facebook 的 Open Graph 用 `property`，两者不通用），并补上 `twitter:image:alt`（与 `og:image:alt` 相同）。**不输出** `twitter:site` / `twitter:creator` —— 站点没有 X/Twitter 账号（`SOCIALS` 里只有 GitHub、邮件、RSS）。`twitter:url` 保留不动（X 的官方清单里没有它，但它是无害的冗余）。验证：全站 `property="twitter:` 出现 **0** 次；每个页面 `name="twitter:…"` **6** 条；`twitter:image:alt` 与 `og:image:alt` 逐字相同；`twitter:site` / `twitter:creator` 出现 **0** 次
- [x] T013 [US2] 在 `src/components/Head.astro` 输出文章页专有的 `article:*` 标签，**仅当 `article` prop 存在时输出**：`article:published_time` 与 `article:modified_time`（ISO 8601，取值与结构化数据的 `datePublished` / `dateModified` 同源 —— 两者**不同**：D11 之后 `dateModified` 取「发布日期与最后提交时间中较晚的一个」）、`article:author`（作者主页 `/about` 的**绝对地址**）、`article:tag`（每个标签一条，可重复）。验证：`dist/blog/stoma.html` 里有 `article:published_time` 等标签，而 `dist/blog.html` 里 `article:` 出现次数为 **0**。验证：`dist/blog/stoma.html` 里有 `article:published_time` 等标签，而 `dist/blog.html` 里 `article:` 出现次数为 **0**（文章页 5 条：published / modified / author / 两条 tag；两个日期与结构化数据逐字相同）
- [x] T014 [P] [US2] 新建 `scripts/og-image.html`：分享图的 HTML 源，画布 1200×630，**背景用主题色的深色档 `accent-900`（`#0B534D`，接近品牌色 `#0F766E`）**、**标识直接用 `public/favicon.svg` 的图形**（同一个圆角方块与那两道斜笔画，不再用字母代替）、标题之下的细线用 `#5EEAD4`、点阵用 `#87BBB7`（站点 `accent-400`）—— **这三点是作者看过初稿后定的**：初稿是深蓝底 + 反白的字母 `d`，作者要求换成 favicon 并把背景换成接近主题色的颜色。favicon 的配色在源文件里由 `prefers-color-scheme` 决定，而那条查询问的是机器而不是文档，所以内联副本**把配色钉死**（浅色一档写死、去掉媒体查询）—— 否则同一份文件在深色模式的机器上会渲出另一张图。标题「邓明聪 · 个人博客」、副标题「业余产品经理，用 AI 把想法变成自己的产品」（副标题于 2026-12-05 随站点新定位一并换掉）。字体用 `file://` **相对路径**引用 `../node_modules/@fontsource/noto-sans-sc/files/noto-sans-sc-chinese-simplified-600-normal.woff2` 与 `../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2`（通过 `@font-face` 的 `src`），**不依赖网络** —— 中文字形必须一字不差。构图延续旧图语言：居中标识 + 点阵／细线装饰 —— 标识已由字母改为 favicon 图形、背景已由深蓝改为品牌青深色档（见本条前文）。验证：无头 Chrome 渲染成功（1200×630），中文字形与文案一字不差
- [x] T015 [US2] 用无头 Chrome 渲染 `scripts/og-image.html` 为 1200×630 PNG（`--headless --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot=…`），再用 macOS 自带的 `sips` 转成 JPEG（`-s format jpeg -s formatOptions 80`）并**替换 `public/og-default.jpg`**（**路径不变**，全站只此一张）。产出物必须是 1200×630 且 ≤ 300 KB（旧图是 5472×3072 / 1.4 MB）。**把图稿交给作者过目，作者确认后才算完成** —— 章程原则 III，作者对最终图稿有否决权。验证：`sips -g pixelWidth -g pixelHeight public/og-default.jpg` 输出 `1200 × 630`；`ls public/ | grep -i 'og-'` 只有 `og-default.jpg` 一个。**已获作者确认**（2026-12-05）：第三稿按新口号「业余产品经理，用 AI 把想法变成自己的产品」重出并替换（1200×630 / 43 KB，约为旧图的 3%），作者看过后认可。Phase 4 至此收尾

---

## Phase 5: User Story 3 - 搜索引擎能顺着站点的层级找到内容（Priority: P2）

**目标**: 让机器能读出「站点 › 博客 › 某篇文章」这条路径，而不只是导航栏里的文字。

**独立测试**: 打开一篇文章，确认页面中声明了一条从站点到该文章的面包屑路径，且路径上的每一级都对应一个真实可访问的地址。

- [x] T016 [US3] 在 `src/components/Head.astro` 输出 `BreadcrumbList` 节点，**仅当 `article` prop 存在时输出**：`itemListElement` 为三级（首页 → 博客 → 文章标题），每级含 `name` 与 `position`（**从 1 开始连续**，Google 要求面包屑至少两级才会被渲染）；**末级不给 `item`** —— 那是当前页，地址是隐含的（`name` 不带 `item` 时 `name` 也不是必填）。用 `schema-dts` 的 `WithContext<BreadcrumbList>` 做类型保障。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；文章页 **4** 个 ld+json 块，依次 `WebSite`、`Person`、`BlogPosting`、`BreadcrumbList`；`position` 为 1 / 2 / 3 连续；末级无 `item`；两级名称取自 `HOME.TITLE`（首页）与 `BLOG.TITLE`（博客）；其余 8 个页面仍只有 2 个块、全站 `BreadcrumbList` 字样仅在文章页出现 1 次
- [x] T017 [US3] 在 `src/components/Head.astro` 给面包屑前两级填入绝对地址（站点根 `/` 与文章列表 `/blog`，与 canonical 同形：站点绝对地址、无尾斜杠、无文件扩展名），并核对同一篇文章的地址在**四处逐字相同**：`<link rel="canonical">`、结构化数据的 `mainEntityOfPage`、站点地图 `<loc>`、订阅源条目的 `<link>`。验证：文章页有 **4** 个 ld+json 块（依次 `WebSite`、`Person`、`BlogPosting`、`BreadcrumbList`）；面包屑末级 `item` 为 `undefined`；文章地址在**四处逐字相同** —— `<link rel="canonical">`、结构化数据的 `mainEntityOfPage.@id`、站点地图 `<loc>`、订阅源条目 `<link>`，均为 `https://dengmingcong.github.io/blog/stoma`；面包屑前两级地址与对应页面的 canonical 逐字相同（首页 `https://dengmingcong.github.io/`、博客 `https://dengmingcong.github.io/blog`），形状为绝对地址、无文件扩展名、无多余尾斜杠；前两级指向的页面在产物里真实存在且都在站点地图里；8 个非文章页仍不含 `BreadcrumbList`；US1 结构化数据与 US2 标签两套回归复验仍全部通过

---

## Phase 6: User Story 4 - 站点向搜索引擎交出的索引清单是完整且准确的（Priority: P2）

**目标**: 站点地图反映文章的更新情况，404 不被收录，订阅源能被自动发现。

**独立测试**: 检查生成的站点地图，确认每一条文章记录都带有该文章的发布日期作为最后更新时间，而静态页面的记录不带该字段，且其中的地址全部可以正常访问；确认 404 页面带有不被收录的声明；确认在任意页面的源代码中都能找到指向订阅源的声明。

- [x] T018 [P] [US4] 实现 404 页的不收录声明：在 `src/components/Head.astro` 中 `noindex` 为真时输出 `<meta name="robots" content="noindex, follow" />` 并**抑制 canonical**（canonical 的语义是「这个页面的正身是那个地址」，而 404 页没有正身；现在输出的 `https://dengmingcong.github.io/404` 是一个**并不存在**的地址，纯噪声）；在 `src/pages/404.astro` 传 `noindex`。其余页面照常输出 canonical，且**不输出** robots 标签（默认允许收录）。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；`dist/404.html` 有 `<meta name="robots" content="noindex, follow">` 且 `rel="canonical"` 出现 **0** 次；其余 8 个页面各 1 条 canonical、0 条 robots；全站 `name="robots"` 只出现 1 次；404 页的 `<title>`、`og:type`、`og:url` 未受影响
- [x] T019 [P] [US4] 在 `astro.config.ts` 给 `sitemap()` 加 `serialize` 回调：用 T004 已经算好的 `lastModifiedById` 映射，只给文章 URL（`/blog/<id>`）挂 `lastmod`（取 `lastModified` —— 发布日期与最后提交时间中较晚的一个），静态页（`/`、`/about`、`/archives`、`/blog`、`/tags`、`/tags/*`）**不带**该字段（每次部署都变的时间戳会被搜索引擎忽略；Google 明确说聚合页可以不写）。注意 `serialize` 必须**返回** item 而不是原地改。验证：`dist/sitemap-0.xml` 里只有 `/blog/stoma` 那一条带 `<lastmod>`，且它与结构化数据的 `dateModified` 逐字相同。**与任务原文的一处偏差**：实现没有直接用 `lastModifiedById`，而是另建了一张**按路由（path）作键**的表 —— `serialize` 回调拿到的是 URL，不是文章 id，按路径查更直接，也不会把路径拆成 id 再拼回去（那一步最容易出错）。两表的值同源，都出自 `readPostMeta()` 的同一个 `lastModified`。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；`dist/sitemap-0.xml` 共 8 条，只有 `/blog/stoma` 那条带 `<lastmod>2026-12-04T14:46:01.000Z</lastmod>`，其余 7 条静态页均无该字段；该值与文章页结构化数据的 `dateModified` **逐字相同**；404 页不在站点地图里；`robots.txt` 指向的 `sitemap-index.xml` 在产物里真实存在。⚠️ 类型坑：`serialize` 回调里 `lastmod` 要的是**字符串**（取自 `sitemap` 包的 `SitemapItemBase`），写 `Date` 会被 `tsc` 挡住
- [x] T020 [US4] 在 `astro.config.ts` 给 `sitemap()` 加 `namespaces`，把 `news` / `xhtml` / `image` / `video` 四个命名空间逐个关掉 —— 本站没有新闻、没有多语言、没有图片页、没有视频，它们全是空壳，官方文档称之为 XML 膨胀。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；`dist/sitemap-0.xml` 与 `dist/sitemap-index.xml` 的根元素上 `xmlns` 只剩 `http://www.sitemaps.org/schemas/sitemap/0.9` 一条；8 条地址与 T019 状态一致，`/blog/stoma` 的 `lastmod` 仍在。注：索引文件里的 `<sitemap><lastmod>` 是 `@astrojs/sitemap` 自身的行为 —— 它取子站点地图里最新的条目日期，好让搜索引擎不必把所有子文件重抓一遍
- [x] T021 [US4] 在 `src/components/Head.astro` 输出两条抓取入口声明：`<link rel="sitemap" href="/sitemap-index.xml" />` 与 `<link rel="alternate" type="application/rss+xml" title="邓明聪" href="{订阅源绝对地址}" />`（订阅源现址是 `/rss.xml`）。浏览器与阅读器据此自动发现订阅源，访客无需手动输入地址。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；9 个页面各 1 条 `rel="sitemap"` 与 1 条 `rel="alternate"`；两条都指向产物里真实存在的文件（`/sitemap-index.xml` 与 `https://dengmingcong.github.io/rss.xml`）；404 页仍是 robots 有、canonical 无，其余 8 个页面的 canonical 都在

---

## Phase 7: User Story 5 - 文章的标题与摘要在可控范围内（Priority: P2）

**目标**: 标题与摘要有明确写法标准，发布前就能看到偏离标准的提示，而不是等到搜索结果里才发现。

**独立测试**: 对全站现有文章跑一次检查，确认所有文章的标题与摘要都落在约定区间内，且检查结果为「全部通过」；随后故意写一篇超长标题的文章，确认检查能把它指出来。

- [x] T022 [P] [US5] 新建 `scripts/seo-checks.ts`：一个 Astro 集成，在 `astro:build:done` 钩子里用注入的 `logger.warn` 报出越界的文章 —— `title` 超过 30 个字符、`description` 不在 30–80 个字符之间、`description` 以「本文介绍」「这篇文章讲」这类无信息量的引导语开头。告警信息必须含**文章 id、字段名、当前长度、允许区间**（作者要能直接定位，不必逐篇人工排查）。**只告警不抛错** —— 构建在存在告警时仍须成功产出完整站点（FR-034）。长度按实际显示长度计算，中英文混排按同一口径。**与任务原文的一处澄清**：引导语检查针对的是 frontmatter 里的 `description`（也就是真正写进 `meta description`、进搜索结果的那句），**不是正文首段** —— 正文怎么开头由文章自己决定，`description` 才是被搜索引擎拿来当摘要的那句。草稿不检查（草稿没有页面，摘要也不会出现在任何地方）。长度按**码点**计数，一个 emoji 算一个字符而不是两个。规则写成纯函数 `checkPost(post)`，与日志无关，可单独调用。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；现存唯一一篇文章 stoma 全部通过（标题 5 字、摘要 38 字、无引导语），构建输出「标题与摘要的检查：全部通过」
- [x] T023 [US5] 在 `astro.config.ts` 引入并注册 `scripts/seo-checks.ts` 的集成，把 `readPostMeta()` 的结果作为参数传进去 —— 全文只 glob 一次、只解析一次 frontmatter（集成只消费参数，不自己再去 glob）。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；集成拿到的是 `astro.config.ts` 顶部已读好的那一份元数据，**没有第二次 glob**。**反向验证**（临时放两篇探针文章，跑完已删除，产物里已确认没有它们）：标题 35 字 → 「[seo] zz-probe-check 的 title：标题长度为 35 个字符，超出上限 30 个字符」；摘要以「本文介绍」开头 → 「…的 description：摘要以「本文介绍」开头，没有直接说明文章主题」；摘要 86 字 → 「…摘要长度为 86 个字符，超出上限 80 个字符」；摘要 2 字 → 同样被指出来。四条告警都带上了文章 id、字段名、当前长度与允许区间；**带着告警的构建退出码仍是 0**（FR-034）。探针删除后重建，输出回到「全部通过」
- [x] T024 [P] [US5] 在 `src/pages/index.astro` 传 `documentTitle="邓明聪 · 个人博客"`，让首页的 `<title>` 与 `<meta name="title">` 输出「邓明聪 · 个人博客」而不是「首页 | 邓明聪」；其余页面保持「页面标题 | 邓明聪」的既有形式。同时核对各列表页（`/blog`、`/archives`、`/tags`、`/tags/<tag>`、`/about`）的 `meta description` **两两不同** —— 现状已满足（`BLOG.DESCRIPTION`、「所有文章，按年份分组。」、「全站使用过的所有标签。」、`标签为「x」的文章。`、关于页自己的描述），本任务只需确认没有重复。**实现细节**：标题用的是 `consts.ts` 里已有的常量 `HOME.DOCUMENT_TITLE`（T002 建的），不是硬编码字符串 —— 章程要求界面文案只有一个出处。验证：`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过；首页 `<title>` 与 `meta name="title"` 都是「邓明聪 · 个人博客」，产物里「首页 | 邓明聪」出现 **0** 次；其余 8 个页面的标题仍是「页面标题 | 邓明聪」，且 `<title>` / `og:title` / `twitter:title` 三者逐字一致；各列表页（`/blog`、`/archives`、`/tags`、`/tags/<tag>`、`/about`）的 `meta description` 两两不同，首页摘要与它们也都不同

---

## Phase 8: Polish & Cross-Cutting Concerns

**目的**: 把本轮的约定固化成作者能查的文档，并跑完整体验证。

- [x] T025 [P] 新建 `docs/seo.md`：面向作者的**约定清单**（不是教程）—— 标题与摘要的长度区间、摘要的开头禁忌、结构化数据包含哪些类型与字段、分享图的规格与文案、修改这些内容时该动哪个文件。验证：新建 `docs/seo.md`（165 行）；内容涵盖标题与摘要的长度区间与开头禁忌、页面标题的形状、各页描述清单、结构化数据的四类与各自字段、分享图的规格文案与重出命令、地址的六种形状、抓取入口、站点地图规则，以及「想改什么该动哪个文件」的对照表；`npx prettier --check docs/seo.md` 通过，`npx eslint .` 无告警
- [x] T026 [P] 在 `README.md` 的文档索引里加一行：`- [SEO](docs/seo.md) - 标题摘要约定、结构化数据、分享图与抓取入口。`。验证：`README.md` 的文档索引在「搜索与评论」与「部署」之间插入一行 `- [SEO](docs/seo.md) - 标题摘要约定、结构化数据、分享图与抓取入口。`；`npx prettier --check README.md` 通过；链接指向的 `docs/seo.md` 真实存在
- [x] T027 按 `specs/003-improve-seo/quickstart.md` 的 **12 关**逐条跑一遍并记录结果（第 12 关会临时放一篇探针文章，**跑完必须删除**并确认产物里没有它），再走一遍文末的人工核对清单（分享卡片预览、浅色／深色渲染、导航与页脚与改动前一致、`Person.sameAs` 指向真实 GitHub 主页、面包屑三级逐级点开都能打开）。最后跑 `pnpm check`（0 errors）、`pnpm lint`、`pnpm format:check`、`pnpm build`（exit 0）。验证：12 关逐条跑完，**全部通过** —— 关 1 静态检查 0 errors / eslint 无告警 / prettier 无差异；关 2 文章页分享语义 13 项全对（`og:type=article`、`og:site_name=邓明聪`、`og:locale=zh_CN`、两个 article: 日期、article:author 指向 /about、两条 article:tag、`og:image:alt` 非空、宽高 1200/630、`name="author"`=邓明聪），普通页 `article:` 出现 **0** 次；关 3 首页标题「邓明聪 · 个人博客」，其余 4 页仍是「页面标题 | 邓明聪」；关 4 五个列表页摘要两两不同；关 5 文章页 4 个 ld+json 块（WebSite、Person、BlogPosting、BreadcrumbList），4 个非文章页各 2 块；关 6 四块 JSON 均可独立解析、不含 `<` 与 HTML 实体；关 7 headline 是原标题、description 与 meta 一致、datePublished 与页面 time 标签一致、无 publisher、两个交叉引用都指向本页存在的节点；关 8 文章地址四处（canonical、mainEntityOfPage、站点地图、订阅源）逐字相同，面包屑两级各自与对应页面的 canonical 相同，末级 `item` 为 undefined，8 条地址无尾斜杠变体；关 9 只有 `/blog/stoma` 带 lastmod、无 404 条目、命名空间只剩 sitemap/0.9 一条；关 10 robots.txt 指向真实存在的 sitemap-index.xml、404 有 robots 无 canonical、站点地图无 404、首页有 alternate 与 sitemap 两条声明、404 无 article 型结构化数据；关 11 图 1200×630 / 43181 字节，public 下只有 og-default.jpg，无旧图残留；关 12 探针文章触发告警「标题长度为 39 个字符，超出上限 30 个字符」、**构建退出码 0**、清理后重建正常且产物里没有探针。**修了 quickstart 里三处自身有问题的地方**：① 关 8 的脚本把面包屑前两级与文章地址放在一起比（那是六个不同的地址，必然「不一致」），改成「文章地址四处一致 + 面包屑两级各自与对应页面的 canonical 相同」；尾斜杠检查原用 `grep -c '/</loc>'`，把站点根合法的尾斜杠算成变体，改成查「同一个页面是否出现两种写法」；② 关 11 的画面内容期望还写着初稿的深蓝底与字母 d，更新为现在的 favicon 标识 + 品牌青深色档 + 新副标题；③ 关 12 的探针文件名叫 `_length-probe.md`，带下划线会被内容集合的 `!**/_*` 与 `readPostMeta()` 双重排除 —— 告警永远不出现，这一关会**假绿**，已改名并在关卡里注明。人工核对清单：命令能判定的都已核对 —— 导航栏／页脚／目录／搜索模态框与改动前一致（`Header.astro`、`Footer.astro`、`PageFind.astro`、`ArrowCard.astro`、`Intro.astro` 相对分支起点未改动，`Layout.astro` 只动了 head 相关的 props）；`Person.sameAs` 指向真实 GitHub 主页；面包屑三级的地址在产物里都真实存在。**需要作者本人或线上环境确认的**：微信／微博／LinkedIn 的分享卡片预览（要线上地址）、浅色与深色两种主题的目视渲染
- [x] T029 [US1] 在 `src/components/Head.astro` 的 Primary Meta Tags 里补上 `<meta name="author" content={SITE.TITLE} />`。**发现方式**：T027 跑关 2 时发现 —— 契约 §1.1 要求每个可索引页面输出 `<meta name="author">`，而实现里从来没有这个标签（关卡与契约都写着它，实现漏了）。验证：9 个页面各有一条 `<meta name="author" content="邓明聪">`；关 2 的 `name="author"` 项通过；`pnpm build` exit 0、`astro check` 0 errors / 0 warnings / 0 hints、`pnpm lint` 与 `pnpm format:check` 通过

---

## Phase 9: 站点定位文案（2026-12-05 追加）

**目的**: 作者在澄清阶段决定换掉站点口号 —— 去掉原职业与原方向，重点放在
「产品经理」与「用 AI 实现自己的产品构思」上（spec.md `### Session 2026-12-05`）。
改动**只发生在机器可读层**，页面可见正文与文章正文按 FR-045 保持原样。

- [x] T028 [US2] 按新定位改机器可读层，**共 5 处字符串**（FR-044）：① `src/consts.ts`
  的 `SITE.DESCRIPTION` → 「邓明聪的个人博客 —— 业余产品经理，用 AI 把想法变成自己的产品。」；
  ② `src/consts.ts` 的 `HOME.DESCRIPTION` → 与 ① 逐字相同；③ `src/consts.ts` 的
  `BLOG.DESCRIPTION` → 「一个业余产品经理用 AI 做产品的笔记 —— 构思、验证与落地。」
  （与其它列表页描述两两不同，FR-006）；④ `src/content/info/about.mdx` 的 frontmatter
  `description` → 「邓明聪 —— 业余产品经理，用 AI 把想法变成自己的产品。」；
  ⑤ `scripts/og-image.html` 的副标题 → 「业余产品经理，用 AI 把想法变成自己的产品」
  （FR-017），据此重出 `public/og-default.jpg`（版式不动，只换这一行字）。另外把
  `docs/configuration.md` 里引用 `SITE.DESCRIPTION` 的示例代码同步 —— 它抄的就是那个
  常量，不改就与实际值对不上。**不动**：`src/content/info/intro.mdx` 正文与任何文章正文
  （FR-045 —— 首页可见简介仍写着「职业是软件测试工程师，目前的方向是接口自动化测试」，
  这是作者确认的已知例外）。验证：`pnpm build` exit 0、`astro check` 0 errors、
  `eslint` 与 `format:check` 通过；9 个页面逐页核对 —— 机器可读层（`meta description`、
  `og:description`、`twitter:description`、`og:image:alt`、两个 ld+json 块、RSS 频道描述）
  中「软件测试工程师」与「接口自动化测试」出现 **0** 次，首页 / 关于页 / 博客列表页的描述
  分别含新口号且三者互不相同；可见正文与文章正文**逐字未变**（`职业是软件测试工程师`、
  `方向是接口自动化测试` 两句仍在产物里，文章 stoma 正文未动）；新图 `sips` 实测
  1200×630、43181 字节，`public/` 下仍只有 `og-default.jpg` 一个

---

## Dependencies & Execution Order

### 阶段依赖

- **Setup（Phase 1）**: 无依赖，可立即开始
- **Foundational（Phase 2）**: 依赖 Setup 完成 —— **阻塞全部用户故事**
- **用户故事（Phase 3–7）**: 全部依赖 Foundational 完成
- **Polish（Phase 8）**: 依赖各用户故事完成

### 用户故事之间的依赖

| 用户故事 | 优先级 | 可否独立交付 | 实际依赖 |
|---|---|---|---|
| US1 结构化数据 | P1 | 可（MVP） | 依赖 T001、T006 |
| US2 分享卡片 | P1 | 可 | 依赖 T002、T006 |
| US3 面包屑 | P2 | 可 | 依赖 US1 的 T007（复用同一套 ld+json 输出机制） |
| US4 索引清单 | P2 | 可 | 依赖 T003、T004、T006 |
| US5 标题摘要约束 | P2 | 可 | 依赖 T003、T006 |

**⚠️ 实际的文件冲突**：US1 / US2 / US3 / US4 都要改 `src/components/Head.astro`。
虽然逻辑上互相独立，**同一文件上的并行会冲突** —— 实施时按 US1 → US2 → US3 → US4 顺序推进。
`src/consts.ts`（T002）、`scripts/`（T003、T015、T023）、`src/pages/`（T008、T019、T025）、
`astro.config.ts`（T004、T020、T021、T024）与 `src/components/Head.astro` 分属不同文件，可并行。

### 各阶段内部

- 模型 / 常量 → 页面 → 产物验证
- `Head.astro` 上同一阶段内的任务必须串行（同一文件）
- 每个任务完成后立即跑它的验证命令，再进入下一个

---

## Parallel Opportunities

### Phase 1 / Phase 2

```bash
# 依赖与常量可并行（不同文件）
Task: "在 package.json 的 devDependencies 中加入 schema-dts@2.1.0"
Task: "在 src/consts.ts 与 src/types.ts 中新增本轮共享常量"

# 取数函数与 props 通路也可并行（不同文件）
Task: "新建 scripts/post-meta.ts，导出 readPostMeta()"
Task: "扩展 src/layouts/Layout.astro 与 src/components/Head.astro 的 Props"
```

### Phase 3（US1）

```bash
# 节点实现与页面传参可并行（不同文件）
Task: "在 src/components/Head.astro 输出 WebSite 与 Person 两个恒定节点"
Task: "在 src/pages/blog/[...id].astro 组装 ArticleMeta 并传给 Layout"
```

### Phase 4（US2）

```bash
# 新分享图的 HTML 源与 head 标签改造可并行（不同文件）
Task: "新建 scripts/og-image.html"
Task: "在 src/components/Head.astro 把 og:type 改为分支 / 补齐 OG 标签 / 改 twitter 属性名 / 输出 article:*"
```

### Phase 6 / Phase 7

```bash
# 404 声明与站点地图改造可并行（不同文件）
Task: "实现 404 页的不收录声明（Head.astro + 404.astro）"
Task: "在 astro.config.ts 给 sitemap() 加 serialize"

# 长度检查与首页标题可并行（不同文件）
Task: "新建 scripts/seo-checks.ts"
Task: "在 src/pages/index.astro 传 documentTitle"
```

---

## Implementation Strategy

### MVP First（只做 US1）

1. 完成 Phase 1: Setup
2. 完成 Phase 2: Foundational（**关键，阻塞全部故事**）
3. 完成 Phase 3: US1 —— 结构化数据
4. **停在这里验证**：文章页的结构化数据能被 `JSON.parse` 独立解析，与页面可见内容一致
5. 可部署 —— 这已经是一个可用的 MVP：搜索引擎能读懂文章了

### 增量交付

1. Setup + Foundational → 骨架就位
2. US1 → 验证 → 部署（MVP：结构化数据）
3. US2 → 验证 → 部署（分享卡片 + 新配图）
4. US3 → 验证 → 部署（面包屑）
5. US4 → 验证 → 部署（索引清单与抓取入口）
6. US5 → 验证 → 部署（标题摘要约束）
7. Polish → 文档与整体验证

每个故事独立增加价值，不破坏前面的成果。

### 多人并行策略

1. 团队一起完成 Setup + Foundational
2. 之后按文件分工：
   - 甲：US1 → US3（都在 `src/components/Head.astro`，串行）
   - 乙：US2 的图片部分（T014 → T015）与 US4 的 `astro.config.ts` 部分
   - 丙：US4 的 `src/pages/404.astro` 与 US5 的 `src/pages/index.astro`
3. `src/components/Head.astro` 的改动需合并协调 —— 建议让同一个人连续负责

---

## 需求覆盖对照

| 需求 | 落地任务 |
|---|---|
| FR-001 canonical 与四处地址一致 | T017、T019、T021 |
| FR-002 非空标题与摘要 | T024（现状已满足，核对） |
| FR-003 首页标题 | T024 |
| FR-004 作者信息 | T007（`Person`）、T013（`article:author`）、T029（`meta name="author"`） |
| FR-005 语言声明 | T002、T007、T011（`og:locale`） |
| FR-006 列表页摘要互不相同 | T024 |
| FR-007 订阅源自动发现 | T021 |
| FR-008 `og:type` 分支 | T010 |
| FR-009 站点名与语言 | T011 |
| FR-010 发布时间与修改时间 | T013、T009 |
| FR-011 文章作者 | T013 |
| FR-012 图片绝对地址 | T011 |
| FR-013 图片替代文字 | T002、T011、T012 |
| FR-014 图片像素宽高 | T011、T015 |
| FR-015 全站统一默认配图 | T015 |
| FR-016 ~ FR-020 替换默认分享图 | T014、T015、T028（副标题随新定位换掉） |
| FR-021 文章机器可读信息 | T009（`dateModified` 的来源见 T004、T008） |
| FR-022 站点机器可读信息 | T007 |
| FR-023 作者机器可读信息 | T007 |
| FR-024 面包屑三级 | T016、T017 |
| FR-025 标准 JSON 可独立解析 | T006 |
| FR-026 与页面可见内容一致 | T009、T017 |
| FR-027 草稿不出现在产物 | T008（草稿本就不进 `getStaticPaths`） |
| FR-028 站点地图 `lastmod` | T003（取数与 git 时间）、T004（注入与 CI 完整克隆）、T019（挂到 URL 上） |
| FR-029 站点地图不含草稿/404/非 HTML | T019（框架已排除 404，验证） |
| FR-030 `robots.txt` 指向真实文件 | T021（现状已满足，验证） |
| FR-031 404 声明不收录 | T018 |
| FR-032 订阅源地址一致 | T017 |
| FR-033 ~ FR-036 长度约束与告警 | T022、T023 |
| FR-037 ~ FR-043 非目标 | 无任务（**刻意不做**） |
| FR-044 站点定位文案 | T028 |
| FR-045 不改写可见正文与文章正文 | T028（核对未改动；例外已写进 spec） |

---

## Notes

- **[P]** = 文件不同、无依赖，可并行；同一文件上的任务必须串行
- **[Story]** 标签把每条任务映射回用户故事，便于追踪
- **章程原则 III**：一次只做一个任务，完成并汇报后等作者确认
- **章程原则 VI**：`astro.config.ts`、`src/consts.ts`、`src/types.ts`、`public/og-default.jpg`、`src/pages/` 下的文件、`.github/workflows/deploy.yml` 都属于「触及其他模块」的范围 —— 已在计划阶段逐条说明并取得作者确认，本轮沿用该确认
- **提交约定**：沿用仓库既有的 conventional commits + 中文正文。每个逻辑阶段完成后提交一次（规格、计划、任务已分别提交在 `main` 上，尚未推送）
- **已知偏差**（见 plan.md「已知偏差」）：① ~~`dateModified` 与 `datePublished` 同值~~ —— 已由 research.md D11 解决，两者现在都取「发布日期与最后提交时间中较晚的一个」；② SC-002「搜索结果里显示作者、日期、摘要」本地无法验证，取决于搜索引擎是否采纳结构化数据 —— 交付说明里需记上 Google 富媒体搜索结果测试与 Schema.org 校验器的结论
- **`lastmod` 依赖 git 历史**：CI 必须是完整克隆（`fetch-depth: 0`）。浅克隆里 git 会把文章归到构建提交，那是一个每次部署都变的时间戳。`readPostMeta()` 有兜底检测（落在浅克隆边界上就退回发布日期并告警），但 CI 配置才是根治
- **2026-12-05 澄清**：站点定位由「软件测试工程师 / 接口自动化测试」改为
  「业余产品经理，用 AI 把想法变成自己的产品」（spec.md `### Session 2026-12-05`，
  FR-044 / FR-045）。分享图的副标题随之换掉并重出，作者看过后认可 —— T015 已勾选。
- **不引入**自动化测试套件 —— 验证手段见 quickstart.md
