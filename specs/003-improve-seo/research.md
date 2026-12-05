# 研究：提升站点 SEO 友好度

**特性**：`003-improve-seo` · **日期**：2026-12-04
**输入**：[spec.md](./spec.md)

本文件是 Phase 0 的产出。每条决策记录三件事：**选了什么**、**为什么**、**评估过什么别的**。
凡标注「实测」的条目，均在本仓库跑过命令并看过产物，不是推断。

---

## D1 · 结构化数据放在哪、谁来生成

**决策（已确认）**：机器可读信息由 `src/components/Head.astro` 统一生成。**每个顶层
类型一个 `<script type="application/ld+json">`** —— 站内固定输出 `WebSite` 与
`Person`，文章页额外输出 `BlogPosting` 与 `BreadcrumbList`。**只引入 `schema-dts`
一个依赖**（纯类型包，运行时零代码），用它给这四个对象做类型保障；`<script>` 标签
自己输出，转义用 `<`。

**理由**：

- **不存在官方的 schema 包。** 本计划最初把 `@astrojs/schema` 当成「较新的官方包」，
  那是错的：npm registry、unpkg、jsDelivr 对 `@astrojs/schema` 与
  `@astrojs/schema-dts` 均返回 404；Astro 官方集成目录 `packages/integrations/`
  里也没有 schema 相关包（实测列举：alpinejs、cloudflare、deno、markdoc、mdx、
  netlify、node、partytown、preact、react、sitemap、solid、svelte、tailwind、
  vercel、vue、web-vitals）。**这两个包从未发布过** —— 提到它们的任何资料都是幻觉。
- 生态里做这件事的第三方封装都建立在 **`schema-dts`** 上。它是 Google 维护的
  schema.org 类型定义包：`types` 指向 `dist/schema.d.ts`，`main` 指向一个两行的
  `dist/schema.js` —— **运行时零代码**，但字段名写错会被 `astro check` 挡住。
  传递依赖只有 `schema-dts-lib`（自身零依赖）。
- **每个类型一个 `<script>`，而不是一个 `@graph`**。两种写法搜索引擎都接受，
  但 Google 自己的文档示例是**分开的脚本**，而且富媒体搜索结果测试**按类型分别
  报错** —— 分开写，作者拿到的错误信息是「BlogPosting 缺 datePublished」而不是
  「@graph 里第 3 个节点有问题」。作者最终要拿这个工具验收，报告的清晰度比脚本
  数量重要。
- 跨脚本的 `@id` 引用是**规范内的标准做法**：Google 的「个人资料页」文档就是这么
  组织的 —— `Person` 标在 `/about` 上，文章用 `author: { "@id": … }` 引用同一个
  实体，而不是在每篇文章里重复一份作者对象。
- `Head.astro` 已经是全站的 meta 出口（canonical、og、twitter 都在那儿）。结构化
  数据是同一类东西，放一处比拆一个组件更省心，也不必在 `Layout.astro` 里再开一个
  插槽。

**Astro 官方的 JSON-LD 写法**（`set:html` 指令参考里就是这个例子）：

> "You can also use `set:html` on any tag and does not have to include HTML. For
> example, use with `JSON.stringify()` on a `<script>` tag to add a JSON-LD schema
> to your page."

补充一条常被忽略的细节：**`is:inline` 不需要显式写**。Astro 文档说
「`is:inline` is implied whenever **any attribute other than `src`** is used on a
`<script>` tag」—— `type="application/ld+json"` 已经满足这个条件。显式写也无害，
但那是冗余。

**评估过但未选**：

| 备选 | 未选的原因 |
|---|---|
| `astro-seo-schema`（第三方组件） | 它对 JSON 做的转义是 **HTML 实体**（`"` → `&quot;`、`<` → `&lt;`），而 `<script>` 是 raw text 元素，HTML 实体在脚本内容里**不会被解码** —— 标题里出现 ASCII 双引号时，搜索引擎读到的是 `&quot;`。实测输出：`{"headline":"他说&quot;你好&quot; &lt;b&gt; &amp; Co"}`。另外它的 peer 依赖锁 `schema-dts@^1.1.0`，而最新版是 2.1.0 |
| `@casoon/astro-structured-data` | 集成形态，但自带一套 frontmatter 字段约定（作者得按它的约定写 frontmatter），且只覆盖文章类型 —— 本站的 `WebSite` / `Person` / `BreadcrumbList` 仍要自己写 |
| `@jdevalk/astro-seo-graph` | 组件 + 路由工厂 + 集合聚合器，为四个固定类型过重 |
| `define:vars` 传 JSON | 它产出的是 `let schema = {...};` —— 非法 JSON-LD。Astro 团队在 issue #3544 里明确说过「`set:html={JSON.stringify(schema)}` 才是受支持的做法」 |
| 一个 `@graph` 脚本 | 搜索引擎同样接受，但富媒体搜索结果测试对图成员的报错不如分脚本清晰（见上）。作者拿它验收 |
| 全手写、不引依赖 | 字段名没有类型保障。类型保障是选第三方方案的主要理由，而 `schema-dts` 已经能单独提供它 |

