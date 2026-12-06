# 写文章

在 `src/content/blog/` 下新建 `<slug>/`，目录里的 `index.md` 就是文章，
目录名即 URL slug。

> 目录名与 URL 一一对应：`src/content/blog/<slug>/index.md` → `/blog/<slug>`

```markdown
---
title: 文章标题
description: 文章摘要，用于 SEO 和列表页展示
date: 2026-11-23T00:00:00.000Z
tags:
  - Python
draft: false # true 则不进入生产构建
---

正文内容…
```

## 图片

图片放在文章自己的目录里，正文里用相对路径引用：

```markdown
![示意图](./cover.png)
```

Astro 会自动处理它 —— 转成 WebP、加上宽高、文件名带上哈希，产物在
`/_astro/` 下。写在 `src/` 里的图片都会走这条管线；`public/` 里的图片原样
拷贝，不做任何处理。

### 样式

文章里的图片会自动带上圆角、边框和阴影，不用手写任何样式：

```markdown
![示意图](./cover.png)
```

两种写法（Markdown 的 `![]()` 和直接写的 `<img>`）都认。

深色模式下边框会亮一些，阴影也会加重：深色背景上阴影几乎看不见，边框才是
把图片从背景里分出来的那条线。

## 文章模板

`src/content/blog/_template/` 是文章模板 —— 复制它就能开始写：

```bash
cp -r src/content/blog/_template src/content/blog/<slug>
```

模板只有四个 frontmatter 字段和一段空正文，**复制之后不需要删任何东西** ——
把字段填上，正文直接写：

```yaml
title: "" # 文章标题
description: "" # 一句话摘要
date: 2026-12-03T00:00:00.000Z # 发布日期
tags: [] # 标签数组
```

- `date` **留空会变成 1970年1月1日** —— `z.coerce.date()` 把空值当成时间原点。
  模板里放了一个具体日期，照着改成自己的
- 模板里**没有 `draft` 字段** —— 复制出来的文章直接就是发布状态，`pnpm dev`
  里立刻能看到。要把某篇文章暂时藏起来，在它的 frontmatter 里补一行
  `draft: true`（见下面的「草稿」一节）
- 提示框、表格、目录这些正文组件的写法不在模板里 —— 见本文后面的「正文组件」
  与「文章目录（TOC）」两节

### 下划线开头的路径不进集合

路径里**任何一段**以 `_` 开头的文件**不会进入内容集合** —— 既不生成页面，也不进
订阅源、标签页和搜索索引。`src/content.config.ts` 的 glob 模式里有一条否定规则
`**/_*` 负责这件事：

```ts
loader: glob({
  pattern: ["**/*.{md,mdx}", "!**/_*"],
  base: "./src/content/blog",
}),
```

`_template/` 靠这条规则隐身，同一个目录也可以放自己的私有笔记
（`_笔记.md`）。要发布就把下划线去掉。

## frontmatter 字段

schema 定义在 `src/content.config.ts`，用 Zod 校验。

**`blog` 集合**（`src/content/blog/<slug>/index.md`）

| 字段          | 类型                      | 必填 | 用途                                      |
| ------------- | ------------------------- | ---- | ----------------------------------------- |
| `title`       | `string`                  | ✅   | 文章 `<h1>`、列表卡片标题、`<title>`、SEO |
| `description` | `string`                  | ✅   | 列表卡片摘要、`<meta name="description">` |
| `date`        | `date`（`z.coerce.date`） | ✅   | 发布日期，列表与归档的排序依据            |
| `tags`        | `string[]`                | ❌   | 标签页、标签云、卡片上的胶囊              |
| `draft`       | `boolean`                 | ❌   | `true` 时不进入构建产物                   |

**`info` 集合**（`src/content/info/*.mdx`）只有 `title` 和 `description`，都是必填。
目前有 `about.mdx`（关于页）和 `intro.mdx`（首页简介，首页与关于页共用同一份）。

### 日期写法

`z.coerce.date()` 会把多种写法转成 `Date`：

| 写法                         | 解析结果                   |
| ---------------------------- | -------------------------- |
| `"2026-11-29T00:00:00.000Z"` | `2026-11-29T00:00:00.000Z` |
| `"2026-11-29"`               | `2026-11-29T00:00:00.000Z` |
| `"2026-11-29 08:30"`         | `2026-11-29T00:30:00.000Z` |

> 显示时固定按 `Asia/Shanghai` 渲染成「2026年11月29日」。不在这个时区的构建机上，
> frontmatter 里的午夜 UTC 会被显示成前一天 —— 所以统一用 `T00:00:00.000Z`。

### 未定义的字段

schema 里没有的字段**不会导致构建失败，但会被丢弃**，也拿不到：

```yaml
---
title: 文章标题
description: 摘要
date: 2026-11-23T00:00:00.000Z
author: 某某 # ← 不报错，但这个值读不出来
---
```

缺必填字段则会让构建失败：

```
Invalid input: expected string, received undefined
```

