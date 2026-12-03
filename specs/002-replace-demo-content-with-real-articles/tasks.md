---

description: "Task list for 用真实内容替换演示内容"
---

# Tasks: 用真实内容替换演示内容

**Input**: Design documents from `/specs/002-replace-demo-content-with-real-articles/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md,
contracts/content-contract.md, quickstart.md

**Tests**: 本项目无自动化测试套件。**不生成测试任务**。每个用户故事通过
`quickstart.md` 中对应的验证步骤独立验收。

**Organization**: 任务按**用户故事**切分 —— 每个故事是一个可构建、可验证的
完整增量。共 31 个任务（29 个来自 spec.md 的四个用户故事，2 个是作者中途追加的
文章模板，见 Phase 7）。

**本轮交付形态**：站内 **0 篇文章**（真实文章的撰写是后续独立的一轮，见
plan.md「已知偏差」第 3 条）。「博客列表／归档／标签」三个入口在 0 篇时
正确渲染，是本轮 US2 的核心交付。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可与同阶段的其它 [P] 任务并行（不同文件，无依赖）
- **[Story]**: 该任务服务于哪个用户故事
- 描述中包含确切文件路径

## Path Conventions

单项目结构，所有代码在 `src/`。内容在 `src/content/blog/`（文章）与
`src/content/info/`（简介与关于页）。站点文案在 `src/consts.ts`。

---

## Phase 1: Setup（建立基线）

**Purpose**: 在动任何文件之前，把「改动之前」的状态固定下来。后面每一条
「构建是绿的」都要能归因到具体改动，而不是本来就有的问题。

- [X] T001 [P] 跑 `pnpm build`，记录改动前的产物基线到本次会话汇报 —— 页面清单（14 个 HTML）、`dist/rss.xml` 的条目数、Pagefind 的索引页数。这份「之前」用来和 US3/US4 的「之后」对照
- [X] T002 [P] 跑 `pnpm lint` 与 `pnpm format:check`，确认基线无告警，并记录到本次会话汇报

---

## Phase 2: Foundational（阻塞后续所有故事）

**Purpose**: 确认「0 篇」是合法的构建状态，并把代码库既有的空集合处理惯例
固定下来。US2 的两处判断依赖这两件事。

**⚠️ CRITICAL**: 本阶段完成前不要开始任何用户故事的实现。

- [X] T003 [P] 验证「0 篇文章」是合法的构建状态：把 `src/content/blog/` 下的 6 个文件临时移到仓库外的目录，跑 `pnpm build`，确认构建成功、产物是 6 个 HTML 页面、`dist/rss.xml` 是合法的空订阅源（`<channel>` 存在、`<item>` 为 0 个），然后**原样恢复**。把这一步的操作步骤记入本次会话汇报 —— US2 与 US3 的验收会复用它
- [X] T004 [P] 通读并摘录代码库既有的「没有内容就不渲染」写法，记入本次会话汇报：`src/pages/blog/[...id].astro` 的 `headings.length > 0`、`src/components/ArrowCard.astro` 的 `tags.length > 0`、`src/components/Footer.astro` 的 `socials.length > 0`、`src/components/TableOfContentsMobile.astro` 的 `headings.length > 0`。US2 的两处判断沿用同一写法，不引入新模式（research.md 决策 3）

**Checkpoint**: 基线已固定，「0 篇」已验证可行，空集合写法已对齐

---

## Phase 3: User Story 1 — 读者在首页看到真实作者而不是模板说明 (Priority: P1) 🎯 MVP

**Goal**: 首页简介与「关于」页换成作者的真实介绍；关于页的页面描述与它的
正文同源；简介文件缺失时首页不再让整站构建失败。

**对应规格**: FR-004 / FR-005 / FR-011 / FR-012 · US1 三个验收场景

**Independent Test**: 打开首页与「关于」页 —— 读到的每一句都来自作者的真实
信息，没有「这里有什么」式的条目清单，没有关于「站点还没填完」的交代；
`dist/about.html` 的 `<meta name="description">` 与 `src/content/info/about.mdx`
的 frontmatter 文字完全一致；把 `src/content/info/intro.mdx` 移走再构建，
首页仍构建成功、页面上没有任何报错文字。

- [X] T005 [US1] 改写 `src/content/info/intro.mdx`：删掉演示正文（「这里是我的技术笔记本……文章和界面都是中文的」）；保留 frontmatter 的 `title: "简介"` 与 `description: "首页显示的简短介绍。"`；正文留空，放一段 `{/* ... */}` 写作提示 —— 提示作者写「我是谁／关注什么方向／这个站是干什么的」，并注明页面上的文案不得出现「示例」「测试」「占位」「待补充」。`{/* ... */}` 在 MDX 里不进入渲染产物（research.md 决策 2 已实测）
- [X] T006 [US1] 改写 `src/content/info/about.mdx`：删掉「## 这里有什么」整节及其下的条目清单（FR-005 明确禁止目录式结构）；按三段重建正文 —— 「## 背景」「## 关注方向」「## 联系方式」；「联系方式」一节填入站上已有的真实信息 —— `[GitHub](https://github.com/dengmingcong)` 与 `[邮件](mailto:mc.deng@outlook.com)`；「背景」与「关注方向」各留一段 `{/* ... */}` 写作提示，正文待作者填写。保留 frontmatter 的 `title` 与 `description` 字段
- [X] T007 [US1] 改 `src/pages/about.astro` 第 18 行：`<Layout title="关于" description="关于 邓明聪 与这个博客。" active="about">` 里的硬编码 description 改为 `description={about.data.description}`（`about` 变量已在该文件第 9 行取得：`pages.find(page => page.id === "about")`）；`title="关于"` 保持不动。理由：让关于页的元描述与作者写的内容同源（FR-012）
- [X] T008 [US1] 改 `src/components/Intro.astro` 第 15–17 行：把 `if (!intro) { throw new Error("src/content/info/intro.mdx is missing"); }` 改为缺失时不抛错、不渲染简介块（`<article class="space-y-4">` 不输出）；文件存在但正文为空时照常渲染空 article。对应规格 Edge Cases「简介缺失：首页应给出可读的提示，而不是整页构建失败」—— 本项目的「提示」就是「那一块不渲染」，不新增任何文案
- [X] T009 [US1] 验证 US1：改 `src/content/info/about.mdx` 的 frontmatter `description` 为一句临时文案后 `pnpm build`，确认 `dist/about.html` 的 `<meta name="description">` 同步变化（证明 T007 生效）；再把 `src/content/info/intro.mdx` 临时移走重建，确认构建成功、`dist/index.html` 里没有任何报错文字；两次验证后恢复原状

**Checkpoint**: 首页与关于页的结构就绪，作者可以直接往里写；构建在任何状态下都是绿的

---

## Phase 4: User Story 2 — 读者浏览到的入口是干净的 (Priority: P1) 🎯 MVP

**Goal**: 首页「最近文章」区、博客列表、归档、标签四个入口在文章为空时
**只保留结构，不出现任何描述状态的文字**；标签云与标签页的标签集合只来自
发布文章（修掉 `TagCloud` 的草稿标签泄漏）。

**对应规格**: FR-008 / FR-009 / FR-010 / FR-011 · US2 场景 1–3
（US2 场景 4「打开一篇真实文章」本轮不可测 —— 站内无文章，留给下一轮）

**Independent Test**: `src/content/blog/` 为空时构建 —— 首页不含「最近文章」
标题、标签页不含「共 0 个标签」、归档页不含年份分组与「篇文章」；放一篇带
唯一标签的 `draft: true` 文章构建 —— 标签云里不出现该草稿的标签，且
`/tags/<该标签>` 没有对应路由。

- [X] T010 [P] [US2] 改 `src/pages/index.astro`：把「最近文章」整个 section（第 23–39 行的 `<section class="space-y-4">`，含其内的 `<h2 id="recent-posts">` 与 `<ul>`）改为仅在 `posts.length > 0` 时渲染。写法沿用 `src/pages/blog/[...id].astro` 的 `length > 0` 判断，不引入新模式。0 篇时首页只剩导航、简介与页脚
- [X] T011 [P] [US2] 改 `src/pages/tags/index.astro` 第 30–32 行：把「共 {tags.length} 个标签」那一行改为仅在 `tags.length > 0` 时渲染。0 个标签时标签页只剩导航、返回链接与页脚
- [X] T012 [US2] 改 `src/components/TagCloud.astro` 第 5 行：`const allPosts = await getCollection("blog");` 补上草稿过滤 `.filter(post => !post.data.draft)`，与 `src/pages/tags/index.astro` 第 8 行、`src/pages/tags/[...id].astro` 第 9 行对齐。**这是缺陷修复**：改之前，草稿独有的标签会出现在标签云里，而 `/tags/<该标签>` 路由并不生成 —— 生产构建下那个链接是 404，且标签页的「共 N 个标签」与实际显示的胶囊数对不上（research.md 决策 6）
- [X] T013 [US2] 验证 US2：若 `src/content/blog/` 仍有文件，先按 T003 的做法临时移出（若 US3 已完成则直接构建），`pnpm build` 后确认 `dist/index.html` 不含「最近文章」、`dist/tags.html` 不含「共 0 个标签」、`dist/archives.html` 不含「篇文章」；再放一篇带唯一标签 `临时标签` 的 `draft: true` 文章构建，确认 `dist/tags.html` 不含「临时标签」；两次验证后恢复原状

**Checkpoint**: 四个入口在 0 篇时表现正确；标签集合只来自发布文章

---

## Phase 5: User Story 3 — 作者把旧示例文章从站点彻底移除 (Priority: P2)

**Goal**: 6 篇演示文章的文件与引用全部消失；产物里没有演示文章页、订阅源
条目与搜索索引条目；旧 URL 落到站点的 404 页。

**对应规格**: FR-001 / FR-013 / FR-014 / FR-016 / SC-001 / SC-008

**Independent Test**: `src/content/blog/` 为空；`dist/` 下没有 `blog/` 目录、
`dist/rss.xml` 没有条目、Pagefind 索引里没有演示文章标题；`pnpm preview` 后
6 个旧 URL 全部返回 404，且响应体是站点的 404 页（含「页面不存在」）而不是
服务器默认错误页；仓库内（`CHANGELOG.md` 除外）搜不到任何演示 slug 的引用。

- [X] T014 [US3] 更新 `docs/content.md` 三处：① 「正文组件」一节（第 105–133 行）补上一个可运行的提示框示例（覆盖 `> [!NOTE]`、`> [!TIP]`、`> [!IMPORTANT]`、`> [!WARNING]`、`> [!CAUTION]` 五种标记的写法）与一个宽表格示例，并把该节开头「完整示例见 [正文组件示例：提示框与表格](https://dengmingcong.github.io/blog/body-components-example)」的链接改为指向本文节 —— 那篇文章将被删除，链接会 404（research.md 决策 5）；② 第 5 行的文件名示例由 `src/content/blog/hello-world.md` → `/blog/hello-world/` 改为 `src/content/blog/<slug>.md` → `/blog/<slug>`；③ 第 88 行「仓库里的 `draft-example` 就是用来验证这条过滤逻辑的」改为说明当前行为 —— 草稿在 `pnpm dev` 与 `pnpm build` 下都不显示（过滤逻辑写在各个列表页里，两条链路走同一套代码），并说明仓库里目前没有草稿文件
- [X] T015 [US3] 删除 6 个演示文章文件（`git rm`）：`src/content/blog/hello-world.md`、`src/content/blog/markdown-vs-mdx.md`、`src/content/blog/cjk-typography-test.md`、`src/content/blog/article-structure-guide.md`、`src/content/blog/body-components-example.md`、`src/content/blog/draft-example.md`。内容保留在 git 历史里，需要时用 `git show HEAD:src/content/blog/<slug>.md` 取回（FR-001 / SC-001）
- [X] T016 [P] [US3] 更新 `docs/fonts.md`：在字体体积表（第 45–55 行）下方加一行说明 —— 表中 4 个文章页面的测量对象是已删除的演示文章，数字仅作字体预算的历史参考，真实文章落地后需重测。表里的 URL 是纯文本不是链接，不需要改
- [X] T017 [P] [US3] 把源码注释里的演示 slug 换成通用写法（只改注释文字，不改行为）：`src/components/Head.astro` 第 87 行的 `/blog/hello-world.html`、`src/components/PageFind.astro` 第 119 行的 `/blog/hello-world`、`astro.config.ts` 第 34、41、45 行的三处 `/blog/hello-world` —— 全部改为 `/blog/<slug>`
- [X] T018 [US3] 验证 US3：`pnpm build` 后确认 `src/content/blog/` 为空、`dist/` 下无 `blog/` 目录、`dist/rss.xml` 无 `<item>`、Pagefind 索引里没有演示文章标题；`pnpm preview --port 4321` 后用 curl 确认 `/blog/hello-world`、`/blog/markdown-vs-mdx`、`/blog/cjk-typography-test`、`/blog/article-structure-guide`、`/blog/body-components-example`、`/blog/draft-example` 全部返回 404，且响应体含「页面不存在」（FR-014，无重定向）

**Checkpoint**: 站内 0 篇演示文章，产物与旧链接都已核对

---

## Phase 6: User Story 4 — 站点元数据与真实内容对齐 (Priority: P2)

**Goal**: 站点标题与描述、订阅源频道、各固定页面的标题与描述全部换成针对
真实作者的文案；404 页有自己的描述。

**对应规格**: FR-006 / FR-007 / FR-012 / SC-003 / SC-004

**Independent Test**: `dist/` 里 6 个页面的 `<title>` 与
`<meta name="description">` 全部是针对真实作者撰写的文案，没有「技术笔记」
这类泛化模板描述；`dist/rss.xml` 的频道标题与描述与站点身份一致；404 页的
描述是 404 自己的文案，不是站点描述。

- [X] T019 [US4] 改 `src/consts.ts` 第 5 行的 `SITE.DESCRIPTION`：由「关于 Python、自动化测试与工程实践的技术笔记。」改为「邓明聪的个人博客 —— 软件测试工程师，做接口自动化测试；工作之外用 AI 做自己的产品。」（**作者确认的措辞**，取自作者自己关于页 frontmatter 里那句话，只在前面补「的个人博客」）。FR-006 点名「技术笔记」是要替换掉的泛化描述；措辞只用已确认的真实信息，不引入任何新的经历或项目（research.md 决策 8.4）。两点实施期修订：① 旧措辞里的 **Python 不再出现** —— 它来自被替换掉的占位简介，作者定稿的简介与关于页都没提它；② 盘点引用点发现 `SITE.DESCRIPTION` **不是全站默认描述**（`Layout.astro` 的 `description` 是必填 prop，5 个固定页面都用自己的文案），T023 之后它只剩 RSS 频道描述一处 —— 所以这句要读起来像一句订阅源副标题（research.md 决策 8.5）
- [X] T020 [US4] 改 `src/consts.ts` 第 14 行的 `HOME.DESCRIPTION`：由与 `SITE.DESCRIPTION` 相同的旧措辞改为与 T019 确认后的 `SITE.DESCRIPTION` **完全相同**（「邓明聪的个人博客 —— 软件测试工程师，做接口自动化测试；工作之外用 AI 做自己的产品。」）—— 作者选择两句保持一致。影响范围：首页的 3 个 meta 标签（`description` / `og:description` / `twitter:description`），即搜索结果摘要与分享卡片预览
- [X] T021 [US4] 改 `src/consts.ts` 第 20 行的 `BLOG.DESCRIPTION`：由「收集我感兴趣的主题下的文章。」改为「接口自动化测试的实践与思考，以及用 AI 做自己的产品。」影响范围：博客列表页的 3 个 meta 标签 —— 该页可见内容只有导航栏的「博客」与一个文章列表，描述要自己说清「这里放什么」
- [X] T022 [US4] 在 `src/consts.ts` 新增 `export const NOT_FOUND: Metadata = { TITLE: "404", DESCRIPTION: "你访问的页面不存在，或者已经被移除。" };`。`Metadata` 类型在该文件第 1 行已导入。依据章程「新增界面文案写入 `src/consts.ts`」；404 页此前借用 `SITE.DESCRIPTION`，与页面实际内容不符（FR-012）
- [X] T023 [US4] 改 `src/pages/404.astro` 第 8 行：`<Layout title="404" description={SITE.DESCRIPTION}>` 改为 `<Layout title={NOT_FOUND.TITLE} description={NOT_FOUND.DESCRIPTION}>`，并把第 5 行的 import 从 `{ SITE }` 改为 `{ NOT_FOUND }`。改完后 `SITE.DESCRIPTION` 在源码里只剩 RSS 频道描述一处引用（research.md 决策 8.5）
- [X] T024 [P] [US4] 更新 `docs/configuration.md` 第 8 行：`src/consts.ts` 代码块里的 `DESCRIPTION: "关于 Python、自动化测试与工程实践的技术笔记。"` 同步成 T019 之后的值；`NUM_PROJECTS_ON_HOMEPAGE` 那一行及其「残留：projects 集合已移除，此项无人读取」的注记**保持不动**（删它是显式非目标第 3 条）。顺带把「界面语言」一节里枚举常量的那句由 `SITE` / `HOME` / `BLOG` 补成 `SITE` / `HOME` / `BLOG` / `NOT_FOUND` —— T022 新增了 `NOT_FOUND`，404 页的标题与描述住在那里，那句话漏了它就不准了
- [X] T025 [US4] 验证 US4：`pnpm build` 后逐个检查 `dist/index.html`、`dist/blog.html`、`dist/archives.html`、`dist/tags.html`、`dist/about.html`、`dist/404.html` 的 `<title>` 与 `<meta name="description">`；确认 `dist/rss.xml` 的 `<channel><description>` 与 `SITE.DESCRIPTION` 一致；确认 `dist/404.html` 的 description 是 404 自己的文案而不是站点描述。实测结果：6 个页面的 `description` / `og:description` / `twitter:description` 三处一致且与 `src/consts.ts` 的常量逐字相符；`dist/rss.xml` 频道标题「邓明聪」、频道描述与 `SITE.DESCRIPTION` 一致、0 条条目；404 的描述是「你访问的页面不存在，或者已经被移除。」，与站点描述不同；「技术笔记」「收集我感兴趣」「关于 Python」「占位」「待补充」等措辞在 6 个页面与订阅源里 0 处残留

**Checkpoint**: 站点对外文案与真实作者对齐

---

## Phase 7: 文章模板（作者中途追加）

**Purpose**: 给作者一个可以直接复制的新文章骨架 —— frontmatter 的每个字段、
正文结构、提示框与表格的写法都在里面。模板本身不出现在站点上。

**追加说明**: 这一阶段是作者在 US4 之前追加的需求，不属于 spec.md 里的四个
用户故事，因此用 `[TPL]` 标记而不挂 `[Story]`。它只动内容集合的加载规则、
`src/content/blog/` 下的一个文件与文档，不影响任何已有页面的渲染。

- [X] T030 [TPL] 加文章模板：新建 `src/content/blog/_template.md` —— 只有四个 frontmatter 字段（`title` / `description` / `date` / `tags`）和一段空正文，复制后**不需要删任何东西**，填上字段直接写（作者的明确要求：初版模板带了正文示例与自查清单，作者简化成纯骨架）。模板里**没有 `draft` 字段** —— 不写等于 `draft: false`，复制出来的文章直接是发布状态、`pnpm dev` 里立刻能看到；要藏起来自己补一行 `draft: true`。`date` 给的是具体日期而不是空值 —— `z.coerce.date()` 把空值当成时间原点，留空会静默变成 1970年1月1日。改 `src/content.config.ts` 的 `blog` 集合，把 glob 模式从 `"**/*.{md,mdx}"` 改成 `["**/*.{md,mdx}", "!**/_*"]` —— 否定规则让 `_` 开头的文件不进集合，模板借此隐身，同目录的私有笔记同理；删掉 `src/content/blog/.gitkeep`（目录里现在有真实文件，不再需要占位）；同步 `docs/content.md`（新增「文章模板」与「下划线开头的文件不进集合」两小节，「草稿」一节补一句「模板里没有 draft 字段」）与 `AGENTS.md`（项目结构与模板说明）
- [X] T031 [TPL] 验证模板：`pnpm build` 后确认产物仍是 6 个页面、`dist/blog/` 不存在、订阅源 0 条、搜索索引里没有模板文字、页面可见文本里没有「模板」；对照实验 —— 临时放一篇正常文章 `zz-probe.md` 与一篇下划线文章 `_zz-probe.md`，确认正常文章照常生成页面并进订阅源与标签页，下划线文章三处都没有；验证完删掉两个探针并重建

**Checkpoint**: 作者复制一个文件就能开始写新文章，模板不会出现在站点上

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 影响多个故事的整体门禁与收尾。

- [X] T026 [P] 跑 `pnpm lint` 与 `pnpm format:check`，确认无告警（章程「开发工作流」第 6 步的门禁）—— 实测：eslint 无告警，Prettier 报告「All matched files use Prettier code style!」
- [X] T027 [P] 跑 `pnpm build` 并做一次全量产物核对：产物是 6 个 HTML 页面 + `rss.xml` + `robots.txt` + `sitemap-*.xml`，Pagefind 索引 6 页；按 `quickstart.md` 第四关跑两档措辞扫描 —— 精确档（`示例文章|正文组件示例|排版测试|测试文章|这篇是草稿|这里有什么|待补充|占位`）必须 0 命中，宽泛档用 `grep -rnoE ".{0,14}(示例|测试|占位|待补充|演示).{0,14}" dist/` 带上下文扫，每条命中都需人工判读是技术领域词还是违规。实测：6 个 HTML 页面（404 / about / archives / blog / index / tags）+ `rss.xml` + `robots.txt` + `sitemap-index.xml` + `sitemap-0.xml`，Pagefind 索引 6 页；精确档 0 命中；宽泛档 5 条命中全部是「软件测试工程师」「接口自动化测试」「自动化测试」——作者的技术领域词，0 条违规。源码侧的演示文章扫描只剩 `docs/fonts.md` 的字体体积表，那是有意保留的（那张表测量的就是这些页面，表下已注明）
- [X] T028 按 `quickstart.md` 第九关做浅色与深色模式的目视检查：首页、博客列表、归档、标签、关于、404 六个页面 × 两种模式，确认 0 篇时没有异常留白或塌陷（章程「开发工作流」第 6 步：涉及用户可见改动的页面须在两种模式下均渲染正确）。实测：`pnpm preview` + headless Chrome 截 12 张全页图逐一目视，并同时用脚本核对每页的空 section 数与空 li 数（均为 0）。首页两种模式都只渲染简介、无「最近文章」区；博客列表页只剩一个 sr-only 的「博客」标题，无多余的竖线或占位框；归档页与标签页只剩「返回博客」链接、无空胶囊；关于页的简介与「联系方式」两块的间距正常；404 页的「404：页面不存在」与「回到首页」正常显示
- [X] T029 按逻辑分组提交本次改动（删除演示文章 / 文案改写 / 代码修复 / 文档同步），提交信息用中文 Conventional Commits，格式对齐既有提交。是否推送并合并到 `main`（会触发 GitHub Actions 部署）由作者单独决定 —— 本轮站点是 0 篇文章的状态。实测：本分支的提交已按逻辑单元逐个落下（每个任务一次提交，类型前缀 `feat` / `refactor` / `docs` / `fix` / `chore`），分支已推送到 `origin/002-replace-demo-content-with-real-articles`；**合并到 `main` 等作者决定** —— 部署工作流只在 `main` 上触发

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖，可立即开始
- **Foundational (Phase 2)**: 依赖 Setup —— **阻塞所有用户故事**
- **User Stories (Phase 3–6)**: 都依赖 Foundational 完成。四个故事触及的文件**互不重叠**，可以并行：
  - US1 → `src/content/info/intro.mdx`、`src/content/info/about.mdx`、`src/pages/about.astro`、`src/components/Intro.astro`
  - US2 → `src/pages/index.astro`、`src/pages/tags/index.astro`、`src/components/TagCloud.astro`
  - US3 → `src/content/blog/*`、`docs/content.md`、`docs/fonts.md`、`src/components/Head.astro`、`src/components/PageFind.astro`、`astro.config.ts`
  - US4 → `src/consts.ts`、`src/pages/404.astro`、`docs/configuration.md`
- **Polish (Phase 8)**: 依赖四个故事全部完成

### User Story Dependencies

- **User Story 1 (P1)**: Foundational 之后即可开始，不依赖其它故事
- **User Story 2 (P1)**: Foundational 之后即可开始，不依赖其它故事。其验收（T013）自带「临时移空」步骤，不依赖 US3
- **User Story 3 (P2)**: 实现上不依赖其它故事，但其**验收**（T018）要跑 `pnpm preview`，因此应在 US1/US2/US4 落地后跑
- **User Story 4 (P2)**: Foundational 之后即可开始，不依赖其它故事。T019–T022 都改 `src/consts.ts`，彼此串行

### Within Each Story

- 实现任务 → 该故事的验收任务
- US3 内：T014（把组件示例迁进文档）必须在 T015（删除源文件）之前 —— 迁移时源文件还在手边
- US4 内：T019 → T020 → T021 → T022 依次改同一个文件，串行

### Parallel Opportunities

- Setup 阶段的 T001、T002 可并行
- Foundational 阶段的 T003、T004 可并行
- US1 阶段：T005、T006 可并行（同属内容文件但文件不同）；T007、T008 可并行
- US2 阶段：T010、T011 可并行（T012 与它们同属一个故事但有语义耦合，单列）
- US3 阶段：T016、T017 可并行；T014 与 T015 串行
- US4 阶段：T024 可与 T019–T023 并行（`docs/configuration.md` 与 `src/consts.ts` 不同文件）
- Polish 阶段：T026、T027 可并行

---

## Parallel Example: User Story 2

```bash
# 两处「没有内容就不渲染」的判断落在不同文件，可并行
Task: "改 src/pages/index.astro：最近文章 section 仅在 posts.length > 0 时渲染"
Task: "改 src/pages/tags/index.astro：计数行仅在 tags.length > 0 时渲染"

# 随后单独做缺陷修复
Task: "改 src/components/TagCloud.astro：补草稿过滤"
```

## Parallel Example: User Story 3

```bash
# 文档与注释分属不同文件，可并行
Task: "更新 docs/fonts.md：字体体积表加一行说明"
Task: "把源码注释里的演示 slug 换成通用写法（Head.astro / PageFind.astro / astro.config.ts）"

# 迁移与删除必须串行 —— 迁移要在源文件还在的时候做
Task: "更新 docs/content.md 三处"
Task: "删除 6 个演示文章文件"
```

---

## Implementation Strategy

### MVP First（User Story 1 + User Story 2 + User Story 3）

1. 完成 Phase 1：Setup —— 固定基线
2. 完成 Phase 2：Foundational —— 验证 0 篇可行、对齐空集合写法
3. 完成 Phase 3：User Story 1 —— 首页与关于页换成作者的真实介绍
4. 完成 Phase 4：User Story 2 —— 四个入口在 0 篇时正确渲染，标签集合只来自发布文章
5. 完成 Phase 5：User Story 3 —— 演示文章彻底移除
6. **停下来验收**：按 `quickstart.md` 第一到第六关逐关核对 —— 读者打开站点
   看到的全部内容都是真的，且没有任何演示文章
7. 随后完成 US4（对外文案收口）与 Polish

**为什么 MVP 是这三个故事**：US1 决定读者打开首页看到的是不是一个真人，
US2 决定列表与标签这些入口在空状态下会不会露馅，US3 决定演示内容是不是
真的没了。三件都做完，读者侧的观感才成立。US4 只影响搜索结果与订阅源里
的元数据，是紧随其后的收口。

### Incremental Delivery

1. Setup + Foundational → 基线与可行性确认
2. US1 → 独立验收 → 首页与关于页已就绪（作者可开始填正文）
3. US2 → 独立验收 → 空集合下的渲染已正确
4. US3 → 独立验收 → 站内 0 篇演示文章
5. US4 → 独立验收 → 对外文案已对齐
6. Polish → 全量门禁 → 可部署

### Parallel Team Strategy

四个故事触及的文件互不重叠，可以同时开工：

1. Phase 1 + Phase 2 先一起做完
2. 之后：
   - 执行者 A：US1（`src/content/info/`、`about.astro`、`Intro.astro`）
   - 执行者 B：US2（`index.astro`、`tags/index.astro`、`TagCloud.astro`）
   - 执行者 C：US3（`src/content/blog/`、`docs/`、三处注释）
   - 执行者 D：US4（`consts.ts`、`404.astro`、`docs/configuration.md`）
3. 四个故事各自跑自己的验收任务；T018 之后统一跑 Polish 的全量核对

---

## Notes

- [P] = 可并行（不同文件，无依赖）
- [Story] 标签对应 spec.md 的用户故事，便于追溯
- 本仓库按章程原则 III 逐任务确认：每完成一个任务汇报「做了什么、验证了
  什么」，取得确认后再做下一个
- 每完成一个任务后，按 `quickstart.md` 对应关卡验证，不要攒到最后
- T015 是本轮唯一不可逆的一步（删除 6 个文件）—— 内容在 git 历史里，但删除
  本身不可撤回，执行前需确认
- 避免：模糊的任务描述、同一文件的任务互相冲突、跨故事的依赖破坏独立性