**已定案**：`schema-dts` 装成 **devDependency**（它只在类型检查期起作用，不进产物）。

**API 细节（实测）**：包内**没有** `WithMeta<T>` —— 正确的写法是
`WithContext<T>`（`export type WithContext<T extends JsonLdObject | string> = T & { "@context": "https://schema.org" }`），
外加直接导出顶层类型 `WebSite` / `Person` / `BlogPosting` / `BreadcrumbList`。
`WithContext<T>` 的好处是**强制要求 `@context`**，漏了会被 `astro check` 挡住。

实测能抓住的错误：

| 写错的地方 | `tsc` 的报错 |
|---|---|
| `desciption`（拼错） | `TS2561: Object literal may only specify known properties... Did you mean to write 'description'?` |
| `"@type": "Artical"` | `TS2322: Type '"Artical"' is not assignable to type '"BlogPosting" \| "LiveBlogPosting"'` |
| `datePublished: 20261204`（数字） | `TS2322: Type 'number' is not assignable to type 'SchemaValue<string, "datePublished">'` |
| 漏 `@context` | `TS2322: Property '"@context"' is missing` |

**一个需要注意的坑**：`image` 的 `width` / `height` **必须写成字符串**（`"1200"` / `"630"`）。
schema.org 把这两个属性定义为 `QuantitativeValue | Text`，所以 `schema-dts` 会拒绝数字
（`TS2322: Type 'number' is not assignable to type 'SchemaValue<string \| IdReference \| QuantitativeValue, "width">'`）。
Google 的示例文档里写的是裸数字 `1200`，但它的解析器两种都认 —— 用字符串能让类型检查通过，
又不改变搜索引擎读到的值。

**它的局限**：`schema-dts` 保证的是 **schema.org 词表的有效性**，不是 **Google 推荐字段集**。
它**允许** `publisher`（那是 schema.org 里合法的属性），也允许 `potentialAction` —— 这两个
不输出，靠的是 D1b 的裁剪决定，不是类型约束。别把类型检查当成「Google 会满意」的保证。

### D1b · 字段集按 Google 当前的推荐表裁剪

**决策**：四个类型的字段按 Google 现行文档的「推荐属性」表来定，**不硬塞 Google
没列的字段**。

| 类型 | 采用 | **不采用** 及原因 |
|---|---|---|
| `BlogPosting` | `headline`、`description`、`image`（ImageObject，带 `url`/`width`/`height`/`caption`）、`datePublished`、`dateModified`、`author`（→ `#person`）、`mainEntityOfPage`、`inLanguage`、`keywords`、`isPartOf`（→ `#website`） | **`publisher`** —— Google 的文章文档里**根本没有这个属性**（它属于旧的 AMP／`NewsArticle` 富媒体要求，对个人博客不适用），加上去等于在知识图谱里塞一个假的 Organization |
| `WebSite` | `name`、`url`、`description`、`inLanguage` | **`potentialAction` / `SearchAction`** —— 站点搜索框（sitelinks search box）已于 **2024-11-21** 全局下线，Google 明确说「从你站点移除这个结构化数据不会有任何影响」。本站也没有独立搜索结果页（搜索是模态框），`SearchAction` 没有可指向的 target。**`publisher`** 同样不在 Google 的站点名称文档里 |
| `Person` | `name`、`url`、`email`、`sameAs`（GitHub 主页） | `sameAs` 只放**本人主页**，不放 `?tab=repositories` 这类变体（冗余），也不放仓库 URL（那不是「同一个人」的档案页） |
| `BreadcrumbList` | `itemListElement`：`position`（1 起、连续）、`name`、除末级外的 `item` | 末级**不给 `item`** —— 那是当前页，地址是隐含的。Google 的文档明确说「`name` 不带 `item` 时 `name` 也不是必填」 |

