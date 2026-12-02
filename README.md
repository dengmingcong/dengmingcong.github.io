# dengmingcong.github.io

个人博客，基于 [Astro](https://astro.build/) + [Astro Micro](https://github.com/trevortylerlee/astro-micro) 主题构建，部署在 GitHub Pages。

站点地址：<https://dengmingcong.github.io>

## 技术栈

| 能力     | 实现                                                                |
| -------- | ------------------------------------------------------------------- |
| 框架     | Astro 7（静态输出，无服务端）                                       |
| 主题     | [Astro Micro](https://github.com/trevortylerlee/astro-micro)（MIT） |
| 样式     | Tailwind CSS 4                                                      |
| 内容     | Markdown / MDX + Content Collections（Zod schema 校验）             |
| 代码高亮 | Shiki（`css-variables` 主题，明暗双模式）                           |
| 全文搜索 | [Pagefind](https://pagefind.app/)（构建时生成静态索引）             |
| 评论     | [Giscus](https://giscus.app/)（基于 GitHub Discussions）            |
| 订阅     | RSS                                                                 |
| 站点地图 | `@astrojs/sitemap`                                                  |
| 部署     | GitHub Actions（`withastro/action`）                                |
| 界面语言 | 中文（无 i18n 层，文案写在组件里或 `src/consts.ts`）                |
| 内容语言 | 中文                                                                |

## 本地开发

需要 Node.js >= 22.23.4（推荐 24 LTS）。

```bash
nvm install 24 && nvm use 24
corepack enable        # 启用 pnpm
pnpm install
pnpm dev               # http://localhost:4321
```

### 常用命令

```bash
pnpm dev            # 启动开发服务器
pnpm build          # 类型检查 + 构建 + 生成搜索索引
pnpm preview        # 本地预览构建产物
pnpm lint           # ESLint
pnpm format         # Prettier 格式化
```

> **注意**：搜索索引只在 `pnpm build` 之后生成，`pnpm dev` 下搜索不可用。
> 想在开发环境测试搜索，请运行 `pnpm build && pnpm preview`。

## 目录结构

```
src/
├── components/       # UI 组件
├── consts.ts         # ← 站点配置主入口（SITE / HOME / BLOG / SOCIALS）
├── content/
│   ├── blog/         # 文章，一篇一个 .md 文件（文件名即 slug）
│   └── info/         # 独立页面（about.mdx / intro.mdx）
├── content.config.ts # 内容集合 schema
├── layouts/          # 页面布局（Layout / PostLayout）
├── lib/utils.ts      # 工具函数（cn / formatDate / readingTime）
├── pages/            # 路由
├── styles/           # 全局样式与字体变量
└── types/            # 类型定义
```

路径别名 `@/*` → `./src/*`。

## 站点配置

绝大多数配置集中在 `src/consts.ts`：

```ts
export const SITE: Site = {
  TITLE: "邓明聪",
  DESCRIPTION: "关于 Python、自动化测试与工程实践的技术笔记。",
  EMAIL: "mc.deng@outlook.com",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3, // 残留：projects 集合已移除，此项无人读取
};

export const SOCIALS: Socials = [
  { NAME: "GitHub", HREF: "https://github.com/dengmingcong" },
  { NAME: "Email", LABEL: "邮件", HREF: "mailto:mc.deng@outlook.com" },
  { NAME: "RSS", HREF: "/rss.xml" },
];
```

`SOCIALS` 的 `NAME` 是机器键 —— 它决定用哪个图标，不直接展示给读者；
`LABEL` 是链接的可访问名，只有英文名不是我们想说的那个词时才需要
（目前只有 `Email` → `邮件`）。

其余构建相关配置在 `astro.config.ts`（Tailwind、MDX、sitemap、Shiki）。

## 界面语言

界面与文章都是**中文**，没有 i18n 层 —— 文案写在各个 `.astro` 文件里，
页面的标题与描述则集中在 `src/consts.ts` 的 `SITE` / `HOME` / `BLOG`。

- 专有名词保留英文：GitHub、RSS、Astro、Python、Markdown 等
- URL 路径保留英文：`/blog/` `/tags/` `/about/` `/archives/`
- `<html lang="zh-CN">`，RSS 的 `<language>` 是 `zh-cn`，Giscus 的 `data-lang` 是 `zh-CN`
- 日期显示为 `2026年11月23日`，时区固定为 `Asia/Shanghai`（`Asia/Shanghai` 之外
  的构建机上，frontmatter 的午夜 UTC 会被显示成前一天）
- 阅读时长按**汉字数**估算（约 400 字/分钟），英文按词数算（约 200 词/分钟）——
  中文没有空格，按词数分词只会得出「1 分钟」
- 搜索弹窗的 31 条文案在 `src/components/PageFind.astro` 的 `translations` 里；
  搜索词用「」包住，中文与西文都能读通

## 写文章

在 `src/content/blog/` 下新建 `<slug>.md` 或 `<slug>.mdx`，文件名即 URL slug。

> 文件名与 URL 一一对应：`src/content/blog/hello-world.md` → `/blog/hello-world/`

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

### frontmatter 字段

schema 定义在 `src/content.config.ts`，用 Zod 校验。

**`blog` 集合**（`src/content/blog/<slug>.md`）

| 字段          | 类型                      | 必填 | 用途                                      |
| ------------- | ------------------------- | ---- | ----------------------------------------- |
| `title`       | `string`                  | ✅   | 文章 `<h1>`、列表卡片标题、`<title>`、SEO |
| `description` | `string`                  | ✅   | 列表卡片摘要、`<meta name="description">` |
| `date`        | `date`（`z.coerce.date`） | ✅   | 发布日期，列表与归档的排序依据            |
| `tags`        | `string[]`                | ❌   | 标签页、标签云、卡片上的胶囊              |
| `draft`       | `boolean`                 | ❌   | `true` 时不进入构建产物                   |

**`info` 集合**（`src/content/info/*.mdx`）只有 `title` 和 `description`，都是必填。
目前有 `about.mdx`（关于页）和 `intro.mdx`（首页简介，首页与关于页共用同一份）。

#### 日期写法

`z.coerce.date()` 会把多种写法转成 `Date`：

| 写法                         | 解析结果                   |
| ---------------------------- | -------------------------- |
| `"2026-11-29T00:00:00.000Z"` | `2026-11-29T00:00:00.000Z` |
| `"2026-11-29"`               | `2026-11-29T00:00:00.000Z` |
| `"2026-11-29 08:30"`         | `2026-11-29T00:30:00.000Z` |

> 显示时固定按 `Asia/Shanghai` 渲染成「2026年11月29日」。不在这个时区的构建机上，
> frontmatter 里的午夜 UTC 会被显示成前一天 —— 所以统一用 `T00:00:00.000Z`。

#### 未定义的字段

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

#### 目前不支持的

以下都是常见需求，但**没有实现**，写了会被丢弃：

- `slug` —— URL 由**目录名**决定，不是 frontmatter 字段
- `pubDatetime` / `updated` / `updatedDate` —— 旧的 AstroPaper 命名已改为 `date`
- `author`、`cover` / `image` / `banner` —— 没有封面图功能
- `series`、`category`、`featured`、`related`
- `canonicalUrl`

要加新字段，需要同时改两处：`src/content.config.ts` 的 schema，以及相应组件里
的 `post.data.<field>` 读取。

### 草稿

`draft: true` 的文章不会出现在生产构建中，也不会进 RSS、站点地图和搜索索引。

过滤逻辑写在各个列表页里（`.filter(post => !post.data.draft)`），**dev 与 build
走的是同一套代码** —— 所以 `pnpm dev` 下草稿同样看不到。仓库里的
`draft-example` 就是用来验证这条过滤逻辑的。

### 标签

标签页会自动生成：`/tags/` 是标签列表，`/tags/<标签>/` 是该标签下的文章。

### 文章目录（TOC）

文章页的目录浮在正文右侧（视口 ≥ 1280px），随滚动高亮当前章节；
窄屏时改为文章标题下方的折叠块（在「返回博客」按钮之后）。

目录由文章里的 `h2` / `h3` 自动生成，层级结构与正文标题一一对应。
高亮逻辑在 `src/components/TableOfContents.astro` 的脚本里。

「回到顶部」按钮在目录面板的底部 —— 目录是页面上唯一知道读者读到哪儿的
东西，把按钮放在它读完一节时目光所在的位置，比放在页脚更顺手。

### 正文组件

正文里可以用两种专门的组件。完整示例见
[正文组件示例：提示框与表格](/blog/body-components-example/)。

**提示框**用引用块加 `[!类型]` 标记：

```markdown
> [!NOTE]
> 提示框的内容。
```

五种类型，标题是中文：

| 标记           | 标题 |
| -------------- | ---- |
| `[!NOTE]`      | 提示 |
| `[!TIP]`       | 技巧 |
| `[!IMPORTANT]` | 重要 |
| `[!WARNING]`   | 警告 |
| `[!CAUTION]`   | 注意 |

**表格**是标准 Markdown 表格，不需要特殊写法。每个表格会被包进一个可横向
滚动的容器，所以宽表格在窄屏上滚动的是表格本身，不会把整页撑出横向滚动条。

> 两者都由 Markdown 插件生成：`rehype-callouts` 与
> `src/utils/rehypeTableWrapper.ts`。因为用的是 unified 插件，
> `astro.config.ts` 的 `markdown.processor` 从 Astro 7 默认的 Sätteri
> 换成了 `unified()`（见该文件的注释）。

## 明暗主题

- 两态：浅色 / 深色，顶栏**单个**按钮切换（太阳 / 月亮两个图标，由 CSS 按 `dark` 类切换）
- 读者手动选择之前跟随系统偏好，选择之后以选择为准（存在 `localStorage`）
- 选择存入 `localStorage`
- 主题在首次渲染前通过内联脚本应用，避免闪烁
- 配色在 `src/styles/global.css` 中调整（Tailwind 4 的 `@theme` 与 `@layer`）

## 字体

| 用途     | 字体               | 来源                                                   |
| -------- | ------------------ | ------------------------------------------------------ |
| 西文正文 | Inter Variable     | webfont（`@fontsource-variable/inter`）                |
| 代码     | Fira Code Variable | webfont（`@fontsource-variable/fira-code`）            |
| 中文正文 | Noto Sans SC       | webfont（`@fontsource/noto-sans-sc`），400 / 500 / 600 |

三款都是 Google 开源字体，**全部自托管**，不走第三方 CDN。

字体栈里**没有本机 CJK 字体**（PingFang SC / 微软雅黑 / Hiragino 都不在）。
Noto Sans SC 覆盖整个 CJK 统一表意文字区，回退只会在 webfont 真的缺字时才触发
—— 段落中途换字体会比重字更糟。

字体变量定义在 `src/styles/global.css` 的 `@theme` 块。

> `font-family` 逐字符匹配，**西文必须排在中文前面**，否则中文字体的拉丁字形
> 会吞掉全部英文。族名要写实际注册的名字 —— `@fontsource-variable/inter`
> 注册的是 `'Inter Variable'`，写成 `"Inter"` 会静默失效。

### 英文斜体

Inter Variable 自带 `font-style: italic` 的字体文件（`wght-italic.css`），
`unicode-range` 天然限定在拉丁区段，**汉字永远匹配不到斜体 face**。

```css
body {
  font-synthesis-style: none;
}
```

这条全局设置会阻止浏览器把汉字合成倾斜（假斜体）。栈里每个字体都是 webfont，
没有回退 face，所以真斜体不受影响 —— 实测关闭合成前后英文斜体区逐像素一致。

### 体积

`@fontsource/noto-sans-sc` 把中文拆成约 120 个**按使用频率排序**的分片，
每个分片带 `unicode-range`，浏览器只下载当前页面真正用到的分片。

实测首屏下载（headless Chrome 的 `performance.getEntriesByType('resource')`，
每次清缓存）：

| 页面                             | 字体合计 | 中文 400 / 500 / 600 |
| -------------------------------- | -------- | -------------------- |
| `/tags/`                         | 512KB    | 182 / — / 114        |
| `/about/`                        | 585KB    | 244 / — / 154        |
| `/blog/`                         | 671KB    | 368 / — / 86         |
| `/`                              | 699KB    | 368 / — / 114        |
| `/archives/`                     | 705KB    | 368 / — / 119        |
| `/blog/markdown-vs-mdx/`         | 926KB    | 274 / 275 / 277      |
| `/blog/hello-world/`             | 970KB    | 336 / 277 / 277      |
| `/blog/cjk-typography-test/`     | 1116KB   | 528 / 344 / 244      |
| `/blog/article-structure-guide/` | 1226KB   | 528 / 358 / 340      |

> 下载量**随站内汉字数量线性增长**（最重的一篇用到 367 个不同汉字）。
> 验收命令见 `specs/.../quickstart.md` 第七关。
>
> 这张表是**界面汉化之后**重测的。改之前 `/about/` 只有 47KB —— 那时它还是
> 英文，汉字几乎为零。
>
> 上表测于顶栏导航还是 500 字重时。导航改回 400 后，500 字面只剩标签胶囊与
> 折叠目录标题两处使用，上表的数字会**略微下降** —— 需要精确数字时重测一遍。

### 字重

站点用到 400 / 500 / 600 三种字重，中文三档**都发**（`@fontsource/noto-sans-sc`
的 400 / 500 / 600）。

500 必须显式发出来：只发 400 和 600 时，浏览器请求 500 会落到 400 字面
（实测渲染出的像素完全相同），`font-medium` 会悄悄地变成 `font-normal`。

每个字重是一整套独立的分片，文件数翻三倍，但分片带 `unicode-range`，浏览器
只下载当前页面真正用到的那几个。

各字重的实际用处：

| 字重 | 用在哪                                         |
| ---- | ---------------------------------------------- |
| 400  | 顶栏导航文字、正文、列表卡片、代码             |
| 500  | 标签胶囊、折叠目录的「目录」标题               |
| 600  | 站点标题、各级标题、归档页的年份、目录面板标题 |

> **中文粗体有字号下限**：Noto Sans SC 的 600 在 15px 及以下会把自身的细横笔画
> 填死，汉字糊成灰块（「档」的彐、「关」的横最明显）。顶栏导航因此用 400 ——
> 每笔保持一像素宽。
>
> 500 试过，不行：它把横画加粗到刚好开始糊在一起，比 400 更糟，却比 600 轻，
> 层级上也没有额外收益，所以退回了 400。500 由浏览器合成对汉字也不好看
> （合成加粗 = 把细横填死），所以宁可多发一档字面。

### 中文排版

- 根字号 15px，正文 `line-height: 1.75`，标题 1.3，代码块 1.6
- 正文列宽固定 40em（600px，扣除容器 `px-3` 后正文实测 577.5px，约 38 个汉字/行），比 typography 插件默认的 `65ch` 更适合中文
- `line-break: strict` 避免标点出现在行首，`text-justify: inter-character` 让中文行末对齐

## 搜索

`pnpm build` 会在构建后自动执行 `pagefind --site dist`，生成静态搜索索引。

搜索是**顶栏的放大镜按钮弹出的对话框**，没有独立的 `/search/` 页面 ——
弹窗是唯一的搜索入口。搜索界面文案在 `src/components/PageFind.astro` 的
`translations` 选项中配置。

按 `/` 或 `Cmd/Ctrl + K` 可快速打开搜索框，按 `Esc` 关闭。

> Pagefind 的 UI 包（约 570KB）在**第一次打开弹窗时**才动态加载，
> 首屏不下载。用的是 `@pagefind/default-ui` 而不是 `astro-pagefind`
> —— 后者没有兼容 Astro 7 的版本。

## 评论（Giscus）

评论功能已集成并配置完成，基于 GitHub Discussions。

仓库侧的准备工作（一次性）：

1. 仓库 Settings → General → Features 开启 **Discussions** ✅
2. 在仓库安装 **Giscus App**：<https://github.com/apps/giscus/installations/new>
   勾选 `dengmingcong/dengmingcong.github.io` 并授权 ✅
3. 从 <https://giscus.app> 获取 `repoId` 与 `categoryId`

凭据放在两处：

- **本地开发** —— 复制 `.env.example` 为 `.env` 并填入
- **生产构建** —— 仓库 Settings → Secrets and variables → Actions →
  Variables 中的四个 `PUBLIC_GISCUS_*`

```bash
PUBLIC_GISCUS_REPO="dengmingcong/dengmingcong.github.io"
PUBLIC_GISCUS_REPO_ID="R_kgDOV44cxg"
PUBLIC_GISCUS_CATEGORY="General"
PUBLIC_GISCUS_CATEGORY_ID="DIC_kwDOV44cxs4DMPwe"
```

这些值不是密钥 —— Giscus 会把它们写进页面的 client 脚本，任何人都能看到。

只要有一项为空，评论区就不会渲染，站点依然可以正常构建和发布。

## 部署

推送到 `main` 分支即触发 GitHub Actions 自动构建并发布到 GitHub Pages。

首次使用需要在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。

工作流定义见 `.github/workflows/deploy.yml`。

### 绑定自定义域名

1. 在 DNS 服务商处添加 `CNAME` 记录指向 `dengmingcong.github.io`
2. 在 `public/` 下创建 `CNAME` 文件，内容为你的域名
3. 把 `astro.config.ts` 的 `site` 改成 `https://你的域名`
4. 在仓库 Settings → Pages 中开启 **Enforce HTTPS**

## 升级主题

Astro Micro 的升级方式是「比对上游 + 手动合并」：

```bash
git remote add upstream https://github.com/trevortylerlee/astro-micro.git
git fetch upstream
git diff upstream/main -- src/          # 查看上游改动
```

`src/components/`、`src/pages/` 和 `src/consts.ts` 是本地改动较多的地方，
升级时通常会冲突，需要手动合并。

## 许可

本站代码以 MIT 协议开源。主题 [Astro Micro](https://github.com/trevortylerlee/astro-micro) 亦为 MIT。
