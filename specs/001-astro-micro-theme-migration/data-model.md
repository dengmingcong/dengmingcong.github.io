# 数据模型：整体改用 Astro Micro 主题

**日期**：2026-11-28 · **对应规格**：[spec.md](./spec.md) · **研究**：[research.md](./research.md)

本站为纯静态博客，无数据库。以下描述构建期与运行期的数据结构。

---

## 内容集合

### `blog`（唯一的集合）

**位置**：`src/content/blog/<slug>/index.md`（或 `index.mdx`）
**加载器**：`glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' })`

**前置元数据 Schema**（Zod）：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 文章标题，出现在列表、详情页、RSS、OG 图 |
| `description` | `string` | 是 | 摘要，用于列表副标题、`<meta name="description">`、RSS |
| `date` | `z.coerce.date()` | 是 | 发布日期。**取代 AstroPaper 的 `pubDatetime`** |
| `draft` | `boolean` | 否 | `true` 时不进入生产构建 |
| `tags` | `string[]` | 否 | 标签，驱动 `/tags/` 与 `/tags/<tag>/` |

**从 AstroPaper 移除的字段**：

| 字段 | 移除原因 |
|---|---|
| `pubDatetime` | 改名为 `date`（FR-002） |
| `featured` | 仅 AstroPaper 首页的「精选文章」区使用 |
| `ogImage` | 配合动态 OG 图生成；两者一并放弃（FR-005） |

**标识与唯一性**：集合条目 `id` 由 glob loader 依据文件相对路径生成，
形如 `hello-world/index`。URL 由路由 `[...id]` + `params: { id: post.id }` 生成，
catch-all 会吞掉末尾的 `index` 段，最终 URL 为 `/blog/hello-world/`。

**排序**：一律按 `date` 降序（`b.data.date.valueOf() - a.data.date.valueOf()`）。
列表页、标签页、归档页、上一篇／下一篇导航共用此排序。

**生命周期**：
- `draft: true` → 在 `getStaticPaths` 中被过滤，不生成路由，不进 RSS，不进搜索索引
- `draft` 缺省或 `false` → 正常发布
- `date` 位于未来的文章 → **不做额外过滤**（AstroPaper 有此逻辑，Micro 没有；
  按 FR-005 只保留 Micro 原生行为）

---

### `projects`（已移除）

Astro Micro 原生带一个 `projects` 集合。按 FR-027 本次**不启用** ——
`src/content.config.ts` 只导出 `blog`，且 Micro 的首页原本会读取 `projects`，
该读取逻辑需相应删除。

---

## 路由

| 路径 | 文件 | 生成方式 |
|---|---|---|
| `/` | `src/pages/index.astro` | 静态 |
| `/blog/` | `src/pages/blog/index.astro` | 静态（按年份分组） |
| `/blog/<slug>/` | `src/pages/blog/[...id].astro` | `getStaticPaths`，每篇文章一条 |
| `/tags/` | `src/pages/tags/index.astro` | 静态 |
| `/tags/<tag>/` | `src/pages/tags/[...id].astro` | `getStaticPaths`，每个唯一标签一条 |
| `/archives/` | `src/pages/archives/index.astro` | 静态（**新写**，见 research.md 决策 7） |
| `/about/` | `src/pages/about.astro` | 静态，读取 `src/content/info/about.mdx` |
| `/404` | `src/pages/404.astro` | 静态 |
| `/rss.xml` | `src/pages/rss.xml.js` | 静态 |
| `/robots.txt` | `src/pages/robots.txt.ts` | 静态 |

**搜索**：不设独立页面。顶栏的搜索图标是按钮，弹开 Pagefind 搜索框
（Pagefind 索引为构建期生成）。见 T004 的实现说明。

**移除的路由**：`/posts/*`、`/archives` 之外的 AstroPaper 全部路由
（`/tags/<tag>` 保持，`/posts/` 变为 `/blog/`）。

**URL 契约**（FR-008）：文章 URL 为 `/blog/<slug>/`。旧 `/posts/<slug>/`
**不提供重定向** —— 站点尚未对外发布，按新项目对待。

---

## 页面级数据结构

### 站点常量（`src/consts.ts`）

```ts
SITE: {
  TITLE: string;         // 顶栏标题与页脚
  DESCRIPTION: string;   // meta description、RSS
  EMAIL: string;         // 页脚邮件图标
  NUM_POSTS_ON_HOMEPAGE: number;
}

HOME:  { TITLE: string; DESCRIPTION: string }
BLOG:  { TITLE: string; DESCRIPTION: string }

SOCIALS: Array<{ NAME: string; HREF: string }>
```

> Micro 的 `SOCIALS` 是「名称 + 链接」的扁平数组，由 `Footer.astro` 渲染为图标。
> 页脚图标需改为 flo-bit 的造型（FR-040），因此需为每个平台维护一份
> SVG 路径映射 —— 见 [contracts/ui-contract.md](./contracts/ui-contract.md)。

### 导航栏目

导航项由「显示文案 + 目标路径 + 是否图标 + 高亮匹配规则」定义：

