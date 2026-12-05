# Implementation Plan: 提升站点 SEO 友好度

**Branch**: `feature/003-improve-seo` | **Date**: 2026-12-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-improve-seo/spec.md`

## Summary

让站点从「爬得到」变成「读得懂」：补齐机器可读信息（`BlogPosting` / `WebSite` /
`Person` / `BreadcrumbList`）、修正分享卡片的语义（文章页标为「文章」、补站点名、
语言、发布时间、配图替代文字与像素尺寸）、补齐抓取入口（站点地图只给文章挂
`lastmod`、RSS 自动发现、404 不收录），并给标题与摘要加上长度约束（构建期告警，
不阻断发布）。同时把默认分享图换成体现当前站点身份的新图。

**技术路线**：以 `src/components/Head.astro` 为唯一出口 —— 它已经在产出 canonical、
og、twitter 标签，本轮在同一处补上其余标签与**每个顶层类型一份**的结构化数据 ——
`WebSite`、`Person` 两份常驻，文章页再加 `BlogPosting` 与 `BreadcrumbList`，各自
一个 `<script type="application/ld+json">`，**不是一个 `@graph`**（理由同 D1）；
`Layout.astro` 只做透传。站点地图的 `lastmod` 需要文章日期，而内容集合在集成钩子里取不到
（实测三种方式全部不通，见 research.md D3），因此在 `astro.config.ts` 里用
`import.meta.glob` 直接读 frontmatter —— 这个读法已被实测验证可用，且**同一份解析
结果**同时供站点地图与长度检查使用，全文只读一次。

**新分享图**：用无头 Chrome 把 HTML 渲染成 1200×630，再用 macOS 自带的 `sips` 转成
JPEG。字体取站点自己的 `@fontsource` woff2，不依赖网络，中文字形保证一字不差
（research.md D5）。产出物 40–95 KB，取代现在那张 1.4 MB 的 5472×3072。

**依赖变化**：只多一个 `schema-dts`（纯类型包，运行时零代码），用来给四个
schema.org 对象做类型保障。**不引入任何运行时依赖。**

## Technical Context

**Language/Version**: TypeScript 6.0.3 / Astro 7.4.12（沿用当前项目版本）· Node >= 22.23.4（CI 用 24）· pnpm 10.11.0

**Primary Dependencies**: astro 7.4.12 · @astrojs/mdx 8.1.6 · @astrojs/rss 4.0.19 ·
@astrojs/sitemap 3.7.5 · @tailwindcss/vite 4.3.5 + tailwindcss 4.3.5 ·
@tailwindcss/typography 0.5.20 · pagefind 1.6.0 + @pagefind/default-ui 1.6.0 ·
@fontsource-variable/inter · @fontsource/noto-sans-sc · @fontsource-variable/fira-code ·
rehype-callouts 2.2.0 · @astrojs/markdown-remark 7.3.10 · @shikijs/transformers 4.6.0
· **schema-dts 2.1.0（新增，devDependency，运行时零代码；传递依赖仅
`schema-dts-lib`，自身零依赖）**

**Storage**: 无数据库。内容为静态文件（`.md` / `.mdx`），构建产物为静态 HTML/CSS/JS/XML

**Testing**: `astro check`（类型）+ `eslint .`（lint）+ `prettier --check .`（格式）+
`pagefind` 索引检查 + **产物文本扫描**（`dist/**/*.html` 里逐条核对 meta 标签与
JSON-LD）+ 人工目视（浅色／深色）+ 结构化数据校验器人工核对。无自动化测试套件 ——
本站为静态博客，现有项目亦无测试套件，本轮不引入（原则 I）

**Target Platform**: 静态站点，GitHub Pages（`user.github.io` 仓库，无 base 路径）

**Project Type**: 静态博客站点（Web）

**Performance Goals**: 首屏指标不变（本轮不碰字体与 JS）。新增的 `og-default.jpg`
**不被页面加载** —— 它只被社交平台的爬虫拉取，页面里只有 `<meta property="og:image">`
指向它。体积从 1.4 MB 降到 40–95 KB，落在预算内（FR-018）

**Constraints**: 零客户端框架；纯静态输出，不引入服务端运行时（FR-037）；界面与文章
保持中文，专有名词保留英文；不新增内容集合（FR-040）；不改路由形状（FR-038）；
**canonical、站点地图、订阅源、结构化数据四处的文章地址必须完全一致**（FR-001 /
FR-032）；不引入运行时依赖

**Scale/Scope**: 1 篇发布文章 + 0 篇草稿 · 8 个可索引页面（首页、博客列表、归档、
标签列表、2 个标签页、关于、文章页）· 1 个作者 · 4 种结构化类型 · 1 张分享图

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 门槛 | 判定 |
|---|---|---|
| I. 最小可用优先交付（不可协商） | 计划以「能上线的 MVP」为目标；可选校验/边界处理/打磨须推迟 | **通过** — 本轮只交付四组既定需求 + 一张换掉的图。不引入测试套件、不引入多语言、不做 hreflang、不做动态 OG 图、不做图片懒加载优化。代码改动集中在 `Head.astro` 与 `Layout.astro`，都是「补标签」而非「加系统」 |
| II. 不确定先确认（不可协商） | 歧义处必须先确认，不得猜测 | **通过** — 规格阶段 5 题 + 计划阶段 2 题，共 7 题交互确认。计划阶段两题分别是「`dateModified` 的数据源」与「结构化数据的依赖选型」，都给选项、一次一问 |
| III. 逐任务确认（不可协商） | 一次只做一个任务，完成并汇报后再继续 | **通过（执行期约束）** — tasks.md 须按可独立验证的任务切分，实施时逐个确认。新分享图的图稿须交作者过目后才算完成 |
| IV. 决策以选项形式提出 | 决策以交互式选项呈现，一次一问 | **通过** — 7 次确认全部用交互式选项控件，单题单问，未合并 |
| V. 显式非目标（YAGNI） | 计划须显式列出推迟项 | **通过** — 见下方「显式非目标」小节 |
| VI. 越界改动需先确认（不可协商） | 触及公共配置、内容集合、路由约定时先确认 | **通过（经确认）** — 本轮触及 `astro.config.ts`（公共构建配置）、`src/consts.ts`（公共文案来源）、`public/og-default.jpg`（公共静态资源）。改法逐条列在下方「触及其他模块」，并在计划阶段向作者说明 |
| VII. 缺陷修复五步流程（不可协商） | 用户报告缺陷时走五步流程 | **不适用** — 本轮不是缺陷修复。自主发现的三个问题（旧分享图仍写着已废弃的「技术笔记」、站点地图挂着四个空命名空间、404 页输出指向不存在地址的 canonical）已在 research.md 记录现象、原因与证据，随本轮一并修掉 |
| VIII. 先查现成方案（不可协商） | 动手前检索现成方案并汇报 | **通过** — 检索范围与结论见下方「现成方案检索」小节，全部标注了「实测」 |

**复杂度论证**：本轮没有超出「补齐 SEO 元信息」的部分。唯一的工程难点是站点地图的
`lastmod` 需要文章日期、而集成钩子里取不到内容集合 —— 这不是过度设计，是框架的既成
限制（官方文档原话：「this integration can't analyze a given page's source code」），
research.md D3 记录了三种走不通的尝试与实测通过的第四条。第二个需要论证的是
**结构化数据用每个顶层类型一个独立脚本，而非一个 `@graph` 单脚本**，理由同 D1 ——
Google 自己的文档示例是分开的脚本，富媒体搜索结果测试也按类型分别报错，作者拿它
验收时拿到的报告更清楚。

### 显式非目标（本次不做）

| # | 推迟项 | 为什么现在不做 |
|---|---|---|
| 1 | 页面加载性能预算（首屏资源体积、弱网首屏耗时） | 作者已确认不纳入（规格 FR-042）。中文字体 951 KB 是真实的问题，但它属于「换个字体/拆包」的独立课题，与本轮的四组需求无依赖 |
| 2 | 改动 favicon（`favicon.ico` / `favicon.svg`） | 作者已确认不动（规格 FR-043）。浏览器标签页的外观属于已定好的设计决定；本轮只把分享图的**强调色**对齐到 favicon 的色系 |
| 3 | 文章级封面图（每篇文章一张配图） | 作者已确认统一用默认图（规格 FR-041）。站内只有 1 篇文章，逐篇配图的工作量与收益完全不成比例 |
| 4 | `hreflang` 与多语言 | 站点单语言，加 `hreflang` 只会多出一份无信息量的自引用声明 |
| 5 | `og:locale:alternate` | 没有第二种语言，无内容可填 |
| 6 | 动态 OG 图（按文章标题实时生成） | 需要服务端运行时，与静态站点的形态冲突；且统一默认图已满足规格 |
| 7 | 内容集合加 `updated` 字段 | 作者已确认不加（research.md D10）。将来要加是纯增量改动 |
| 8 | 引入自动化测试套件 | 本站无测试套件；静态博客的 meta 正确性靠产物扫描 + 人工核对更直接 |
| 9 | 给 `robots.txt` 加 `Disallow` 规则 | 站点没有需要屏蔽的路径。加了只会让搜索引擎少抓一些本该抓的页面 |
| 10 | `sitemap.xml` 的 `changefreq` / `priority` | Google 官方文档明说这两个字段被忽略。填了只是给自己看 |
| 11 | `docs/` 里新增 SEO 章节 | **本轮做**（见「触及其他模块」）—— 不是推迟项，但也不是规格要求，属于交付可维护性的一部分 |

### 触及其他模块（本轮会碰到的范围，原则 VI）

| 触及点 | 改法 | 依据 |
|---|---|---|
| `astro.config.ts`（公共构建配置） | ① `sitemap()` 加 `serialize`（只给文章 URL 挂 `lastmod`）与 `namespaces`（关掉四个空命名空间）；② 引入 `readPostMeta()` 的调用与新的检查集成；③ 用 `vite.define` 把每篇文章的最后修改时间注入页面 | FR-028（只有文章页带 lastmod）。框架本身不排除 404（本就会排除），不需额外过滤。`namespaces` 是官方文档推荐的 XML 瘦身。`vite.define` 是「配置期算出的值」到达组件的唯一途径 —— 站点地图与文章页要读同一个 `lastmod` |
| `.github/workflows/deploy.yml`（部署工作流） | `actions/checkout` 加 `fetch-depth: 0` | **必须**。默认的深度 1 浅克隆里，git 无法回答「这个文件上次什么时候被改的」—— 它会把文件归到构建提交，那是一个每次部署都变的时间戳（research.md D11）。这是这个领域的经典坑，两份业界资料都提到了它 |
| `src/components/Head.astro`（全站 meta 出口） | 补 `og:site_name` / `og:locale` / `og:image:alt` / `og:image:type` / `og:image:width` / `og:image:height` / `article:*` / `meta name="author"` / `robots` / `rel="sitemap"` / `rel="alternate"`（RSS）；`twitter:*` 从 `property` 改为 `name`；新增四份结构化数据（每类型一个 `<script>`）；**404 页不输出 canonical** | FR-005 ~ FR-025 的绝大部分落点。`Head.astro` 已是 meta 出口，改它而不是拆新组件 |
| `src/layouts/Layout.astro` | 透传 `article` / `noindex`；新增 `documentTitle`（首页用它输出「邓明聪 · 个人博客」） | FR-003 / FR-008 ~ FR-010 / FR-031 |
| `src/pages/index.astro`（固定页路由） | 传 `documentTitle` | FR-003 |
| `src/pages/404.astro`（固定页路由） | 传 `noindex`，并**抑制 canonical** | FR-031；canonical 撤除的理由见 research.md D6b |
| `src/pages/blog/[...id].astro`（动态路由） | 把文章的标题、发布日期、标签传下去 | FR-010 / FR-011 / FR-016 |
| `public/og-default.jpg`（公共静态资源） | 替换为新图 | FR-016 ~ FR-020。作者已确认文案、配色、尺寸、体积上限 |
| `src/consts.ts`（公共文案来源） | 新增分享图的替代文字与尺寸常量（章程要求新增界面文案写入该文件） | FR-013 / FR-014 / FR-019 |
| `package.json` | 新增 `schema-dts`（devDependency） | 类型保障（D1） |
| `src/content.config.ts`（内容集合） | **不动** | 作者已确认不加 `updated` 字段（D10） |
| `src/pages/robots.txt.ts` | **不动** | 已声明的 `sitemap-index.xml` 指向真实存在的文件（实测产物里有），FR-025 成立 |
| `src/pages/rss.xml.js` | **不动** | 文章条目的地址已是 `new URL(\`/blog/${post.id}\`, site)`，形状与 canonical 一致（FR-032 成立） |
| `src/styles/global.css` / `src/components/Footer.astro` / `src/components/Header.astro` | **不动** | 配色、字号、行高、导航、页脚均为已定好的约定 |

### 现成方案检索（原则 VIII）

完整检索记录见 [research.md](./research.md)。结论摘要：

| 检索对象 | 结论 |
|---|---|
| 上游 Astro Micro（`trevortylerlee/astro-micro`，已 `git fetch upstream`） | **无可复用的现成方案。** 上游 `Head.astro` 的 `og:type` 同样硬编码 `website`，同样没有 `og:site_name` / `og:locale` / `article:*`，没有 JSON-LD，没有 RSS 自动发现，站点地图没有 `lastmod`。本地 `Head.astro` 已经是上游的改良 fork（修掉了 `.html` 后缀的 canonical、删掉了重复加载的 PageFind CSS/JS、加了 SVG favicon），本轮是在这个 fork 上继续加 |
| Astro 官方的 schema 集成 | **不存在。** npm registry 对 `@astrojs/schema`、`@astrojs/schema-dts` 均返回 404；官方集成目录 `packages/integrations/` 里也没有 schema 相关包 |
| npm 上的 Astro 结构化数据封装 | `astro-seo-schema`、`@casoon/astro-structured-data`、`@jdevalk/astro-seo-graph` 三个第三方包，都建立在 `schema-dts` 上。`astro-seo-schema` 的转义用 HTML 实体，对带 ASCII 引号的标题会产出错误的 JSON-LD（实测） |
| `@astrojs/sitemap@3.7.5` | **可直接复用。** `serialize` 选项足以逐条挂 `lastmod`；`namespaces` 选项可关掉未使用的命名空间。框架本身已排除 404/500 页（源码 `STATUS_CODE_PAGES`） |
| 内容集合在集成钩子里的可取性 | **不可取（实测三种方式全不通）**。官方文档也确认了这条限制。替代方案 `import.meta.glob` 在 `astro.config.ts` 里可用（实测） |
| 本机工具 | macOS `sips`（裁剪 / 缩放 / JPEG 质量）、Google Chrome（无头截图）、`node_modules` 里的站点字体 woff2 —— 构成新分享图的完整流水线（实测跑通） |

**为什么仍需自行实现**：四组需求都不在主题或已装依赖的能力范围内。唯一「有现成
气味」的是结构化数据的 schema 库，最终选定 `schema-dts`（纯类型）—— 它给字段名
类型保障，且不带第三方封装的转义行为。

### 已知偏差（与规格不符之处，显式记录）

| # | 规格要求 | 实际情况 | 原因 |
|---|---|---|---|
| 1 | FR-021：文章信息含「最后修改时间」 | ~~`dateModified` 与 `datePublished` 取同一个值~~ → **已解决**：改为「发布日期与最后提交时间中较晚的一个」，与站点地图的 `lastmod` 同源 | 内容集合没有「最后修改时间」这个数据源，加 `updated` 字段要动 schema（作者确认不加，research.md D10）。改用 git 的最后提交时间解决 —— 业界标准做法，且有一篇实测文章证明「回落到发布日期」这个方案会让 92 篇改过的文章里 91 篇的 lastmod 过期（research.md D11） |
| 2 | SC-002：每篇文章在搜索结果中显示作者、日期、摘要 | 本地无法验证 | 取决于搜索引擎是否采纳结构化数据。本地只能验证「结构化数据正确且无错」，不能验证搜索结果的呈现。校验方式：Google 富媒体搜索结果测试 / Schema.org 校验器 |

**门禁结果**：无违反项（偏差已显式记录并取得作者确认）。Phase 1 设计完成后需重新检查。

### 自主发现的问题（本轮顺手修掉，不是缺陷修复流程）

按原则 VII 的精神，把检索过程中发现的、原本不在规格范围内的问题一并记下来 —— 它们
没有用户报告，因此不走五步流程，但同样记下了现象、原因与证据。

| # | 现象 | 原因 | 证据 | 本轮怎么修 |
|---|---|---|---|---|
| 1 | 分享卡片上的图写着「dengmingcong · 技术笔记」 | spec 002 把全站文案换成真实身份时，漏掉了这张图 —— 图里的字是**烧进位图**的，不在任何可检索的文本里，所以全文检索找不到 | `grep -rn 技术笔记 src/ public/` 命中 **0** 处；只有 `public/og-default.jpg` 的画面上有 | 换新图（FR-016 ~ FR-020） |
| 2 | 站点地图的 `<urlset>` 挂着 `news` / `xhtml` / `image` / `video` 四个命名空间 | `@astrojs/sitemap` 默认全开，而本站没有新闻、没有多语言、没有图片页、没有视频 | `dist/sitemap-0.xml` 的根元素上有四个 `xmlns` | 用 `namespaces` 选项逐个关掉 |
| 3 | 404 页输出 `<link rel="canonical" href="…/404">` | `Head.astro` 给每个页面都输出 canonical，包括 404 —— 而 `/404` 这个地址**并不存在** | 构建产物 `dist/404.html` 里有该标签 | 404 页抑制 canonical（research.md D6b） |
| 4 | `pnpm format:check` 失败（`src/content/blog/stoma.md`） | spec 002 写文章时在 `> [!NOTE]` 前多敲了一个空行。Markdown 会折叠连续空行，所以**渲染出来完全一样**，只有 Prettier 看得出来 | `npx prettier --check src/content/blog/stoma.md` 报 warn；把改动 stash 掉后同样失败 —— 是既有问题，与本轮无关。CI 不跑 `format:check`（只跑 `pnpm build`），所以一直没被发现 | 删掉那个空行。渲染产物逐字不变（已实测） |

### Phase 1 后复核（设计完成后）

| 原则 | 复核结论 |
|---|---|
| I. 最小可用优先交付 | **通过** — Phase 1 的设计产物（data-model / seo-contract / quickstart）没有引入额外范围。契约文档只描述「产物里应该出现什么」，不描述实现；quickstart 全部是「跑命令看结果」，不含新代码 |
| II. 不确定先确认 | **通过** — Phase 1 没有产生新的技术不确定。所有实现路径都基于实测（sitemap 的 `serialize` 产出、告警不阻断构建、JSON-LD 的转义、Chrome 渲染与压缩），不是推测 |
| III. 逐任务确认 | **通过（执行期约束）** — tasks.md 须按可独立验证的任务切分；新分享图的图稿须交作者过目 |
| IV. 决策以选项形式提出 | **通过** — Phase 1 没有需要作者拍板的新决策 |
| V. 显式非目标 | **通过** — 11 项推迟项已列明 |
| VI. 越界改动需先确认 | **通过** — 触及其他模块的 11 处已逐一列出改法与依据，均在计划阶段向作者说明 |
| VII. 缺陷修复五步流程 | **不适用** — 非缺陷修复。自主发现的三个问题已完整记录现象、原因与证据（research.md D5、D3、D6b） |
| VIII. 先查现成方案 | **通过** — 检索范围覆盖上游仓库、npm registry、本项目 `src/`、已装依赖、本机工具链。结论已写入上文 |

**复核后的门禁结果**：通过。

## Project Structure

### Documentation (this feature)

```text
specs/003-improve-seo/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/
│   └── seo-contract.md  # Phase 1 output (/speckit.plan command)
├── checklists/
│   └── requirements.md  # 规格与澄清阶段产出（本命令不修改）
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── Head.astro              # ★ 改：补齐 meta 标签 + 结构化数据
│   │                           #   （og:site_name / og:locale / og:image:alt|type|secure_url|
│   │                           #    width|height / article:published_time|modified_time|author|tag /
│   │                           #    meta author / robots / rel=sitemap / rel=alternate /
│   │                           #    twitter:* 改用 name=）
│   │                           #   结构化数据：WebSite + Person 每页各一份，
│   │                           #   文章页再加 BlogPosting + BreadcrumbList（每类型一份）
│   └── ...                     # ○ 其余组件不动
├── layouts/
│   └── Layout.astro            # ★ 改：透传 article / noindex；新增 documentTitle
├── pages/
│   ├── index.astro             # ★ 改：传 documentTitle="邓明聪 · 个人博客"
│   ├── 404.astro               # ★ 改：传 noindex
│   ├── blog/[...id].astro      # ★ 改：传文章标题 / 发布日期 / 标签
│   ├── robots.txt.ts           # ○ 不动（已验证指向真实存在的文件）
│   ├── rss.xml.js              # ○ 不动（地址形状已与 canonical 一致）
│   └── ...                     # ○ 其余页面不动
├── consts.ts                   # ★ 改：新增分享图的替代文字与尺寸常量
├── content.config.ts           # ○ 不动（作者确认不加 updated 字段）
└── styles/global.css           # ○ 不动

scripts/
├── post-meta.ts                # ★ 新增：读 frontmatter，产出 PostMeta[]
│                               #   （title / description / date / draft / lastModified），
│                               #   供 sitemap、长度检查与页面共用
├── seo-checks.ts               # ★ 新增：Astro 集成，构建期对标题与摘要越界告警
└── og-image.html               # ★ 新增：分享图的 HTML 源（无头 Chrome 渲染用）

astro.config.ts                 # ★ 改：sitemap 加 serialize + namespaces；
│                               #   引入 readPostMeta() 与 seoChecks() 集成；
│                               #   vite.define 注入每篇文章的最后修改时间
package.json                    # ★ 改：新增 schema-dts（devDependency）
.github/workflows/deploy.yml    # ★ 改：actions/checkout 加 fetch-depth: 0
                                #   （浅克隆拿不到真实的最后修改时间）

public/
└── og-default.jpg              # ★ 替换：1200×630 的新图（原 5472×3072 / 1.4 MB）

docs/
└── seo.md                      # ★ 新增：面向作者的约定清单（不是教程）
README.md                       # ★ 改：文档索引加一行
```

**Structure Decision**：沿用单项目结构（Option 1），与现状一致 —— 本次不引入任何
新的目录层级、新的内容集合或新的构建产物。两个新增目录元素都刻意放在既有边界内：

- `scripts/` —— 仓库根目录已有 `copy-pagefind.mjs` 这个同类的构建期脚本，新脚本
  与它并列，不进 `src/`（避免 `import.meta.glob` 的模块被应用的 Vite 图收录）。
- `contracts/` —— 只新增一个 `seo-contract.md`：本站没有 API，它对外暴露的是一组
  页面、一份站点地图、一份订阅源与一组 `<head>` 标签，契约文档描述的正是这些
  「对外形状」的要求。

## Complexity Tracking

> **无违反项，无需填写。** 本轮两个看起来可以更「工程化」的做法 —— 把 frontmatter
> 解析抽成通用 YAML 工具、给每个页面类型单独做一个 SEO 组件 —— 都在 research.md 里
> 评估过并否决：前者会引入一个 YAML 依赖（且本仓库在 pnpm 严格隔离下取不到
> `yaml` / `js-yaml`），后者对四个固定类型来说是多余的抽象。
