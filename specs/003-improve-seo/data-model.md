# 数据模型：提升站点 SEO 友好度

**特性**：`003-improve-seo` · **日期**：2026-12-04
**相关**：[spec.md](./spec.md) · [plan.md](./plan.md) · [research.md](./research.md)

本站没有数据库。本文件描述的是**构建期与产物期出现的数据形状**：内容集合里的原始
数据、从它们派生出来的中间数据，以及写进产物的那几组对外结构。

---

## 1. 原始实体

### 1.1 文章（Post）

来源：`src/content/blog/**/*.{md,mdx}` 的 frontmatter。schema 在
`src/content.config.ts` 中定义，**本轮不动**。

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 文章标题。参与 `<title>`、`og:title`、`headline` |
| `description` | `string` | 是 | 文章摘要。参与 `<meta name="description">`、`og:description`、`description` |
| `date` | `Date`（`z.coerce.date()`） | 是 | 发布日期。**本轮唯一的文章时间字段** —— 结构化数据的 `datePublished` / `dateModified` 与站点地图的 `lastmod` 全部取它 |
| `draft` | `boolean` | 否 | 为真则不进入生产构建 |
| `tags` | `string[]` | 否 | 参与 `article:tag` 与结构化数据的 `keywords` |

**派生标识**：

| 派生量 | 规则 | 例 |
|---|---|---|
| `id` | 相对 `src/content/blog/` 的路径，去掉扩展名 | `stoma` / `guides/setup` |
| 路径 | `/blog/${id}` | `/blog/stoma` |
| 绝对地址 | `new URL(\`/blog/${id}\`, Astro.site)` | `https://dengmingcong.github.io/blog/stoma` |

> **四处地址必须完全一致**（FR-001 / FR-032）：canonical 链接、站点地图 `<loc>`、
> 结构化数据的 `mainEntityOfPage`、订阅源条目的 `link`。现有的 `rss.xml.js` 已经
> 用 `new URL(\`/blog/${post.id}\`, context.site).href`，本轮沿用同一个写法。

### 1.2 站点（Site）

来源：`src/consts.ts` 的 `SITE` / `HOME` / `BLOG` / `NOT_FOUND`。

| 字段 | 值 | 用在哪 |
|---|---|---|
| 名称 | `邓明聪` | `og:site_name`、结构化数据的 `WebSite.name` 与 `Person.name` |
| 描述 | `SITE.DESCRIPTION` | 结构化数据的 `WebSite.description` |
| 地址 | `https://dengmingcong.github.io/` | 结构化数据的 `WebSite.url` |
| 语言 | `zh-CN` | `og:locale`（`zh_CN`）、`inLanguage`、`<html lang>` |

### 1.3 作者（Author）

来源：`src/consts.ts` 的 `SITE` 与 `SOCIALS`。

| 字段 | 值 | 用在哪 |
|---|---|---|
| 姓名 | `邓明聪` | `meta name="author"`、`Person.name`、`article:author` |
| 主页 | `/about` | `Person.url` |
| 联系方式 | `SITE.EMAIL` | `Person.email` |
| 身份关联 | `SOCIALS` 里的 GitHub 链接 | `Person.sameAs` |

### 1.4 默认配图（Default Image）

| 属性 | 值 | 约束 |
|---|---|---|
| 路径 | `/og-default.jpg` | 全站唯一一张，所有页面共用（FR-015 / FR-041） |
| 像素尺寸 | 1200 × 630 | FR-018。比例 1.91:1，与社交平台的裁切比例一致 |
| 文件体积 | ≤ 300 KB | FR-018。现状 40–95 KB |
| 标题文案 | `邓明聪 · 个人博客` | FR-017 |
| 副标题文案 | `软件测试工程师 · 接口自动化测试 · 用 AI 做自己的产品` | FR-017 |
| 替代文字 | 与站点对自身的描述一致 | FR-019。写入 `og:image:alt` 与 `twitter:image:alt` |
| 配色 | 底 `#0F172A`、标识 `#2DD4BF`、次级 `#5EEAD4` / `#87BBB7`、标识内文字 `#0F172A` | FR-016。取自 `public/favicon.svg` 的深色模式配色 |

**它不是页面资源。** 它只被社交平台的爬虫拉取，页面里只有 `<meta property="og:image">`
指向它，`<body>` 里没有 `<img>`。因此它的体积不计入首屏预算。

---

## 2. 派生实体

### 2.1 `PostMeta` —— frontmatter 的构建期投影

由 `scripts/post-meta.ts` 的 `readPostMeta(): PostMeta[]` 产出。**全文只读一次**，
两处消费：

