# SEO 约定

站点对外呈现给搜索引擎与社交平台的那一层信息，由这里列出的几条约定决定。
这不是教程 —— 是「想改的时候该动哪里、改完该长什么样」的清单。

验证方式：`specs/003-improve-seo/quickstart.md` 的 12 关。

## 标题与摘要

| 字段 | 约束 | 越界时 |
|---|---|---|
| 文章 `title` | 不超过 30 个字符 | 构建期告警，**不中断构建** |
| 文章 `description` | 30–80 个字符 | 同上 |
| 文章 `description` 的开头 | 不得以「本文介绍」「这篇文章讲」这类无信息量的引导语开头 | 同上 |

长度按字符数算，中英文一个字符都算一个（按码点计）。检查在
`scripts/seo-checks.ts`，规则本身是纯函数 `checkPost(post)`，与日志无关。

告警长这样：

```
[seo] stoma 的 title：标题长度为 35 个字符，超出上限 30 个字符
```

要改的只有 frontmatter 的两个字段：

```yaml
---
title: "Stoma"
description: "重新思考 Python 中如何定义 HTTP 接口，实现 IDE 自动补全。"
---
```

> `description` 是**真正进搜索结果的那句**。正文第一段写「本文介绍……」不算数 ——
> 搜索引擎读的是 frontmatter 里这个字段。

## 页面标题

| 页面 | `<title>` |
|---|---|
| 首页 | `邓明聪 · 个人博客` |
| 其它页面 | `页面标题 \| 邓明聪` |

首页那个值是 `src/consts.ts` 里的 `HOME.DOCUMENT_TITLE`。`<title>`、
`<meta name="title">`、`og:title`、`twitter:title` 四处必须逐字相同。

## 各页的描述

每个列表页的 `meta description` 必须**两两不同**：

| 页面 | 描述 |
|---|---|
| 首页 | `邓明聪的个人博客 —— 业余产品经理，用 AI 把想法变成自己的产品。` |
| `/blog` | `一个业余产品经理用 AI 做产品的笔记 —— 构思、验证与落地。` |
| `/archives` | `所有文章，按年份分组。` |
| `/tags` | `全站使用过的所有标签。` |
| `/tags/<tag>` | `标签为「x」的文章。` |
| `/about` | `邓明聪 —— 业余产品经理，用 AI 把想法变成自己的产品。` |

## 结构化数据

每个**顶层类型一个**独立的 `<script type="application/ld+json">` —— 不是一个
`@graph`。站内固定两个，文章页四个。

| 出现位置 | 类型 | 字段 |
|---|---|---|
| 每个页面 | `WebSite` | `url` `name` `description` `inLanguage` |
| 每个页面 | `Person` | `name` `url` `email` `sameAs`（只放本人 GitHub 主页） |
| 文章页 | `BlogPosting` | `headline` `description` `image` `datePublished` `dateModified` `author` `mainEntityOfPage` `inLanguage` `keywords` `isPartOf` |
| 文章页 | `BreadcrumbList` | `itemListElement`：`position`（从 1 起、连续）、`name`、除末级外的 `item` |

几条容易踩的：

- **不输出 `publisher`** —— Google 的文章文档里没有这个属性，加上去等于往知识
  图谱里塞一个假的 Organization
- **末级面包屑不给 `item`** —— 那是当前页，地址隐含
- `image.width` / `image.height` **写成字符串**（`"1200"`）—— schema.org 把这两个
  属性定义为 `QuantitativeValue | Text`，`schema-dts` 会拒绝数字
- 序列化只把 `<` 换成 `\u003c`，**不做 HTML 实体转义** —— `<script>` 是 raw text
  元素，实体在脚本内容里不会被解码

## 分享卡片

| 项 | 值 |
|---|---|
| 图片 | `/og-default.jpg`（全站唯一一张，路径不变） |
| 尺寸 | 1200 × 630（1.91:1，与社交平台的裁切比例一致） |
| 体积 | ≤ 300 KB |
| 标题 | `邓明聪 · 个人博客` |
| 副标题 | `业余产品经理，用 AI 把想法变成自己的产品` |
| 替代文字 | 取 `SITE.DESCRIPTION`（`og:image:alt` 与 `twitter:image:alt`） |

图源是 `scripts/og-image.html`，重出：

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --screenshot=out.png \
  "file://$PWD/scripts/og-image.html"
sips -s format jpeg -s formatOptions 80 out.png --out public/og-default.jpg
```

> 字体用 `file://` **相对路径**引用 `node_modules` 里站点自己的 woff2，不依赖网络
> —— 中文字形必须一字不差。
>
> favicon 的配色在源文件里由 `prefers-color-scheme` 决定，而那条查询问的是**机器**
> 而不是文档 —— 内联副本把配色钉死，否则同一份文件在深色模式的机器上会渲出另一张
> 图。

## 地址

| 出现位置 | 形状 |
|---|---|
| `<link rel="canonical">` | 站点绝对地址、无文件扩展名、无尾斜杠 |
| `mainEntityOfPage` | 与 canonical 逐字相同 |
| 站点地图 `<loc>` | 同上 |
| 订阅源 `<link>` | 同上 |
| 面包屑前两级 | 站点根与 `/blog`，各自与那一页的 canonical 相同 |

**同一篇文章的地址必须逐字相同** —— 两种写法会让搜索引擎开始怀疑哪一处才是真的。

## 抓取入口

| 标签 | 值 |
|---|---|
| `<link rel="sitemap">` | `/sitemap-index.xml` |
| `<link rel="alternate" type="application/rss+xml">` | 订阅源的**绝对地址** |
| `<meta name="robots">` | `noindex, follow` —— **仅 404 页面**，其余页面不输出 |

404 页**不输出 canonical** —— 那个地址并不存在，让死胡同当自己的正身是纯噪声。

## 站点地图

- **只有文章页带 `<lastmod>`**，静态页不带 —— 每次部署都变的时间戳不是修改时间，
  是噪声
- `lastmod` 与文章结构化数据的 `dateModified` 是**同一个字符串**，一个字符都不差
- `news` / `xhtml` / `image` / `video` 四个命名空间**全部关掉** —— 本站一样都没有

## 该动哪个文件

| 想改什么 | 动哪里 |
|---|---|
| 站点的定位文案 | `src/consts.ts` 的 `SITE.DESCRIPTION` / `HOME.DESCRIPTION` / `BLOG.DESCRIPTION` |
| 文章的标题与摘要 | 文章 frontmatter 的 `title` / `description` |
| 分享图上的字 | `scripts/og-image.html`，然后重出 |
| 分享图的规格 | `src/consts.ts` 的 `OG_IMAGE`（`WIDTH` / `HEIGHT` / `ALT` 要与产物一致） |
| 头部的标签 | `src/components/Head.astro` |
| 结构化数据的字段 | `src/components/Head.astro`（字段名由 `schema-dts` 做类型保障） |
| 站点地图的 `lastmod` | `astro.config.ts` 的 `sitemap({ serialize })` |
| 长度告警的规则 | `scripts/seo-checks.ts` |

> 界面文案只有一个出处：`src/consts.ts`。别在组件里写死字符串。

## 验证

```bash
pnpm check          # astro check，期望 0 errors
pnpm lint           # eslint，期望无告警
pnpm format:check   # prettier，期望无差异
pnpm build          # 期望 exit 0
```

`specs/003-improve-seo/quickstart.md` 里的 12 关覆盖了上面每一条约定，逐关的命令
都在那儿。
