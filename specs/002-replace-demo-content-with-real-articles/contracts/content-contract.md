# 内容契约：用真实内容替换演示内容

**日期**：2026-12-02 · **对应规格**：[spec.md](./spec.md) · **数据模型**：[data-model.md](./data-model.md)

本站没有 API，也没有供他人调用的接口。它对外暴露的是**一组页面、一份订阅源、
一个搜索索引和一组固定 URL** —— 这些就是本项目的「接口」。本契约把它们的形式
要求写下来，使内容替换之后，外部看到的形状与原来一致。

---

## 1. URL 契约

**规则**：本轮**不改变任何 URL 形状**。文章 URL 仍是 `/blog/<slug>`（无结尾
斜杠），固定页仍是 `/blog` `/tags` `/tags/<tag>` `/about` `/archives` `/`，
订阅源仍是 `/rss.xml`。

| URL | 形式 | 本轮变化 |
|---|---|---|
| 文章 | `/blog/<slug>` | 形状不变；**实例全部消失**（6 篇演示文章删除） |
| 标签页 | `/tags/<tag>` | 形状不变；实例集合变空 |
| 博客列表 | `/blog` | 不变 |
| 标签总览 | `/tags` | 不变 |
| 关于 | `/about` | 不变 |
| 归档 | `/archives` | 不变 |
| 首页 | `/` | 不变 |
| 404 | 任意不存在的路径 → `404.html` | 不变 |
| 订阅源 | `/rss.xml` | 不变（条目数 0 → N） |
| 站点地图 | `/sitemap-index.xml` + `/sitemap-0.xml` | 不变（页面数 14 → 6） |

### 1.1 被删除的 URL

| 旧 URL | 现在的归宿 |
|---|---|
| `/blog/hello-world` | 404 |
| `/blog/markdown-vs-mdx` | 404 |
| `/blog/cjk-typography-test` | 404 |
| `/blog/article-structure-guide` | 404 |
| `/blog/body-components-example` | 404 |
| `/blog/draft-example` | 404（本来就没有生产路由 —— 草稿不生成页面） |

**不提供重定向**（规格 Assumptions 明确；站点未发布，无既有外链需要保护）。
404 页本身由 `src/pages/404.astro` 渲染，产物为 `dist/404.html`。

### 1.2 URL 与文件名的对应

`src/content/blog/<slug>.md` → `/blog/<slug>`。

文件名即 slug，**不改名规则**。slug 用小写字母、数字与连字符，中文标题用
拼音或英文短名（URL 里出现中文需要百分号编码，可读性与分享体验都差）。

---

## 2. 内容文件契约

### 2.1 `blog` 集合

**位置**：`src/content/blog/<slug>.md`（`.mdx` 亦可）
**校验**：`src/content.config.ts` 的 Zod schema

```yaml
---
title: 文章标题              # string，必填
description: 文章摘要         # string，必填
date: 2026-12-02T00:00:00.000Z  # 可强制转换的日期，必填
tags:                       # string[]，可选
  - Python
draft: false                # boolean，可选
---
```

**约定**：

| 约定 | 理由 |
|---|---|
| `date` 一律写 `T00:00:00.000Z` | 显示固定按 `Asia/Shanghai` 渲染。午夜 UTC 在该时区之外会被渲染成前一天 |
| `tags` 可省略 | schema 里是可选的。`src/pages/blog/[...id].astro` 与 `ArrowCard.astro` 都对空标签做了处理（不渲染标签区） |
| `draft` 可省略 | 缺省等价于 `false` |
| 正文用 `.md` | 当前站点没有需要嵌入交互组件的文章。用 `.md` 少一层 MDX 的编译负担 |
| 文件名即 slug | 见 1.2 |

### 2.2 `info` 集合

**位置**：`src/content/info/<id>.mdx`
**校验**：同上，`info` 集合只有 `title` 与 `description`，均必填

| id | 用途 | 消费方 |
|---|---|---|
| `intro` | 首页与关于页共用的简短介绍 | `src/components/Intro.astro` |
| `about` | 关于页正文 + 关于页元描述 | `src/pages/about.astro` |

**约定**：

- 这两个文件**必须存在**。`Intro.astro` 与 `about.astro` 在文件缺失时不再
  抛错（改为不渲染那一块），但站点不应依赖这个兜底。
- `about.mdx` 的 `description` 直接作为关于页的 `<meta name="description">`
  —— 写正文时顺手把它写成一句能独立成立的摘要。
- MDX 里可以用 `{/* ... */}` 写仅在源码可见的注释（页面上不渲染）。本轮用来
  放给作者看的写作提示。

---