### 目前不支持的

以下都是常见需求，但**没有实现**，写了会被丢弃：

- `slug` —— URL 由**目录名**决定，不是 frontmatter 字段
- `pubDatetime` / `updated` / `updatedDate` —— 旧的 AstroPaper 命名已改为 `date`
- `author`、`cover` / `image` / `banner` —— 没有封面图功能
- `series`、`category`、`featured`、`related`
- `canonicalUrl`

要加新字段，需要同时改两处：`src/content.config.ts` 的 schema，以及相应组件里
的 `post.data.<field>` 读取。

## 草稿

`draft: true` 的文章不会出现在生产构建中，也不会进 RSS、站点地图和搜索索引。

过滤逻辑写在各个列表页里（`.filter(post => !post.data.draft)`），**dev 与 build
走的是同一套代码** —— 所以 `pnpm dev` 下草稿同样看不到。

`draft` 是可选字段：不写就等于 `draft: false`，文章直接发布。文章模板
（`_template/`）里没有这一行，复制出来的文章都是发布状态；要临时藏起
一篇，在它的 frontmatter 里补 `draft: true` 即可。

仓库里目前没有草稿文件。要验证这条过滤逻辑，临时在 `src/content/blog/` 下
放一篇 `draft: true` 的文章，`pnpm build` 后确认 `dist/` 里没有它的页面、
订阅源与标签页也没有它的条目，验证完删掉即可。

## 标签

标签页会自动生成：`/tags/` 是标签列表，`/tags/<标签>/` 是该标签下的文章。

## 文章目录（TOC）

文章页的目录浮在正文右侧（视口 ≥ 1280px），随滚动高亮当前章节；
窄屏时改为文章标题下方的折叠块（在「返回博客」按钮之后）。

目录由文章里的 `h2` / `h3` 自动生成，层级结构与正文标题一一对应。
高亮逻辑在 `src/components/TableOfContents.astro` 的脚本里。

「回到顶部」按钮在目录面板的底部 —— 目录是页面上唯一知道读者读到哪儿的
东西，把按钮放在它读完一节时目光所在的位置，比放在页脚更顺手。

## 正文组件

正文里可以用两种专门的组件。

**提示框**用引用块加 `[!类型]` 标记，标记必须写在引用块的第一行：

```markdown
> [!NOTE]
> 提示框的内容。
```

五种类型，标题是中文：

| 标记           | 标题 | 用在哪                 |
| -------------- | ---- | ---------------------- |
| `[!NOTE]`      | 提示 | 需要读者留意的补充说明 |
| `[!TIP]`       | 技巧 | 可以照着做的小窍门     |
| `[!IMPORTANT]` | 重要 | 不看会出问题的地方     |
| `[!WARNING]`   | 警告 | 容易踩的坑             |
| `[!CAUTION]`   | 注意 | 有副作用的操作，慎用   |

五种一起用，整段复制到文章里就能渲染：

```markdown
> [!NOTE]
> 提示用来补充一段话。

> [!TIP]
> 技巧和提示的区别：提示是「你应该知道」，技巧是「你可以这样做」。

> [!IMPORTANT]
> 重要的东西会用同样的青色，但标题更重一些。

> [!WARNING]
> 警告用琥珀色 —— 通常是「这样写能跑，但会在某个边界情况炸掉」。

> [!CAUTION]
> 注意是最后一级：真的会造成不可逆后果的操作。
```

提示框里能放正常的 Markdown 内容 —— 列表、代码块都行：

````markdown
> [!NOTE]
> 提示框里能放正常的 Markdown 内容：
>
> - 列表项
> - 另一个列表项
>
> 也可以放代码：
>
> ```js
> console.log("在提示框里");
> ```
````

**表格**是标准 Markdown 表格，不需要特殊写法。每个表格会被包进一个可横向
滚动的容器，所以宽表格在窄屏上滚动的是表格本身，不会把整页撑出横向滚动条。

```markdown
| 名称 | 说明 |
| ---- | ---- |
| A    | 内容 |
```

列多的时候，窄屏上滚的是表格本身，页面不会横向溢出：

| 站点       | 技术栈   | 部署         | 搜索         | 评论       |
| ---------- | -------- | ------------ | ------------ | ---------- |
| Astro      | Astro 7  | GitHub Pages | Pagefind     | Giscus     |
| Eleventy   | Eleventy | GitHub Pages | Pagefind     | utterances |
| Next.js    | Next.js  | Vercel       | Algolia      | 自建       |
| VuePress   | Vue 3    | Netlify      | Algolia      | Giscus     |
| Docusaurus | React    | GitHub Pages | Algolia      | 自建       |

> 两者都由 Markdown 插件生成：`rehype-callouts` 与
> `src/utils/rehypeTableWrapper.ts`。因为用的是 unified 插件，
> `astro.config.ts` 的 `markdown.processor` 从 Astro 7 默认的 Sätteri
> 换成了 `unified()`（见该文件的注释）。