| 消费方 | 用到哪几个字段 |
|---|---|
| `sitemap({ serialize })` | `id`、`path`、`lastModified` |
| `seo-checks` 集成（长度告警） | `id`、`title`、`description` |
| 注入页面的 `__POST_LAST_MODIFIED__` | `id`、`lastModified` |

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 文章标识，与内容集合的 `id` 一致 |
| `path` | `string` | `/blog/${id}` |
| `title` | `string` | 原样取出，未做任何加工 |
| `description` | `string` | 原样取出，未做任何加工 |
| `date` | `Date` | frontmatter 的 `date`；无法解析的条目被跳过 |
| `draft` | `boolean` | frontmatter 的 `draft`，为真则不发布 |
| `lastModified` | `string` | ISO 8601。**发布日期与该文件最后一次 git 提交时间中较晚的一个**（research.md D11） |

**读取规则**（与内容集合的 glob 规则对齐）：

- 范围：`src/content/blog/**/*.{md,mdx}`
- 排除：文件名以 `_` 开头的（`_template.md`）
- frontmatter：`---` 包裹的第一段；只取 `title` / `description` / `date` / `draft`
  四个标量字段
- 日期容错：值两侧的引号会被剥掉；`2026-12-03` 与 `2026-12-03T00:00:00.000Z` 两种
  写法都能解析；解析失败则跳过该条目（**降级而非报错** —— 少一个 `lastmod`，
  不影响构建）
- 草稿**会被读到**，但带 `draft: true` 标记 —— 站点地图不收草稿，长度检查要收
  （FR-033 说「在文章被收录或发布前检查」，草稿正是发布前）

> **不引入 YAML 依赖。** 本仓库在 pnpm 严格隔离下取不到 `yaml` / `js-yaml`
> （实测 `require.resolve` 失败），frontmatter 里这几个字段都是标量，用定向提取
> 足够。

> **`lastModified` 的 git 时间有前提。** 浅克隆里 git 无法回答「这个文件上次什么时候
> 被改的」—— 它会把文件归到它唯一知道的那个提交，也就是构建提交。`readPostMeta()`
> 会读 `.git/shallow` 里记录的边界提交做判断：若某篇文章的提交正好落在边界上，
> 就退回发布日期并打印告警。CI 侧靠 `actions/checkout` 的 `fetch-depth: 0` 根治。

### 2.2 `ArticleMeta` —— 从页面传给 `Head.astro` 的形状

```ts
type ArticleMeta = {
  headline: string;        // 文章原标题（不含「| 站点名」后缀）
  publishedTime: string;   // ISO 8601，文章的发布日期
  modifiedTime: string;    // ISO 8601，最后修改时间
  tags?: string[];
};
```

**`modifiedTime` 的取值**：由 `__POST_LAST_MODIFIED__[post.id]` 给出 —— 即
「发布日期与最后提交时间中较晚的一个」，与站点地图的 `lastmod` **同一个值**
（research.md D11）。取不到时退回 `publishedTime`。

**两者必须同源**：同一个搜索引擎若从页面的结构化数据与站点地图里读到两个不同的
「最后修改时间」，会开始不信任这个字段。

### 2.3 `ArticleMeta` 的产生方式

`src/pages/blog/[...id].astro` 已经持有完整的 `CollectionEntry<"blog">`，
`post.data.date` 就是 `Date`，`post.data.title` 就是原标题。因此 `ArticleMeta`
由页面直接组装，**不需要经过 `PostMeta`** —— 两条数据通路互不依赖：

```text
内容文件 ──┬─→ getCollection() ─→ 文章页 ─→ ArticleMeta ─→ Head.astro
           │                                    ├─→ og / twitter 标签
           │                                    └─→ BlogPosting / BreadcrumbList
           │
           └─→ import.meta.glob ─→ PostMeta[] ─┬─→ sitemap.serialize() → lastmod
                             │                 ├─→ seo-checks 集成 → 长度告警
                             │                 └─→ vite.define ─→ 文章页的 dateModified
                             │
                             └─→ git log → 最后提交时间
```

**两处消费同一个 `lastModified`**：站点地图的 `lastmod` 与结构化数据的 `dateModified`
读的是同一个值，不会打架。

---

## 3. 对外结构

### 3.1 结构化数据

**每个顶层类型一个** `<script type="application/ld+json">`。分脚本而不是一个
`@graph`：Google 自己的文档示例是分开的脚本，而且富媒体搜索结果测试**按类型分别
报错** —— 作者拿它验收，报告的清晰度比脚本数量重要（research.md D1）。

**恒定两项**（所有页面）：

| 节点 | `@id` | 字段 |
|---|---|---|
| `WebSite` | `{site}#website` | `url`、`name`、`description`、`inLanguage` |
| `Person` | `{site}#person` | `name`、`url`、`email`、`sameAs` |

**文章页额外两项**：

