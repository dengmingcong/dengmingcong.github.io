# 对外契约：提升站点 SEO 友好度

**特性**：`003-improve-seo` · **日期**：2026-12-04
**相关**：[spec.md](./spec.md) · [plan.md](./plan.md) · [data-model.md](./data-model.md)

本站没有 API。它对外暴露的是**一组页面、一份站点地图、一份订阅源、一组
`<head>` 标签与一份结构化数据**。本文件描述这些「对外形状」的要求 —— 产物里必须
出现什么、必须与什么一致。内部怎么实现不在本文件的范围内。

验证方式见 [quickstart.md](./quickstart.md)。

---

## 1. `<head>` 标签契约

以下每一条都必须在**每一个**可索引页面的产物 HTML 里出现，除非该条明确标注了
例外。属性的写法（`name` 还是 `property`）是契约的一部分 —— 换写法等于换契约。

### 1.1 基础

| 标签 | 值 | 例外 |
|---|---|---|
| `<link rel="canonical">` | 站点绝对地址、无文件扩展名、无尾斜杠 | **404 页面不输出**（见 §1.5） |
| `<title>` | 文章页与列表页为「页面标题 \| 邓明聪」；**首页为「邓明聪 · 个人博客」** | 首页 |
| `<meta name="title">` | 与 `<title>` 完全相同 | 无 |
| `<meta name="description">` | 页面的描述文字，非空 | 无 |
| `<meta name="author">` | `邓明聪` | 无 |
| `<link rel="sitemap">` | `/sitemap-index.xml` | 无 |
| `<link rel="alternate" type="application/rss+xml">` | 订阅源的绝对地址，带 `title` | 无 |

### 1.2 Open Graph

| 标签 | 值 | 例外 |
|---|---|---|
| `og:type` | `website` | **文章页为 `article`** |
| `og:url` | 与 canonical 相同 | 无 |
| `og:title` | 与 `<title>` 相同 | 无 |
| `og:description` | 与 `meta description` 相同 | 无 |
| `og:image` | 默认配图的**绝对地址** | 无 |
| `og:image:alt` | 非空，描述配图内容 | 无 |
| `og:image:type` | `image/jpeg` | 无 |
| `og:image:secure_url` | 默认配图的**绝对地址**（与 `og:image` 相同） | 无 |
| `og:image:width` | `1200` | 无 |
| `og:image:height` | `630` | 无 |
| `og:site_name` | `邓明聪` | 无 |
| `og:locale` | `zh_CN` | 无 |

**文章页额外**：

| 标签 | 值 |
|---|---|
| `article:published_time` | 文章发布日期，ISO 8601 |
| `article:modified_time` | 该文章的最后修改时间：发布日期与最后提交时间中**较晚**的一个（见数据模型 §2.2）；与 `dateModified` 同值 |
| `article:author` | 指向作者主页的绝对地址 |
| `article:tag` | 每个标签一条（可重复） |

### 1.3 Twitter

| 标签 | 值 | 例外 |
|---|---|---|
| `twitter:card` | `summary_large_image` | 无 |
| `twitter:url` | 与 canonical 相同 | 无 |
| `twitter:title` | 与 `<title>` 相同 | 无 |
| `twitter:description` | 与 `meta description` 相同 | 无 |
| `twitter:image` | 默认配图的**绝对地址** | 无 |
| `twitter:image:alt` | 与 `og:image:alt` 相同 | 无 |

**写法约束**：全部用 **`name="twitter:…"`**，不是 `property="twitter:…"`。Twitter/X
的官方标签用 `name`；Facebook 的 Open Graph 用 `property`。两者不通用。

**不输出**：`twitter:site`、`twitter:creator` —— 站点没有 X/Twitter 账号
（`SOCIALS` 里只有 GitHub、邮件、RSS）。

### 1.4 robots

| 标签 | 值 | 例外 |
|---|---|---|
| `meta name="robots"` | `noindex, follow` | **仅 404 页面**。其余页面不输出此标签（即默认允许收录） |