**两条容易踩的细节**：

- `image` 的像素数需 ≥ 50K。1200×630 = 756K，满足。
- 面包屑**至少两级**才会被渲染；`position` 必须从 1 开始连续。本站是三级。

**依据**：Google 的文章、面包屑、站点名称、个人资料页四份文档，以及 2024-10-21
关于搜索框下线的公告。

---

## D2 · 分享元信息的落点

**决策**：全部留在 `src/components/Head.astro`，通过**可选 props** 区分文章页与普通页：

```ts
type ArticleMeta = {
  headline: string;        // 文章原标题（不含「| 站点名」后缀）
  publishedTime: string;   // ISO 8601
  modifiedTime: string;    // ISO 8601
  tags?: string[];
};

interface Props {
  title: string;
  description: string;
  image?: string;
  article?: ArticleMeta;   // 存在即视为文章页
  noindex?: boolean;
}
```

`src/layouts/Layout.astro` 透传 `article` / `noindex`，并新增一个可选的
`documentTitle`：给了就用它作为 `<title>` 的完整内容，不给则拼 `标题 | 站点名`。
首页用它输出「邓明聪 · 个人博客」。

**理由**：

- 「文章页」与「普通页」在 meta 上的差异就是 `og:type`、`article:*` 和两个结构化
  类型 —— 都是**同一批标签的部分开关**，不是两套布局。用可选 props 表达最直白。
- `documentTitle` 而不是「首页标题以站点名开头就不加后缀」这类规则判断：后者把
  首页的特殊性藏进了通用逻辑里，读代码的人得先想到那个约定。
- 不拆新组件：`Head.astro` 已经在做「往 `<head>` 里塞东西」这件事，拆出去会多一个
  文件和一层 props 转发。

**评估过但未选**：

| 备选 | 未选的原因 |
|---|---|
| 新建 `src/components/Seo.astro`，从 `Head.astro` 拆出去 | 拆分要动 `Head.astro` 里字体导入与主题脚本的排布（已定好的排版约定），且多一层转发。收益不抵成本 |
| `Layout.astro` 开一个 `head` 具名插槽，文章页自己塞结构化数据 | 文章页要自己凑齐整套 JSON-LD，`WebSite` / `Person` 的定义会重复；插槽本身也会让 `<head>` 的内容来源变得分散 |

---

## D3 · 站点地图的 `lastmod` 从哪来 ★

**决策**：在 `astro.config.ts` 里用 `import.meta.glob` 直接读 `src/content/blog/**` 的
frontmatter，构造「路径 → 发布日期」的映射，通过 `@astrojs/sitemap` 的 `serialize`
回调只给文章 URL 挂 `<lastmod>`。

> **D11 补充**：取数的方式不变，但日期的来源换成了「发布日期与最后提交时间中较晚的
> 一个」。见 D11。

**为什么不能直接用 `getCollection()`**：实测过，三种方式全部不通。

| 尝试 | 结果 |
|---|---|
| 集成文件里 `await import("astro:content")`（动态导入） | `Error: Vite module runner has been closed.` —— 四个钩子（`config:setup` / `build:setup` / `routes:resolved` / `build:done`）全部一样 |
| 集成文件里 `import { getCollection } from "astro:content"`（静态导入） | `Cannot find module 'astro:content' imported from '.../probe-content-hook.ts'` —— 集成文件不在应用的 Vite 模块图里 |
| 把映射放进独立模块再 import | 映射在 `serialize` 里是 `undefined` —— vite-node 下跨模块的模块级常量绑定拿不到（**函数返回值**则正常） |

官方文档也印证了这条限制：「Due to limitations of Astro's Integration API, this
integration can't analyze a given page's source code.」

**为什么 `import.meta.glob` 可行（实测）**：

- `astro.config.ts` 由 Astro 自己的 vite-node 加载，`import.meta.glob` 在这里会被
  Vite 正常改写。实测返回了 `./src/content/blog/_template.md` 与
  `./src/content/blog/stoma.md` 两个文件的**原始文本**（含 frontmatter）。
- 放在 `src/` 之外的独立模块（如 `scripts/`）里同样可用 —— 实测
  `import.meta.glob("../src/content/blog/**/*.{md,mdx}", { eager: true, query: "?raw",
  import: "default" })` 返回了正确的文件列表。