| 节点 | `@id` | 字段 |
|---|---|---|
| `BlogPosting` | `{page}#article` | `headline`、`description`、`image`（ImageObject：`url`/`width`/`height`/`caption`）、`datePublished`、`dateModified`、`author` → `#person`、`mainEntityOfPage`、`inLanguage`、`keywords`、`isPartOf` → `#website` |
| `BreadcrumbList` | — | `itemListElement`：`首页` → `博客` → 文章标题。每级含 `position`（从 1 连续）、`name`；**末级不给 `item`**（那是当前页，地址隐含） |

**字段集按 Google 现行文档裁剪**（research.md D1b）：`BlogPosting` **不带**
`publisher`（Google 的文章文档里根本没这个属性），`WebSite` **不带**
`potentialAction`（搜索框结构化数据已于 2024-11-21 全局下线）**也不带**
`publisher`。

**序列化规则**：`JSON.stringify` 后把 `<` 换成 `<`，再交给
`set:html` 渲染。`<script>` 是 raw text 元素，HTML 实体在脚本内容里不会被解码 ——
用实体转义会让标题里的 ASCII 引号变成 `&quot;`（第三方封装正是这个行为，实测）。
`is:inline` 不必显式写：只要 `<script>` 上有 `src` 以外的属性，Astro 就自动内联。

**校验规则**：

- 节点内出现的标题、日期、作者、标签、摘要、地址，必须与页面上可见的内容完全
  一致（FR-026）。
- 面包屑的每一级 `item` 必须指向真实存在的页面（FR-024）。
- 草稿文章不得输出任何可抓取的文章元信息（FR-027）。

### 3.2 站点地图（`sitemap-0.xml`）

| 记录 | `<loc>` | `<lastmod>` |
|---|---|---|
| 文章页 | `/blog/<id>` | 文章的发布日期 |
| 静态页 | `/`、`/about`、`/archives`、`/blog`、`/tags`、`/tags/<tag>` | **不输出** |

**已由框架保证的**：404/500 页在生成前就被排除（`@astrojs/sitemap` 源码里的
`STATUS_CODE_PAGES`）；URL 形状跟随 `trailingSlash: "never"`，不带尾斜杠。

**本轮主动做的**：关掉 `news` / `xhtml` / `image` / `video` 四个命名空间 —— 本站
没有新闻、没有多语言、没有图片页、没有视频，它们全是空壳。

**索引文件**（`sitemap-index.xml`）里的 `<lastmod>` 由框架自动取该文件内最新的
`lastmod`，即最新文章的发布日期。这是框架的既定行为，与 FR-028 的口径一致。

### 3.3 订阅源（`rss.xml`）

**不动。** 现有的文章条目地址已是 `new URL(\`/blog/${post.id}\`, context.site).href`，
形状与 canonical、站点地图一致（FR-032 成立）。

### 3.4 `<head>` 标签清单

见 [contracts/seo-contract.md](./contracts/seo-contract.md) 的完整对照表。

---

## 4. 状态与生命周期

本轮涉及两处状态变化：

| 对象 | 变化 | 触发 | 结果 |
|---|---|---|---|
| 默认配图 | 旧图 → 新图 | 一次性资源替换（研究决策 D5） | `public/og-default.jpg` 的内容被替换；**路径不变**，因此 `Head.astro` 里 `image = "/og-default.jpg"` 的默认值不动，站点里也不会留下指向旧图的引用（FR-020） |
| 404 页 | 可收录 → 不收录 | 静态页面的一个 prop | 只在 `404.html` 的 `<head>` 里多一条 `meta name="robots"`；其余页面不受影响 |

**没有运行时状态。** 全站是静态产物，构建结束即定稿；`astro:build:done` 里的长度
告警只影响构建日志，不影响产物（FR-034：告警 MUST NOT 中断构建）。

---

## 5. 校验规则汇总

| 规则 | 出处 | 校验时机 |
|---|---|---|
| 文章的 `title` 长度在约定区间内 | FR-033 | 构建期（`astro:build:done`），**告警** |
| 文章的 `description` 长度在约定区间内 | FR-033 | 构建期，**告警** |
| 摘要不以「本文介绍」「这篇文章讲」开头 | FR-036 | 构建期，**告警** |
| 每个页面有非空的标题与摘要 | FR-002 | 由页面层保证；列表页的摘要在 `src/consts.ts` 里 |
| 每个列表页的摘要两两不同 | FR-006 / FR-008 | 人工核对（quickstart 有清单） |
| 结构化数据与页面可见内容一致 | FR-026 | 人工核对（quickstart 有清单） |
| 四处文章地址完全一致 | FR-001 / FR-032 | 产物扫描（quickstart 有命令） |
| 默认配图为 1200×630 且 ≤ 300 KB | FR-018 | 产物检查（quickstart 有命令） |
| 站点地图只有文章记录带 `lastmod` | FR-028 | 产物扫描（quickstart 有命令） |
| 404 页面声明不被收录 | FR-031 | 产物扫描（quickstart 有命令） |