## 3. 文案契约

### 3.1 界面语言

界面文案与文章内容一律中文。专有名词保留英文原拼写，不翻译：
GitHub、RSS、Astro、Python、Markdown、MDX、Pagefind、Giscus、GitHub Pages 等。

（章程「附加约束」的原文：「界面语言：界面文案 MUST 为中文」；「专有名词：
GitHub、RSS、Astro、Python、Markdown 等专有名词 MUST 保留英文原拼写」。）

### 3.2 禁止的措辞

站内任意页面（可见文本、`<title>`、`<meta>`、RSS 频道与条目）都不得出现
描述站点状态的措辞：

> 「示例」「测试」「占位」「待补充」，以及「这里有什么」式的目录式占位结构

推导出的具体禁令：

| 禁止 | 例子 |
|---|---|
| 以演示为目的的标题 | 「正文组件示例：提示框与表格」「中英混排排版测试」 |
| 以演示为目的的描述 | 「用来验证……的一篇测试文章」 |
| 目录式占位正文 | 「## 这里有什么」+ 一列「本站收录什么」的条目 |
| 交代站点尚未完成 | 「先写几篇真正想写的东西，把示例文章替换掉就行了」 |
| 描述文章状态的措辞 | 「草稿：还没写完的文章」「这篇是草稿，不会出现在生产构建里」 |

**注意**：「共 3 个标签」这类**由数据推导出的计数**不是「描述站点状态的措辞」
—— 它描述的是当前的内容数量。0 篇时本轮选择不渲染它（research.md 决策 3）。

### 3.3 必须真实的内容

| 位置 | 要求 |
|---|---|
| `title` | 真实标题 |
| `description` | 必须与该文章正文实际讲的内容一致（FR-003）。不得与正文无关 |
| 正文 | 真实内容。代理不编造作者的技术经历与项目背景作为最终稿 |
| 首页简介 | 作者的真实自我介绍 |
| 关于页 | 作者的背景、关注方向、联系方式。**不得保留「这里有什么」式的条目清单结构** |
| 站点描述 | 针对真实作者与真实站点主题撰写。不得沿用泛化的模板描述（「技术笔记」被 FR-006 点名） |

### 3.4 文案的唯一来源

章程「附加约束」：「`src/consts.ts` 中的 `SITE` / `HOME` / `BLOG` 元数据是界面的
唯一文案来源；新增界面文案写入该文件。」

本轮收敛后的来源归属：

| 文案 | 来源 |
|---|---|
| 站点标题 / 描述 | `src/consts.ts` 的 `SITE` |
| 首页标题 / 描述 | `src/consts.ts` 的 `HOME` |
| 博客列表标题 / 描述 | `src/consts.ts` 的 `BLOG` |
| 404 标题 / 描述 | `src/consts.ts` 的 `NOT_FOUND`（本轮新增） |
| 关于页描述 | `src/content/info/about.mdx` 的 frontmatter |
| 归档页标题 / 描述 | `src/pages/archives/index.astro` |
| 标签页标题 / 描述 | `src/pages/tags/index.astro` 与 `src/pages/tags/[...id].astro` |
| 页面可见正文 | `src/content/info/*.mdx` |
| 文章可见正文 | `src/content/blog/*.md` |

---

## 4. 页面清单契约

站点由下列页面构成。删除演示文章后，这套清单**不变**（只是各页的内容变少）。

| 路径 | 渲染文件 | 标题 | 描述 | 可见文本的来源 |
|---|---|---|---|---|
| `/` | `src/pages/index.astro` | `首页 \| 邓明聪` | `HOME.DESCRIPTION` | `intro.mdx` + 最近文章区 |
| `/blog` | `src/pages/blog/index.astro` | `博客 \| 邓明聪` | `BLOG.DESCRIPTION` | 文章列表 |
| `/blog/<slug>` | `src/pages/blog/[...id].astro` | `<文章标题> \| 邓明聪` | 文章的 `description` | 文章正文 + 目录 + 上下篇 + 评论 |
| `/tags` | `src/pages/tags/index.astro` | `标签 \| 邓明聪` | `全站使用过的所有标签。` | 标签云 + 计数 |
| `/tags/<tag>` | `src/pages/tags/[...id].astro` | `标签：<tag> \| 邓明聪` | `标签为「<tag>」的文章。` | 该标签下的文章列表 |
| `/about` | `src/pages/about.astro` | `关于 \| 邓明聪` | `about.mdx` 的 `description` | `intro.mdx` + `about.mdx` 正文 |
| `/archives` | `src/pages/archives/index.astro` | `归档 \| 邓明聪` | `所有文章，按年份分组。` | 年份分组 + 各组文章 |
| 404 | `src/pages/404.astro` | `404 \| 邓明聪` | `NOT_FOUND.DESCRIPTION` | 「404：页面不存在」+「回到首页」 |
| `/rss.xml` | `src/pages/rss.xml.js` | 频道标题 = `SITE.TITLE` | 频道描述 = `SITE.DESCRIPTION` | 条目 = 发布文章 |