- **必须通过函数返回值传递**。模块级 `const` 在 `serialize` 里是 `undefined`；
  改成 `export function readPostMeta(): PostMeta[]` 后一切正常。实测产物：

```xml
<url><loc>https://dengmingcong.github.io/blog/stoma</loc><lastmod>2026-12-03T00:00:00.000Z</lastmod></url>
<url><loc>https://dengmingcong.github.io/</loc></url>
<url><loc>https://dengmingcong.github.io/tags/stoma</loc></url>
```

文章 URL 带 `lastmod`，静态页不带，URL 形状（无尾斜杠）不变。

**顺带确认的三件事**：

1. **404 本来就不在站点地图里。** `@astrojs/sitemap` 的源码里有
   `STATUS_CODE_PAGES = new Set(["404", "500"])`，在生成前就把状态码页面过滤掉了。
   → FR-029 无需任何额外工作，只需验证。
2. **`sitemap-index.xml` 的 `<lastmod>` 会自动变成最新文章的日期。**
   `@astrojs/sitemap` 的 `writeSitemap` 用 `getLatestLastmod(该文件内的 URL)`
   给索引条目打时间戳。这是框架的既定行为，语义上也对（站点地图文件确实在那篇文章
   发布时变过），不需要干预。
3. **命名空间可以裁掉。** 当前产物的 `<urlset>` 上挂着 `news` / `xhtml` / `image` /
   `video` 四个命名空间，但本站没有新闻、没有多语言、没有图片页、没有视频 ——
   全是空壳。官方文档明确说这是 XML 膨胀，搜索引擎解析时要跳过。`namespaces`
   选项（`@astrojs/sitemap` 3.6.0 起）可以逐个关掉。

**评估过但未选**：

| 备选 | 未选的原因 |
|---|---|
| 自写 `src/pages/sitemap.xml.ts` 端点，用 `getCollection()` | 端点里 `getCollection` 可用，但要手工维护静态页清单 —— 新增页面时忘记改，页面就**整个从站点地图里消失**（比少个 `lastmod` 严重得多）；还要自己复现 `trailingSlash: "never"` 的 URL 形状，而 FR-001/FR-032 要求它与 canonical、订阅源完全一致 |
| 构建后用脚本改 `dist/sitemap-0.xml` | 字符串改 XML。能跑，但把「生成 XML」这件事从库的职责里抢过来；且脚本得自己找日期来源（同样的 frontmatter 解析） |
| 用 `opts.lastmod` 设一个全局时间 | 直接违反 FR-028（静态页不得带 `lastmod`），且每次部署都变的时间戳会被搜索引擎忽略 |
| 给内容集合加 `updated` 字段后取「发布日期与修改日期的较晚者」 | 更准，但要改内容集合 schema —— 属原则 VI 的越界范围，且本轮的文章都没有 `updated`，加一个永远为空或等于 `date` 的字段是纯负担 |

---

## D4 · 标题与摘要的长度检查放在哪 ★

**决策**：新增一个小型 Astro 集成，在 `astro:build:done` 钩子里用 `logger.warn`
报出越界的文章。**告警不阻断构建**（FR-034）。

**实测**：探针里 `logger.warn` 之后 `astro build` 的退出码仍是 **0**，
`astro check` 报 **0 errors / 0 warnings / 0 hints**。告警长这样：

```
15:18:04 [WARN] [probe:seo-checks] PROBE warn: stoma title=5 desc=38
```

**为什么用构建期而不是渲染期**：文章页在渲染时也能拿到 `post.data.title`，但
`console.warn` 在页面渲染里输出不带上下文，读者要自己去找是哪一篇；构建期的
`logger.warn` 带集成名与时间戳，更像一条真正的构建告警。

**为什么用一个自定义集成而不是 `astro.config.ts` 里直接 `console.warn`**：
`astro.config.ts` 拿不到 Astro 的 logger，`console.warn` 是裸输出。Astro 暴露了
`astro/logger` 导出，但最顺的做法仍是让集成在钩子里用注入的 `logger`。

**数据来源复用 D3 的那一份**：D3 已经为了 `lastmod` 读了一遍 frontmatter。长度检查
要用的是 `title` 与 `description`，**同一份解析结果**可以同时喂给两处 —— 但 D3 已
证明「模块级常量跨模块不可靠」，所以设计成：

