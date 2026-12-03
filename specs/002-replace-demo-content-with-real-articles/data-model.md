# 数据模型：用真实内容替换演示内容

**日期**：2026-12-02 · **对应规格**：[spec.md](./spec.md) · **研究**：[research.md](./research.md)

本站为纯静态博客，无数据库。以下描述构建期与运行期的数据结构，并记录本轮
相对现状的**数据侧变化**。

---

## 变更总览

本轮不新增、不删除任何内容集合，也不改任何 schema。变化集中在**数据的内容**
与**数据的一个读取方式**上：

| 对象 | 现状 | 本轮之后 |
|---|---|---|
| `blog` 集合条目 | 6 篇（5 篇发布 + 1 篇草稿），全部为演示内容 | **0 篇**。集合、schema、加载器全部不变 |
| `info` 集合条目 | `intro.mdx`、`about.mdx`，正文为演示文案 | 两个文件保留，frontmatter 与结构就绪，正文待作者填写 |
| 标签集合 | 4 个（写作 / 随笔 / Astro） | **0 个**。标签由文章推导，文章为空则标签为空 |
| 站点元数据 | `SITE` / `HOME` / `BLOG`，描述为泛化的「技术笔记」 | 描述改写为针对真实作者的文案；新增 `NOT_FOUND` |
| 固定页面文案 | 8 个页面的 title/description，来源分散 | 来源收敛：关于页读 frontmatter，404 读 `NOT_FOUND`，其余沿用既有来源 |
| `TagCloud` 取数 | 不过滤草稿 | 过滤草稿（修缺陷） |

---

## 内容集合

### `blog`（结构不变，实例清空）

**位置**：`src/content/blog/<slug>.md`（或 `<slug>.mdx`）
**加载器**：`glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' })`

**前置元数据 Schema**（Zod，`src/content.config.ts`）：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 文章标题，出现在列表、详情页、RSS、OG 图 |
| `description` | `string` | 是 | 摘要，用于列表副标题、`<meta name="description">`、RSS |
| `date` | `z.coerce.date()` | 是 | 发布日期。列表、归档、上一篇／下一篇的唯一排序依据 |
| `draft` | `boolean` | 否 | `true` 时不进入生产构建 |
| `tags` | `string[]` | 否 | 标签，驱动 `/tags` 与 `/tags/<tag>` |

**本轮不变**：

- Schema 一个字段都不改（FR-002 / FR-003 约束的是**内容的真实性**，
  不是字段的形状）。
- `id` 由 glob loader 按文件相对路径生成，URL 由 `src/pages/blog/[...id].astro`
  的 `params: { id: post.id }` 决定，形如 `/blog/<slug>`（无结尾斜杠，
  `astro.config.ts` 的 `trailingSlash: "never"` + `build.format: "file"`）。
- 排序一律 `date` 降序。

**本轮变化**：

- 6 个演示文件全部删除（FR-001）。集合变空。
- **空集合是合法状态**（实测：`src/content/blog/` 为空时 `pnpm build`
  成功，产出 6 个页面 —— 首页、博客列表、归档、标签、关于、404）。
- 删除后 `dist/` 中不再有 `blog/<slug>.html`；旧 URL 落到 `dist/404.html`
  （FR-014，无重定向，见 research.md 决策 9）。

**文章实体的字段取值要求**（FR-002 / FR-003）——下一轮写文章时适用：

| 字段 | 取值要求 | 校验方式 |
|---|---|---|
| `title` | 真实标题。不出现「示例」「测试」「占位」「备忘」等词 | 人工核对 + 关键词扫描 |
| `description` | 必须与正文实际讲的内容一致。不得与正文无关 | 人工核对 |
| `date` | 真实发布日期。`T00:00:00.000Z`（`Asia/Shanghai` 时区下才不会被渲染成前一天） | `z.coerce.date()` + `formatDate` |
| `draft` | 未完成时置 `true`。生产构建排除，dev 与 build 均不显示（偏差，见下） | `dist/` 检查 |
| `tags` | 真实主题词。同一主题在全站用同一个写法（否则会分裂成两个标签） | 标签页核对 |

---

### `info`（结构不变，正文待填）

**位置**：`src/content/info/<id>.mdx`
**加载器**：`glob({ pattern: '**/*.{md,mdx}', base: './src/content/info' })`

**前置元数据 Schema**（Zod）：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `title` | `string` | 是 | 页面标题 |
| `description` | `string` | 是 | 页面描述。**`about` 的这一项在本轮起直接驱动页面的 `<meta name="description">`** |

**两个实例**：

| id | 用途 | 消费方 | 本轮状态 |
|---|---|---|---|
| `intro` | 首页与关于页共用的简短介绍 | `src/components/Intro.astro` | frontmatter 就绪；正文待作者填写；文件内含一段仅源码可见的 MDX 写作提示 |
| `about` | 关于页正文 | `src/pages/about.astro` | frontmatter 就绪；正文待作者填写；`description` 改为驱动页面元描述 |

**渲染关系**：