### 1.5 404 页面的例外

| 项 | 期望 |
|---|---|
| `meta name="robots"` | `noindex, follow` |
| `<link rel="canonical">` | **不输出** |
| `og:type` | `website`（**不是** `article`） |
| 结构化数据 | 只有 `WebSite` 与 `Person`，**没有** `BlogPosting` 与 `BreadcrumbList` |

**为什么撤掉 canonical**：canonical 的语义是「这个页面的正身是那个地址」。404 页没有
正身，而现有的实现会给它输出一个指向 `https://dengmingcong.github.io/404` 的
canonical —— 一个**并不存在的地址**。Google 的文档明确警告：canonical 指向别的地址
时，会把该页面的信号归给那个目标页。

**为什么 `noindex` 仍然要加**：GitHub Pages 对不存在的路径返回真实的 404 状态码，
Google 见到 4xx 本来就不会收录，`noindex` 标签严格来说是冗余的。它仍然要加，
因为规格 FR-031 要求「404 页面声明不被收录」且必须**可验证** —— 这条声明得在产物里
看得见才算数。

---

## 2. 结构化数据契约

**每个顶层类型一个** `<script type="application/ld+json">`。非文章页 **2 个**
（`WebSite` + `Person`），文章页 **4 个**（再加 `BlogPosting` + `BreadcrumbList`）。

**硬性要求**：

1. 每个块的内容是**合法 JSON**，可被独立解析（FR-025）。
2. 脚本内容里**不出现 `<` 字符** —— 序列化后 `<` 必须写成 `<`。
   （`<script>` 是 raw text 元素，HTML 实体在其中不会被解码。）
3. 节点里出现的标题、日期、作者、标签、摘要、地址，与页面上**肉眼可见的内容完全
   一致**（FR-026）。
4. 草稿文章的任何可访问页面上不出现文章类节点（FR-027）。
5. 每份数据块的 `@context` 均为 `https://schema.org`。

### 2.1 恒定节点

| `@type` | 必有字段 | `@id` |
|---|---|---|
| `WebSite` | `url`、`name`、`description`、`inLanguage` | `{site}#website` |
| `Person` | `name`、`url`、`email`、`sameAs` | `{site}#person` |

**不输出**：`WebSite.publisher`、`WebSite.potentialAction` —— 前者不在 Google 的
站点名称推荐表里；后者的搜索框结构化数据已于 2024-11-21 全局下线。

### 2.2 文章页节点

| `@type` | 必有字段 | `@id` |
|---|---|---|
| `BlogPosting` | `headline`、`description`、`image`（`ImageObject`，含 `url`/`width`/`height`/`caption`）、`datePublished`、`dateModified`、`author`、`mainEntityOfPage`、`inLanguage`、`keywords`、`isPartOf` | `{page}#article` |
| `BreadcrumbList` | `itemListElement`（三级：首页 → 博客 → 文章） | — |

**`dateModified` 的值**与站点地图的 `lastmod` **完全相同** —— 「发布日期与最后提交
时间中较晚的一个」。两者同源，不允许出现分歧。

**不输出**：`BlogPosting.publisher` —— Google 的文章文档里没有这个属性（它属于旧的
AMP／`NewsArticle` 富媒体要求）。

**面包屑的细则**：`position` 从 1 开始连续；**末级不给 `item`** —— 那是当前页，
地址是隐含的。

### 2.3 交叉引用

| 从 | 到 | 通过 |
|---|---|---|
| `BlogPosting.author` | `Person` | `@id` |
| `BlogPosting.isPartOf` | `WebSite` | `@id` |

被引用的节点**必须出现在同一页面上** —— 不允许只靠 `@id` 指向一个本页不存在的
节点。

---

## 3. 站点地图契约

`dist/sitemap-0.xml`，`<urlset>` 的命名空间只有 `http://www.sitemaps.org/schemas/sitemap/0.9`。