- 一个模块导出 `readPostMeta(): PostMeta[]`（**函数**），返回数组；
- `astro.config.ts` 调用它一次，把数组同时传给 `sitemap({ serialize })` 与集成；
- 集成只消费参数，不自己再去 glob。

这样全文只 glob 一次、只解析一次 frontmatter。

**评估过但未选**：

| 备选 | 未选的原因 |
|---|---|
| 在 `src/content.config.ts` 的 zod schema 里用 `.refine()` 告警 | 在 schema 里做副作用是反直觉的；且 schema 报错与告警混在一起，读代码时容易误以为是校验失败 |
| 在 `src/pages/blog/[...id].astro` 里告警 | 能拿到数据，但告警输出没有上下文，也不覆盖未渲染的草稿 |
| 独立 Node 脚本挂在 `pnpm build` 链上 | 本项目没有 YAML 解析依赖（`yaml` / `js-yaml` 在 pnpm 严格隔离下都不可解析），脚本得自己解析 frontmatter，与 D3 的解析逻辑重复 |

---

## D5 · 新分享图怎么产出 ★

**决策**：**用无头 Chrome 渲染 HTML，再用 `sips` 转成 JPEG**。产出物提交进仓库，
生成过程是一次性的，不进构建链。

**实测**（全部在本机跑通）：

| 步骤 | 命令 / 结果 |
|---|---|
| 字体 | 站点自己的 `@fontsource/noto-sans-sc` 与 `@fontsource-variable/inter` 的 woff2 在 `node_modules` 里，HTML 用 `file://` 直接 `@font-face` 引用 → **中文与「d」都用站点自己的字体渲染**，不依赖网络 |
| 渲染 | `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot=out.png file:///…/page.html` → 产出 **1200×630** PNG，30 KB |
| 压缩 | `sips -s format jpeg -s formatOptions 80 in.png --out out.jpg` → **40 KB**；质量 100 也只有 **95 KB** |

对照现状：旧的 `public/og-default.jpg` 是 **5472×3072、1.4 MB**。新图 1200×630、
40–95 KB，体积降到原来的 3%–7%。

**为什么不用 AI 生成**：新图上必须有准确的中文「邓明聪 · 个人博客」与副标题。
生成式模型渲染中文字形不可靠，而这个字符串要一字不差（FR-017）。用 HTML 排版 +
站点自己的字体，是唯一能保证字形与文案都对的路径。

**为什么不用 `sharp` / ImageMagick**：本仓库两者都没有（`sharp` 未安装，pnpm 严格
隔离下也装不上声明外的依赖；`magick` 不在 PATH）。macOS 自带的 `sips` 够用，
Chrome 也是系统自带。

**配色定案**（不靠反推旧图，直接用站点自己的令牌）：

| 用途 | 色值 | 出处 |
|---|---|---|
| 背景 | `#0F172A` | `public/favicon.svg` 深色模式的底色 |
| 标识方块 | `#2DD4BF` | `public/favicon.svg` 深色模式的主描边色 |
| 次级装饰 | `#5EEAD4` / `#87BBB7` | favicon 次描边 / 站点 `accent-400` |
| 标识内的「d」 | `#0F172A` | 与背景同色，形成反白 |

这一组恰好就是 favicon 的深色模式配色（深底 + 青色笔画），只是把两个颜色在
方块内外对调 —— 与 FR-016「强调色换成站点主题的青色，与站点 favicon 所用的色系
一致」吻合。

**评估过但未选**：

| 备选 | 未选的原因 |
|---|---|
| `generate_image` 生成底图，再叠文字 | 中文仍需另想办法叠上去；且 AI 生成的「d」字形不可控 |
| `sharp` 依赖 | 为一次性的资源生成引入声明依赖；`sips` + Chrome 已够 |
| 直接改旧 JPEG（裁剪 + 调色） | `sips` 不能改色、不能改字；旧图的「技术笔记」字样必须整体去掉，等于重画 |

---

## D6 · `og:locale`、`twitter:*` 的属性名

**决策**：

- `og:locale` 用 **`zh_CN`**（Open Graph 协议用下划线分隔语言与地区，与 BCP 47 的
  连字符写法不同）。协议原文：「Of the format `language_TERRITORY`」；Facebook 的
  支持语言表里列的是 `zh_CN`，没有 `zh-CN`。`zh-CN` 是 `<html lang>` 与
  `inLanguage` 的写法。