| 标识 | 文案 | 路径 | 形式 | 高亮条件 |
|---|---|---|---|---|
| `blog` | 博客 | `/blog/` | 文字 | 当前路径以 `/blog` 开头（含文章详情页） |
| `tags` | 标签 | `/tags/` | 文字 | 当前路径以 `/tags` 开头 |
| `about` | 关于 | `/about/` | 文字 | 当前路径以 `/about` 开头 |
| `archive` | 归档 | `/archives/` | 文字 | 当前路径以 `/archives` 开头 |

搜索为弹窗触发器（无独立页面），故不存在 `search` 栏目标识。
主题切换是顶栏的一个按钮（`#theme-toggle`），也不是栏目。

> 界面已汉化，上表的「文案」列是**实际渲染出来的中文**。标识（`blog` /
> `tags` / `about` / `archive`）与路径保持英文不变 —— 它们是代码里的键，
> 不是给读者看的。

**高亮规则**：每个栏目定义一个「路径前缀」。文章详情页 `/blog/<slug>/`
必须让 `blog` 高亮（FR-023），故匹配用前缀而非精确相等。

**无 Projects 项**（FR-027）。

---

## 目录（TOC）数据结构

**来源**：Astro 的 `render(post)` 返回 `headings`，每项为
`{ depth: number; slug: string; text: string }`。

**树化**：按 `depth` 构建两级树 —— `depth === 2` 为顶层，其余挂到
`depth - 1` 的父节点下（沿用 Micro 的 `buildToc` 逻辑）。

**目录条目**：

| 字段 | 类型 | 说明 |
|---|---|---|
| `text` | `string` | 标题文本 |
| `slug` | `string` | 锚点 id |
| `depth` | `number` | 2 或 3 |
| `subheadings` | `目录条目[]` | 三级标题子项 |
| `isActive` | `boolean` | 运行时状态（滚动高亮） |

**渲染条件**：`headings.length > 0` 才渲染目录（FR-034）。

**运行时状态**（客户端）：
- `activeSlug: string` —— 当前所在章节的锚点
- 高亮切换由 `IntersectionObserver` 驱动，观察所有 `h2[id]` / `h3[id]`
- 高亮项移出可视区域时，目录容器 `scrollTop` 跟随（FR-032）

---

## 字体资源

| 资源 | 用途 | 加载方式 | 体积 |
|---|---|---|---|
| Geist Sans | 正文西文 | `@fontsource/geist-sans`，浏览器加载 | latin 子集 ~33KB/字重 |
| Geist Mono | 代码块 | `@fontsource/geist-mono`，浏览器加载 | latin 子集 ~10KB/字重 |
| Geist Sans Italic | 英文斜体（FR-051） | 带 `unicode-range` 的独立 `@font-face` | ~35KB |
| Noto Sans SC | 正文中文 | 系统字体优先（PingFang / 微软雅黑），webfont 兜底 | 见下 |
| Noto Sans SC | **构建期 OG 图** | Astro `fonts` API → `fontData` + `experimental_getFontFileURL()` | 1.1MB，**仅构建期** |

**关键约束**：中文字体的 webfont 文件**不得被浏览器下载**。
当前项目 `dist/index.html` 中无 `<Font>` 标签，1.1MB 文件只被 OG 端点读取 ——
替换主题时必须保持这一性质，不得在 `<head>` 中加入 `<Font cssVariable="--font-noto-sans-sc" />`。

**字体栈**：

```css
--font-sans: "Geist", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
--font-mono: "Geist Mono", "Noto Sans Mono CJK SC", ui-monospace, monospace;
```

顺序不可颠倒 —— `font-family` 逐字符匹配，西文在前才能让西文字体接管拉丁字形。

---

## 主题状态

两态：`light` / `dark`。

| 机制 | 说明 |
|---|---|
| `<html class="dark">` | Dark 变体的匹配锚点（Tailwind 4 `@custom-variant dark (&:is(.dark *))`） |
| `localStorage` | 持久化用户选择 |
| `matchMedia('(prefers-color-scheme: dark)')` | 读者尚未手动选择前跟随系统 |
| 内联脚本 | 在首次渲染前应用，避免 FOUC |

Micro 的 `Footer.astro` 提供 light / dark / system 三个按钮；
AstroPaper 是顶栏一个切换按钮。本站按 flo-bit 的做法收成顶栏的
**单个**按钮：点击在浅色 / 深色之间切换，太阳 / 月亮两个图标由 CSS 按
`dark` 类决定显示哪一个。读者手动选择之前跟随系统偏好。

---

## 数据流

```text
src/content/blog/<slug>/index.md
        │  glob loader
        ▼
  CollectionEntry<"blog">
        │  filter(draft) + sort(date desc)
        ├──────────────► getStaticPaths() → /blog/<slug>/ 静态页
        ├──────────────► /blog/ 列表页（按年分组）
        ├──────────────► /tags/ 与 /tags/<tag>/ 页面
        ├──────────────► /archives/ 归档页（新增）
        ├──────────────► rss.xml
        └──────────────► pagefind 索引（构建后 `pagefind --site dist`）
```