**`<title>` 的拼装**：`src/layouts/Layout.astro` 统一拼成
`` `${title} | ${SITE.TITLE}` ``。新增页面必须走 `Layout` 的 `title` prop，
不要自己拼 `<title>`。

---

## 5. 订阅源契约

`src/pages/rss.xml.js` 生成的 RSS 2.0：

| 元素 | 来源 | 约束 |
|---|---|---|
| `<channel><title>` | `SITE.TITLE` | 站点身份 |
| `<channel><description>` | `SITE.DESCRIPTION` | 与站点描述一致（FR-007） |
| `<channel><link>` | `context.site` | `https://dengmingcong.github.io/`（带结尾斜杠） |
| `<language>` | 硬编码 `zh-cn` | 不变 |
| `<item><title>` | `post.data.title` | 真实标题 |
| `<item><description>` | `post.data.description` | 与正文一致 |
| `<item><link>` | `new URL(`/blog/${post.id}`, context.site)` | **绝对 URL、无结尾斜杠** |
| `<item><pubDate>` | `post.data.date` | |
| `<item><category>` | `post.data.tags` | |

**条目为空时**：仍产出合法 RSS —— `<channel>` 存在，`<item>` 为 0 个。
（实测确认。规格 Edge Cases「订阅源为空」。）

**草稿不进订阅源**：`rss.xml.js` 过滤 `draft`。

---

## 6. 搜索索引契约

Pagefind 在构建后扫描 `dist/`：

- 索引范围：`dist/**/*.html`，全部页面。
- 列表页、标签页、归档页的 `<aside>` 带 `data-pagefind-ignore`，**不进入索引**；
  文章正文进入索引。
- 语言标记 `zh-cn`。
- 0 篇文章时索引仍有 6 个页面、约 22 个词（首页、关于页等）。
- 搜索 UI 的 31 条文案在 `src/components/PageFind.astro` 的 `translations` 里，
  **本轮不改**（它们描述的是搜索行为，不描述站点内容）。

---

## 7. 站点地图契约

`@astrojs/sitemap` 依据 `astro.config.ts` 的 `site` 生成。

- 页面集合与实际产出一致（0 篇时 6 个页面 + sitemap 自身）。
- 草稿不生成路由，因此不出现在站点地图里。
- 旧演示文章的 URL 会从站点地图里消失（文件已删除）。

---

## 8. 评论与搜索的功能契约（本轮不变）

FR-017 要求现有站点能力不得退化。以下能力在本轮**完全不动**：

| 能力 | 实现 | 本轮 |
|---|---|---|
| Giscus 评论 | `src/components/Giscus.astro`，四个 `PUBLIC_GISCUS_*` 缺失时不渲染 | 不变。文章页才有评论，0 篇时无评论可显示 |
| 搜索 | Pagefind 模态框 | 不变 |
| 目录 | `TableOfContents.astro` / `TableOfContentsMobile.astro` | 不变 |
| 上下篇导航 | `PostNavigation.astro` | 不变 |
| 主题切换 | `Head.astro` 内联脚本 + 顶栏按钮 | 不变 |
| 站点地图 / robots | `@astrojs/sitemap` / `src/pages/robots.txt.ts` | 不变 |

**没有文章页时**，目录、上下篇导航、文章页评论都不会被触发 —— 它们在
`src/pages/blog/[...id].astro` 内部，随该路由一起不生成。空数组不会导致
构建失败（实测）。

---

## 9. 本契约的变更记录

| 契约要素 | 本轮变化 |
|---|---|
| URL 形状 | 不变 |
| `blog` 集合 schema | 不变 |
| `info` 集合 schema | 不变（但 `about` 的 `description` 语义变了） |
| `about` 的 `description` 语义 | 从无人读取 → 页面元描述的来源 |
| `NOT_FOUND` 导出 | 新增 |
| `TagCloud` 取数 | 补上草稿过滤 |
| `Intro.astro` / `about.astro` 缺失时的行为 | 从抛错导致构建失败 → 不渲染那一块 |
| 首页「最近文章」区 | 0 篇时不渲染 |
| 标签页计数行 | 0 个标签时不渲染 |
| 订阅源 | 形状不变，条目数 0 → N |