- `twitter:*` 标签从当前的 `property="twitter:…"` 改为 **`name="twitter:…"`**。
  X/Twitter 的官方文档用的是 `name`；Facebook 的 Open Graph 用 `property`。X 的
  解析器对两者都宽容（这就是 `property="twitter:card"` 多年来一直能用的原因），
  但 `name` 才是 HTML 规范里这类「名称型」元信息的正确写法，也是第三方卡片校验
  工具期待的写法。
- 额外补 `og:image:type`（`image/jpeg`）与 `og:image:secure_url`。前者与
  `og:image:width` / `height` / `alt` 同属 OGP 的结构化属性，Meta 与 LinkedIn
  都会读；`secure_url` 避免混合内容回源。
- 站点单语言，**不加** `og:locale:alternate`，**不加** `hreflang`。

**理由**：单语言站点加 `hreflang` 只会多出一份无信息量的自引用声明。

**注意**：X 的官方标签清单里**没有** `twitter:url`（它内部用 `card.url`，缺失时回落到
`og:url`）。现有代码里的 `twitter:url` 属于无害的冗余，本轮保留不动。

**评估过但未选**：`og:locale:alternate`（无第二种语言，无内容可填）；`hreflang`
（同上）。

---

## D6b · 404 页的 canonical 必须一起撤掉 ★

**决策**：404 页**不输出 canonical**，与 `noindex` 一起处理。

**理由**：这是本轮检索里最容易被漏掉的一处。现有的 `Head.astro` 给**每一个**页面
都输出 canonical，包括 404 —— 它指向 `https://dengmingcong.github.io/404`，一个
**并不存在的地址**。canonical 的语义是「这个页面的正身是那个地址」；404 页没有
正身。Google 的文档明确警告：canonical 指向别的地址时，会把该页面的信号归给那个
目标页 —— 即使目标就是它自己，一个指向不存在地址的 canonical 也是纯噪声。

**顺带厘清一件事**：`noindex` 本身在 GitHub Pages 上是**冗余的** —— 该平台对不存在的
路径返回真实的 404 状态码，Google 见到 4xx 就不会收录，`noindex` 标签根本没机会
被读到。它仍然要加，因为**规格 FR-031 要求「404 页面声明不被收录」且必须可验证**
（SC-006），而这条声明在产物里看得见才叫可验证。真正有实际影响的是撤掉 canonical。

**评估过但未选**：

| 备选 | 未选的原因 |
|---|---|
| 用 `robots.txt` 屏蔽 404 | `robots.txt` 管的是**抓取**不是**收录**；屏蔽掉之后 Google 反而永远看不到那个 404 状态码 |
| 把 404 重定向到首页 | 那会把 404 变成 200 加不同内容 —— Google 称之为「软 404」，比现在糟得多 |

---

## D7 · 404 的 `noindex` 落在哪

**决策**：`src/pages/404.astro` 通过 `Layout` 的 `noindex` prop 输出
`<meta name="robots" content="noindex, follow" />`，**并且不输出 canonical**
（见 D6b）。

**理由**：GitHub Pages 对不存在的路径返回 `404.html` 并带真实的 404 状态码，
搜索引擎本来就不会把它当正常页面收录；但**显式声明**是零成本的保险，也让「本站在
主动拒绝收录 404」这件事在产物里可验证（FR-031 / SC-006 要求可验证）。真正有实际
影响的是撤掉那个指向不存在地址的 canonical。

**评估过但未选**：在 `public/` 下放一份静态 `robots.txt` 并排除 404（做不到 ——
`robots.txt` 按路径前缀匹配，无法表达「只排除 404.html」）。

---

## D8 · 抓取入口的发现链接

**决策**：在 `Head.astro` 输出两条发现链接：

```html
<link rel="sitemap" href="/sitemap-index.xml" />
<link rel="alternate" type="application/rss+xml" title="邓明聪" href="https://dengmingcong.github.io/rss.xml" />
```

**理由**：

- 官方 sitemap 文档明确建议在 `<head>` 里放 `rel="sitemap"` 指向索引文件，与
  `robots.txt` 里的声明互为补充。
- 站点已有 `/rss.xml`，但页面上没有任何声明 —— 浏览器与阅读器无法自动发现。
  FR-007 要求的就是这条。

**顺带确认**：`src/pages/robots.txt.ts` 里声明的 `sitemap-index.xml` 指向真实存在
的文件（产物里有），FR-025 无需改动。