```text
src/content/info/intro.mdx
        │
        └── src/components/Intro.astro ──┬── src/pages/index.astro  （首页）
                                          └── src/pages/about.astro  （关于页）

src/content/info/about.mdx
        │
        └── src/pages/about.astro ──► <Content />  （正文）
                             └──► about.data.description  （页面 <meta name="description">）
```

`about` 的 `description` 从「无人读取的冗余字段」变成「页面元描述的来源」，
这是本轮唯一一处**字段语义**的变化（research.md 决策 8.2）。

**缺失时的行为**（本轮变化）：

| 情况 | 现状 | 本轮之后 |
|---|---|---|
| `intro.mdx` 缺失 | `throw new Error(...)` → 整站构建失败 | 不渲染简介块，页面其余部分正常（FR-011 的 Edge Cases「简介缺失」） |
| `about.mdx` 缺失 | `throw new Error(...)` → 整站构建失败 | 不渲染正文块，页面其余部分正常 |

---

## 派生数据

这些不是存储的数据，是构建期从 `blog` 集合推导出来的。它们**随文章集合一起
变空**，这是本轮渲染行为要处理的核心。

| 派生量 | 推导方式 | 消费方 | 0 篇时的值 |
|---|---|---|---|
| 首页最近文章 | `getCollection("blog")` → 过滤草稿 → `date` 降序 → 取前 `SITE.NUM_POSTS_ON_HOMEPAGE` 条 | `src/pages/index.astro` | 空数组 |
| 博客列表 | 同上，不截断 | `src/pages/blog/index.astro` | 空数组 |
| 年份分组 | 按 `date.getFullYear()` 分组，各组计数 = 组内文章数 | `src/pages/archives/index.astro` | `{}` → 无分组 |
| 标签集合 | 所有文章 `tags` 的并集，去重后排序 | `src/pages/tags/index.astro`、`src/components/TagCloud.astro`、`src/pages/tags/[...id].astro` | 空集合 |
| 标签路由 | 每个标签生成一条 `/tags/<tag>` | `src/pages/tags/[...id].astro` 的 `getStaticPaths` | 0 条 → 不生成任何标签页 |
| 文章路由 | 每篇发布文章生成一条 `/blog/<slug>` | `src/pages/blog/[...id].astro` 的 `getStaticPaths` | 0 条 → 不生成任何文章页 |
| 上下篇导航 | 在按 `date` 降序的数组中取相邻项 | `src/pages/blog/[...id].astro`、`src/components/PostNavigation.astro` | 无文章页，故不触发 |
| 订阅源条目 | 同首页最近文章（全部，不截断） | `src/pages/rss.xml.js` | 空数组 |

### 0 篇时的渲染规则

**没有内容的小节不渲染**（research.md 决策 3）。逐页落到实现上：

| 页面 | 0 篇时的可见内容 | 实现 |
|---|---|---|
| `/` | 导航 + 简介 + 页脚。**无「最近文章」标题、无空列表** | `posts.length > 0` 才渲染「最近文章」整个 section |
| `/blog` | 导航 + 返回链接 + 页脚。列表容器为空 `<ul>`，页面上不可见 | 无需改动 |
| `/archives` | 导航 + 返回链接 + 页脚。无年份分组 | 无需改动（既有行为已符合） |
| `/tags` | 导航 + 返回链接 + 页脚。**无「共 0 个标签」这一行** | 计数行仅在 `tags.length > 0` 时渲染 |
| `/about` | 导航 + 简介 + 关于页正文 + 页脚 | 无需改动 |
| `/404` | 导航 + 「404：页面不存在」+ 「回到首页」 | 无需改动 |

**订阅源**：0 条目时仍产出合法 RSS（实测 —— `<channel>` 存在，`<item>` 为 0 个，
`@astrojs/rss` 不报错）。满足规格 Edge Cases「订阅源为空」。

---

## 站点元数据

**位置**：`src/consts.ts`

### `SITE`（站点身份）

| 字段 | 类型 | 本轮变化 |
|---|---|---|
| `TITLE` | `string` | 不变（「邓明聪」） |
| `DESCRIPTION` | `string` | **改写**。FR-006：不得沿用泛化的「技术笔记」 |
| `EMAIL` | `string` | 不变 |
| `NUM_POSTS_ON_HOMEPAGE` | `number` | 不变（5）。首页「最近文章」区取数的上限 |
| `NUM_PROJECTS_ON_HOMEPAGE` | `number` | **不变**。无人读取的死字段，本次不删（research.md 决策 11） |

### `HOME` / `BLOG` / `NOT_FOUND`

| 导出 | 类型 | 消费方 | 本轮变化 |
|---|---|---|---|
| `HOME` | `Metadata` | `src/pages/index.astro` | `DESCRIPTION` **改写** |
| `BLOG` | `Metadata` | `src/pages/blog/index.astro` | `DESCRIPTION` **改写** |
| `NOT_FOUND` | `Metadata` | `src/pages/404.astro` | **新增**。404 页此前借用 `SITE.DESCRIPTION`，与页面实际内容不符（FR-012） |