| 规则 | 内容 |
|---|---|
| 收录范围 | 全部可索引页面 |
| 不收录 | 404 页、500 页、草稿文章、非 HTML 资源 |
| `<loc>` 形状 | 站点绝对地址、**无尾斜杠**、无文件扩展名 |
| `<lastmod>` | **只有文章记录有**，值为「该文章的发布日期」与「该文件最后一次 git 提交时间」中较晚的一个；静态页记录**不得**出现该字段 |
| `<changefreq>` / `<priority>` | **不输出**（Google 忽略这两个字段） |

**索引文件** `dist/sitemap-index.xml` 列出 `sitemap-0.xml`。

**`lastmod` 与结构化数据的 `dateModified` MUST 是同一个值**（research.md D11）。
两者来自 `readPostMeta()` 的同一个 `lastModified` 字段 —— 一个搜索引擎若从页面与
站点地图里读到两个不同的「最后修改时间」，会开始不信任这个字段。

**前提**：`lastmod` 依赖 git 历史，因此 CI 必须完整克隆
（`actions/checkout` 的 `fetch-depth: 0`）。浅克隆里 git 会把文件归到构建提交，
那是一个每次部署都变的时间戳 —— 比不写还糟。`readPostMeta()` 会检测这种情况：
若文章的提交落在浅克隆的边界上，退回发布日期并打印告警。

---

## 4. 地址一致性契约

**同一篇文章的地址，在以下四处必须逐字相同**（FR-001 / FR-032）：

| 位置 | 形式 |
|---|---|
| `<link rel="canonical">` | `https://dengmingcong.github.io/blog/<id>` |
| 站点地图 `<loc>` | `https://dengmingcong.github.io/blog/<id>` |
| 结构化数据 `mainEntityOfPage` / 面包屑末级 `item` | `https://dengmingcong.github.io/blog/<id>` |
| 订阅源条目的 `<link>` | `https://dengmingcong.github.io/blog/<id>` |

**尾斜杠不容许出现差异。** `/blog/stoma` 与 `/blog/stoma/` 是两个不同的 URL。

**静态页同理**：首页是 `https://dengmingcong.github.io/`（带斜杠，根路径），
其余是 `https://dengmingcong.github.io/about` 这样不带尾斜杠。

---

## 5. 默认配图契约

| 属性 | 要求 |
|---|---|
| 路径 | `/og-default.jpg`（**路径不变** —— 全站只此一张） |
| 像素尺寸 | 1200 × 630 |
| 文件体积 | ≤ 300 KB |
| 画面内容 | 标题「邓明聪 · 个人博客」+ 副标题「业余产品经理，用 AI 把想法变成自己的产品」；品牌青深色档背景 + favicon 图形标识 |
| 替代文字 | 与站点对自身的描述一致；写入 `og:image:alt` 与 `twitter:image:alt` |
| 旧图 | **不得**残留在仓库里；**不得**有任何产物引用它 |

---

## 6. 长度约束契约

| 字段 | 约束 | 越界时的行为 |
|---|---|---|
| 文章 `title` | 不超过 30 个字符 | **构建期告警，不中断构建**（FR-034） |
| 文章 `description` | 30–80 个字符 | 同上 |
| 文章 `description` 的开头 | 不得以「本文介绍」「这篇文章讲」这类无信息量的引导语开头 | 同上 |

**告警必须能直接定位**：包含文章标识、字段名、当前长度、允许区间（FR-035）。

**长度口径**：按实际显示长度计算，中英文混排按同一口径。

---

## 7. 抓取入口契约

| 入口 | 形式 | 指向 |
|---|---|---|
| `robots.txt` | `Sitemap:` 行 | `https://dengmingcong.github.io/sitemap-index.xml` |
| `<head>` | `<link rel="sitemap">` | `/sitemap-index.xml` |
| `<head>` | `<link rel="alternate" type="application/rss+xml">` | 订阅源的绝对地址 |

`robots.txt` 里声明的文件**必须真实存在**（FR-030）。