---

## D9 · JSON-LD 的转义

**决策**：序列化后把 `<` 换成 `<`，再交给 Astro 的 `set:html` 渲染。

**实测**（故意往 JSON 里塞 `<` 与 `</script>`）：

```html
<script type="application/ld+json">{"@context":"https://schema.org","@type":"BlogPosting","headline":"Stoma <测试> & \"引号\"","description":"含有 <\/script> 的危险描述"}</script>
```

`</script>` 被中和，标签没有被提前闭合，`set:html` + `is:inline` 没有引入多余属性
或 `type="module"`。FR-020「以标准的 JSON 格式嵌入页面，可被独立解析」成立。

---

## D10 · 文章的「最后修改时间」从哪来 ★ 已确认

内容集合的 schema 只有 `date`（发布日期），没有「最后修改时间」。

**决策（作者已确认）**：**不加字段**。`dateModified` 与 `datePublished` 取同一个值
（发布日期）。

> **D11 取代**：「不加 `updated` 字段」这个决定**不变** —— 内容集合的 schema 依然不动。
> 变的是 `dateModified` 的**取值来源**：不再是发布日期，而是「发布日期与最后提交时间
> 中较晚的一个」。见 D11。

**理由**：

- 站内目前只有 **1 篇发布文章**、0 篇草稿，且没有「改过之后」这个状态 —— 两个
  选项今天的产出结果完全相同。
- 不加字段让结构化数据的 `dateModified` 与站点地图的 `lastmod` **始终说同一个
  日期**（后者已确认取发布日期）。加字段则会出现「结构化数据说编辑日期、站点地图
  说发布日期」的口径差，要消除它就得回头改那条已确认的决定。
- `updated` 是纯增量、向后兼容的：将来真的要加，不推翻今天写下的任何东西。

**代价**：文章被编辑过之后，`dateModified` 会偏旧。Google 对 `dateModified` 的用法
是「最后一次有实质修改的时间」，偏旧不会造成错误，只是少一个「这篇被更新过」的
信号。

**因此**：`src/content.config.ts` 的 schema **不动**（章程「附加约束」里内容集合
需要确认，而确认的结果是不动）。

---

## D11 · 文章的「最后修改时间」改用 git 的最后提交时间 ★ 已确认

**决策（作者已确认，取代 D3 里「lastmod 取发布日期」那一半）**：

- `lastmod` 与 `dateModified` 都取 **「发布日期」与「该文件最后一次 git 提交时间」中
  较晚的一个**。
- CI 改成完整克隆（`actions/checkout` 的 `fetch-depth: 0`）。
- 两者**同源**：都由 `scripts/post-meta.ts` 的 `readPostMeta()` 一次算出。

**理由**：

**① 这是业界标准做法，不是自创的。** 检索到的两个独立来源，方案完全一致：

- *Aulvem 的博客*（2026-05）：「`astro.config.mjs` evaluates before the content loader
  is initialised. The Content Collections API simply isn't available when the config is
  being read.」—— 与我们的 D3 实测一致。他同样用正则读 frontmatter 建「路径 → 日期」
  映射喂给 `serialize`。
- *Komal Nakrani*（2026-11）：直接给出两个选项 —— 「Option 1: dates from frontmatter」与
  「**Option 2: dates from Git history**」，用的正是
  `execFileSync('git', ['log', '-1', '--format=%cI', '--', file])`。

**② 「取发布日期」这个方案有实测数据证明是最差的一种。**
*brandonlazovic.dev*（2026-10）量化了 92 篇改过的文章：「This site's build sets each
article's lastmod from an 'updated' date if the article has one, and **from its publish
date otherwise**」—— 结果 **91 篇的 lastmod 是过期的**，中位数落后 53.5 天。他自己的
比对方法也是「counted the edits from the **git history of each article file**」。

**③ Google 明确认可「静态页不带 lastmod」。** 站点地图构建指南：「You can use a
`lastmod` element for all the pages in your sitemap, **or just the ones you're
confident about**. For instance, some site software may not be able to easily tell the
last modification date of the homepage or a category page because **it just aggregates
the other pages on the site**. In these cases **it's fine to leave out `lastmod` for
those pages**.」—— 我们的 `/archives`、`/tags`、`/blog` 正是这种聚合页。

**④ 「同源」是业界的最佳实践。** 同一篇文章的页面上可见的更新日期、结构化数据与站点
地图，「Drive them from one field, so they cannot disagree」—— 与作者在补充会话里的
决定一致。