`Metadata` 类型（`src/types.ts`）为 `{ TITLE: string; DESCRIPTION: string }`，
不需扩展。

---

## 固定页面文案

**实体**：页面 title / description 一对一对应一个固定页面（规格 Key Entities
「页面文案」）。

**来源归属表**（本轮收敛后）：

| 页面 | title | description | 来源 |
|---|---|---|---|
| `/` | `HOME.TITLE` | `HOME.DESCRIPTION` | `src/consts.ts` |
| `/blog` | `BLOG.TITLE` | `BLOG.DESCRIPTION` | `src/consts.ts` |
| `/archives` | `"归档"` | `"所有文章，按年份分组。"` | `src/pages/archives/index.astro` 硬编码 |
| `/tags` | `"标签"` | `"全站使用过的所有标签。"` | `src/pages/tags/index.astro` 硬编码 |
| `/tags/<tag>` | `` `标签：${tag}` `` | `` `标签为「${tag}」的文章。` `` | 模板生成 |
| `/about` | `"关于"` | `about.data.description` | **`src/content/info/about.mdx` 的 frontmatter**（本轮改变来源） |
| `/404` | `NOT_FOUND.TITLE` | `NOT_FOUND.DESCRIPTION` | **`src/consts.ts`**（本轮新增） |
| `/blog/<slug>` | `post.data.title` | `post.data.description` | 文章 frontmatter |

**取值约束**（FR-011 / FR-012 / FR-016）：

- 不出现「示例」「测试」「占位」「待补充」等描述站点状态的措辞。
- 描述必须与该页实际内容一致。
- 中文；专有名词（GitHub、RSS、Astro、Python、Markdown）保留英文原拼写。

**`<title>` 的拼装**：`src/layouts/Layout.astro` 统一拼成 `` `${title} | ${SITE.TITLE}` ``。
因此 `/` 的浏览器标题是「首页 | 邓明聪」，`/404` 的是「404 | 邓明聪」。

---

## 实体的状态与迁移

### 文章

```text
              写入文件 + draft: true
                    │
                    ▼
              ┌───────────┐
              │  草稿态   │ ── 列表 / 归档 / 标签 / RSS / 搜索索引均不出现
              └───────────┘
                    │ 去掉 draft: true
                    ▼
              ┌───────────┐
              │  发布态   │ ── 生成 /blog/<slug>，进 RSS、标签、归档、搜索索引
              └───────────┘
```

**本轮的实际迁移**：6 篇演示文章**直接进入「已删除」态**（不经过草稿态 ——
它们是演示文件，不是未完成的真实文章）。不保留任何过渡副本。

**删除后的可访问性**：旧 URL → 404 页（FR-014）。无重定向（规格 Assumptions）。

### 标签

```text
  文章.tags ──并集──► 标签集合 ──► 标签云 / 标签页 / 标签路由
```

标签**没有独立实体文件**，完全由文章的 `tags` 字段推导。因此：

- 删除文章 → 标签自动消失，不需要单独清理。
- 标签的**写法**必须统一：两篇文章若一个写「Python」一个写「python」，
  会被算成两个标签。这是文章写作时的约定，不是数据结构能约束的。

### 简介与关于页

```text
  intro.mdx ──► Intro.astro ──► 首页 + 关于页
  about.mdx ──► about.astro ──► 关于页正文 + 关于页元描述
```

**本轮的迁移**：两者都处在「文件在、内容待填」的状态。文件的存在保证构建
始终是绿的（这正是决策 9 要修掉的那个 `throw` 的反面 —— 与其让缺失导致
构建失败，不如让内容缺失只影响那一块）。

---

## 校验规则汇总

| 规则 | 来源 | 校验时机 |
|---|---|---|
| `title` / `description` 必填且为字符串 | `z.string()` | `astro check` / 构建时 |
| `date` 可被强制转换为 Date | `z.coerce.date()` | 构建时 |
| `draft` 可选布尔 | `z.boolean().optional()` | 构建时 |
| `tags` 可选字符串数组 | `z.array(z.string()).optional()` | 构建时 |
| `info` 集合只有 `title` / `description`，均必填 | `z.object({...})` | 构建时 |
| 文章内容真实、无演示措辞 | FR-001 / FR-002 / FR-011 | 人工核对 + 关键词扫描（quickstart 第四关） |
| `description` 与正文一致 | FR-003 | 人工核对 |
| 摘要与正文一致 | FR-003 | 人工核对 |
| 标签写法统一 | 数据一致性 | 标签页人工核对 |
| 固定页面描述与页面实际内容一致 | FR-012 | 逐页核对（quickstart 第三关） |
| 草稿不进生产产物 | FR-013 | `dist/` 检查（quickstart 第六关） |
| 旧 URL 落 404 | FR-014 | 产物检查 |
| 站点可静态构建 | FR-015 | `pnpm build` |
| 中文界面 + 英文专有名词 | FR-016 | 人工核对 |