**⑤ 另有一条业界做法我们不采纳**：*corecited* 提到的「内容指纹」—— 存内容的哈希，
哈希变了才动日期。它需要持久化状态，静态站没有地方存。

**代价与已知不精确**：

- Google 说的是「last **significant** modification」—— 改个错别字也算「改了」。git 的
  提交时间对无关紧要的改动**略微高报**。这比「永远停在发布日期」好得多：前者只是偶尔
  激进，后者是永远不报。
- 依赖 git 历史。CI 的浅克隆会让 git 把文件归到最新提交 —— 那正是「每次部署都变」的
  时间戳。**因此 CI 必须完整克隆**，见下。

**浅克隆这个坑（实测）**：

`actions/checkout@v7` 不写 `fetch-depth` 时默认深度 1。实测同一篇文章：

```
完整克隆 → 2026-12-04T22:46:01+08:00   ✓ 真的（那个提交改的就是它）
深度 1   → 2026-12-04T22:46:04+08:00   ✗ HEAD 提交的时间
```

浅克隆里没有历史，git 无法知道这个文件上次是在哪个提交改的，只能归到它唯一知道的
那个提交。**这不是我们的问题，是这个领域的经典坑** —— Komal Nakrani 的文章里写着
「Most CI systems clone with a depth of one commit, so **every file appears to have
changed in the latest commit**. Fetch the full history in GitHub Actions:
`fetch-depth: 0`」。

**防御措施**（不只是改 CI）：`readPostMeta()` 会读 `.git/shallow` 里记录的边界提交，
若某篇文章的提交正好落在边界上，说明历史被截断 —— 此时**退回发布日期**并打印告警。
用边界提交做判断而不是「仓库是不是浅克隆」，是因为浅克隆的边界可能在很早以前
（本地仓库就是这样），那时的文件时间是准的，不该误报。

**评估过但未选**：

| 备选 | 未选的原因 |
|---|---|
| 给内容集合加 `updated` 字段，靠作者记得填 | 有实测：92 篇改过的文章里 91 篇的 lastmod 过期。靠人记的东西一定会漏 |
| 文件修改时间（mtime） | CI 里 mtime 是检出时间，每次部署都变 |
| 内容指纹 | 需要持久化状态，静态站无处存放 |
| 只改 sitemap，结构化数据保持发布日期 | 两个「最后修改时间」互相矛盾，违背业界最佳实践 |

---

## 附：上游 Astro Micro 的可复用部分（原则 VIII 检索）

检索范围：上游仓库（`trevortylerlee/astro-micro`，已 `git fetch upstream`）、
本项目 `src/`、已安装依赖、官方文档。

| 检索对象 | 结论 |
|---|---|
| 上游 `src/components/Head.astro` | **没有可复用的 SEO 方案。** 上游的 `og:type` 同样硬编码为 `website`，同样没有 `og:site_name` / `og:locale` / `article:*`，没有 JSON-LD，没有 RSS 自动发现，没有 sitemap `lastmod`。本地 `Head.astro` 已经是上游的改良 fork（修掉了 `.html` 后缀的 canonical、删掉了重复加载的 PageFind CSS/JS、加了 SVG favicon），本次是在这个 fork 上继续加 |
| 上游是否有共享取数助手 | 没有（与 002 的结论一致） |
| 已安装依赖 | `@astrojs/sitemap` 的 `serialize` / `namespaces` 选项够用；**没有** YAML 解析器（`yaml` / `js-yaml` 在 pnpm 严格隔离下均不可解析）；**没有** `sharp`；**没有** ImageMagick |
| 官方文档 | sitemap 的 `serialize` / `namespaces` / `rel="sitemap"` 发现链接、JSON-LD 的 `<script type="application/ld+json">` 写法、`og:locale` 的下划线写法，都已核对 |
| 本机工具 | macOS `sips`（裁剪 / 缩放 / JPEG 质量）、Google Chrome（无头截图）、`node_modules` 里的站点字体 woff2 —— 构成 D5 的完整流水线 |

**结论**：**没有可直接复用的现成方案，本次需要自行实现。** 四组需求（结构化数据、
分享卡片、抓取入口、长度约束）都不在主题或依赖的能力范围内。唯一「有现成气味」的是
结构化数据的 schema 库（D1），但为四个对象引入依赖不划算，已否决。
