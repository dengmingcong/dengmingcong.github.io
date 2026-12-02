# Phase 0 研究：整体改用 Astro Micro 主题

**日期**：2026-11-28 · **对应规格**：[spec.md](./spec.md)

本文档记录计划阶段的技术决策与依据。两份研究报告经实测验证（Astro Micro 源码在
Astro 7 上实际构建通过），关键结论均在本机复核过。

---

## 决策 1：依赖版本 —— Astro Micro 的 pin 需全部升级

**决策**：保留项目现有的 Astro 7.4.12 / @astrojs/mdx 8.1.6 / @tailwindcss/vite 4.3.5
组合，把 Astro Micro 的 Astro 6 时代 pin 升级掉。

**依据**（实测）：

| 依赖 | Astro Micro 的 pin | 本项目采用 | 原因 |
|---|---|---|---|
| `astro` | `^6.1.3` | `^7.4.12`（现有） | Astro Micro 仓库停更于 2026-08，未跟进 Astro 7 |
| `@astrojs/mdx` | `^5.0.3` | `^8.1.6`（现有） | v5 的 peer 是 `astro ^6.0.0`，装不上 Astro 7；v8 的 peer 是 `astro ^7.2.10` |
| `@tailwindcss/vite` | `^4.1.13` | `^4.3.5`（现有） | 4.1.13 的 peer 不含 Vite 8（Astro 7 需要），4.3.5 含 |
| `tailwindcss` | `^4.1.13` | `^4.3.5`（现有） | 同上 |
| `pagefind` | `1.4.0` | `^1.6.0`（现有） | 已是更新版本 |
| `@pagefind/default-ui` | — | `^1.6.0`（现有） | 沿用 |

**Astro Micro 源码本身与 Astro 7 兼容**：content collections API（`defineCollection` /
`glob` loader / `getCollection` / `render()`）、`getStaticPaths`、config API、
`vite.plugins`、`markdown.shikiConfig` 在 Astro 7 中全部未变。实测把 Astro Micro
源码放到 Astro 7 上构建，20 条路由全部生成，`astro check` 0 errors。

**Astro 7 的破坏性变更对本次迁移的影响**：

| 变更 | 影响 | 处理 |
|---|---|---|
| Vite 8 / Rolldown 解析更严格 | `astro-pagefind/components/Search` 无扩展名导入会失败 | 见决策 2（不使用该包） |
| Rust 编译器（未闭合标签报错、非法 HTML 不再自动纠正） | Micro 模板标签均合法，构建通过 | 无需处理 |
| 默认 Markdown 处理器改为 Sätteri | **Micro 不用任何 remark/rehype 插件**，无影响 | 顺势采用 Sätteri，删掉 `@astrojs/markdown-remark` |
| `compressHTML` 默认 `true` → `'jsx'` | 行内元素间空格会被去掉 | 视觉检查后决定；如需保留 Astro 6 行为设 `compressHTML: true` |
| `src/fetch.ts` 保留文件名 | 无此文件 | 无影响 |

**被删除的依赖**（随 AstroPaper 一并移除）：`@astrojs/markdown-remark`、
`rehype-callouts`、`remark-collapse`、`remark-toc`、`satori`、`sharp`、`slugify`、
`dayjs`、`lodash.kebabcase`、`@pagefind/default-ui`（改用 Micro 的方案，见决策 2），
以及 `astro-paper.config.ts` 相关的全部类型。

**替代方案**：钉住 Astro Micro 的原始版本并整体降级到 Astro 6。
**否决原因**：项目当前已在 Astro 7 上稳定运行（CI 绿灯），降级会引入无谓的回归风险；
且 Astro 7 的内容集合 API 与 Astro 6 完全一致，升级成本几乎为零。

---

## 决策 2：搜索 —— 保留现有 pagefind CLI 方案，不引入 astro-pagefind

**决策**：沿用当前项目的 `pagefind --site dist` CLI + `@pagefind/default-ui`，
**不采用** Astro Micro 的 `astro-pagefind`。

**依据**（实测）：

`astro-pagefind` 的版本矩阵在 Astro 7 上全部有问题：

| 版本 | Astro peer | 安装 | 构建 | `astro check` |
|---|---|---|---|---|
| `1.8.5`（Micro 的 pin） | 不含 v7 | ERESOLVE | — | — |
| `1.8.6` | 含 v6 不含 v7 | 需 `--legacy-peer-deps` | 通过 | 0 errors |
| `2.0.1` | 含 v7 | 干净 | 需改导入路径 | 1 个 TS error |

- **v1.8.6 路线**：需 `--legacy-peer-deps` 绕过 peer 冲突，且必须精确 pin 到
  `1.8.6`（`^1.8.5` 的范围虽然解析到 1.8.6，但 peer 范围仍排除 v7）。
- **v2.0.1 路线**：导出表用通配符 `"./components/*"`，Rolldown 不做无扩展名子路径
  解析，须改成 `astro-pagefind/components/Search.astro`；且 v2 的 props API
  从 `id` / `uiOptions` 换成 `instance` / `searchboxOptions`，渲染器也从
  `div[data-pagefind-ui]` 换成 `<pagefind-searchbox>` 自定义元素 ——
  Micro 的 `PageFind.astro` 里那段操作 `.pagefind-ui__result-link` 的
  `<script is:inline>` 会整体失效。**且 v2 在构建期不报错，只在 `astro check`
  暴露，运行时才会出现坏掉的搜索 UI。**

**替代方案**：用 `astro-pagefind@1.8.6` + `--legacy-peer-deps`。
**否决原因**：为换取「dev 模式下也能用搜索索引」这个 nice-to-have，引入
peer 依赖冲突与长期维护负担不划算。本项目当前的 CLI 方案在 Astro 7 上原生可用。

**保留的能力**：Pagefind `translations`（英文文案）、`focusOnSlash` 快捷键
全部沿用。**搜索的呈现方式**经用户确认改为：**只保留弹窗，不设独立搜索页**
—— 顶栏放大镜按钮打开的模态框是唯一的搜索入口，`src/pages/search.astro`
已删除。

**顺带的性能修正（T004）**：原实现同时加载了两套 Pagefind UI ——

- `Head.astro` 里的 `<script src="/pagefind/pagefind-ui.js">`（旧版 UI，124KB）
- `PageFind.astro` 里的 `@pagefind/default-ui` import（现代 UI，568KB）

两者渲染到同一处，且都与 Astro Micro 上游写法无关。已删除前者，并把后者
改为**首次打开弹窗时才动态 import**。实测首屏搜索相关 JS 从 **723KB 降到
17KB**（只剩 UI 的 CSS），页面总重从 3593KB 降到 2887KB。

---

## 决策 3：字体 —— 保留 Astro 的 fonts API，字体栈按中英混排重配

**决策**：
- **保留** `astro.config.ts` 的 `fonts` 数组配置（`fontProviders.npm()` +
  `@fontsource/noto-sans-sc`），因为它是 Satori 渲染中文 OG 图的唯一可行路径。
- **新增** Geist Sans / Geist Mono 作为正文的西文字体（Astro Micro 的默认）。
- 字体栈顺序**西文在前、中文在后**（`font-family` 逐字符匹配，顺序反了会导致
  中文字体的拉丁字形吞掉全部英文）。

**依据**：

Astro Micro 默认用 `@fontsource/geist-sans` + `@fontsource/geist-mono` 直接
import CSS 文件。这种方式**无法**服务 Satori —— Satori 需要字体文件的二进制
buffer，而 Astro 的 `fontData` + `experimental_getFontFileURL()` 正是为这个用途
提供的。当前项目的 OG 图已验证能正确渲染中文标题（`dist/posts/*/index.png`
中文字形正常，无豆腐块）。

**复核结论（重要）**：研究阶段提出的「1.1MB 中文字体被下发到浏览器」问题
**在本项目不成立**。实测 `dist/index.html` 中**没有 `<Font>` 标签**，
`dist/_astro/fonts/` 里的 1.14MB woff2 只被 OG 端点在构建期读取，
浏览器不会下载。Satori 的字体加载器内部调用 `decodeWoff2`，**woff2 是支持的**
（研究报告中「Satori 不支持 woff2」的说法有误）。

**字体栈设计**：

```css
--font-sans: "Geist Sans", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
--font-mono: "Geist Mono", "Noto Sans Mono CJK SC", ui-monospace, monospace;
```

> **实现修正（T003）**：西文族名是 `"Geist Sans"` 而非 `"Geist"`。
> `@fontsource/geist-sans` 的 `@font-face` 注册的族名是 `'Geist Sans'`
> （`@fontsource/geist-mono` 是 `'Geist Mono'`）。写成 `"Geist"` 会让西文
> 永远匹配不到，直接掉进中文字体，Geist 的排版完全失效。

> **实施修正（T006，用户确认）**：字体方案整体更换为 **Inter Variable**
> （西文）+ **Noto Sans SC**（中文）+ **Fira Code**（等宽），三款均为
> Google 开源字体，且去掉了字体栈里的本机 CJK 字体。详见下方「T006 补充」。

**中文字体（用户确认，T003 落实）**：中文以 **webfont** 形式下发，
选定 **Noto Sans SC**，**自托管**（`@fontsource/noto-sans-sc`），仅 **400 + 600**
两个字重，`font-display: swap`。系统字体（PingFang SC / 微软雅黑）保留在栈中
作为 webfont 未覆盖字形的兜底。

> 最初的计划是「中文完全不引入 webfont，靠系统字体」，由用户明确否决：
> 「肯定要用 web 字体啊」。字重数、分发方式、体积预算三项均经用户确认。

**为什么只需要两个字重**：站点实际使用的字重只有 400 / 500 / 600 三种
（`font-normal` 1 处、`font-medium` 1 处、`font-semibold` 13 处）。
CJK 字体的每个字重是一整套独立的分片，多一个字重就多一份完整分片。
因此只发 400（正文）与 600（标题），500 由浏览器就近匹配到 400。

**中文字重是否降一档**：汉字笔画密度高，同一 em 方格内视觉更重，
业界惯例是西文 400 配中文 300–350。但本方案下**不做降档** ——
Noto Sans SC 自身的度量已按全 em 方块设计，同权重下与 Geist 的视觉重量
基本平衡；再降一档会让标题里的汉字明显偏细，与西文拉开过多。

**分片机制**：`@fontsource/noto-sans-sc` 把 CJK 拆成约 120 个**按使用频率
排序**的分片（`noto-sans-sc-0-…` 到 `-119-…`），每个分片带 `unicode-range`。
浏览器只下载当前页面真正用到的分片。实测站内约 240 个不同汉字命中
13 个分片，400 + 600 两个字重合计约 520KB。


**英文斜体（FR-051）**：中文字体没有真正的斜体字形，浏览器合成斜体会让汉字
「倾斜失真」。

> **T006 实施修正**：原计划是「给 Geist 单独声明带 `unicode-range` 的斜体
> `@font-face`」，但**静态 Geist 根本没有斜体字形** ——
> `@fontsource/geist-sans` 的 `files/` 目录下全是 `*-normal.woff2`，
> 一个 italic 文件都没有。方案无从落地。
>
> 改用**可变字体**后问题自然消失：Inter 的 `wght-italic.css` 自带
> `font-style: italic` 的字体文件，`unicode-range` 也天然限定在拉丁区段，
> 汉字永远匹配不到斜体 face。**而且可变字体一份文件覆盖 100–900 全部字重，
> 把原本 9 个静态字重的 CSS import 压成 1 个**，字体请求数与总体积同时下降。

`font-synthesis-style: none` 的作用域（原计划禁止全局禁用）：

> **T006 实测推翻了这个顾虑**。research.md 原本担心「全局禁用会连带破坏
> 回退字体的斜体」—— 该顾虑针对的是**回退字体**（fallback face）。本项目栈里
> 每个字体都是 webfont，**没有任何回退 face**：西文有自己的真斜体文件，
> 唯一的合成风险是中文。
>
> 实测方式：同一行文字渲染两遍（一遍带 `font-synthesis-style: none`，
> 一遍不带），截图像素逐列比对：
>
> | 区域 | 结果 | 结论 |
> | --- | --- | --- |
> | 英文斜体区（x 31–150） | **逐像素完全一致** | 真斜体 face 不受影响 |
> | 中文区（x ≥ 170） | 有差异 | 合成倾斜被成功阻止 |
>
> 因此全局设置 `body { font-synthesis-style: none }` 是安全的。

**基线对齐（FR-050 / SC-005）**：`ascent-override` / `descent-override` 在
**Safari 不支持**（MDN 标为 Limited availability），因此不能依赖它达成
「1 像素以内」的基线精度。正确路径是**选字体**而非加 CSS hack ——
Inter 的 x-height 高，与 Noto Sans SC 的全 em 方块汉字搭配时视觉基线自然接近。
再配合显式 `line-height`（中文正文 1.7–1.8）锁定行盒高度。

> **T006 实测**：正文基线偏差 **0px**（西文 bottom 28.80 / 中文 bottom 28.80），
> 代码块基线偏差 **0px**。

**SC-006 口径（T003 已定案）**：以「**浏览器实际下载的字体**」为准。
实测（headless Chrome 的 `performance.getEntriesByType('resource')`）：

| 类别 | 文件数 | 传输量 |
| --- | --- | --- |
| Noto Sans SC（中文，400 + 600） | 17 | ≈ 520KB |
| Geist Sans + Geist Mono（西文） | 5 | ≈ 122KB |
| **合计** | **22** | **≈ 642KB** |

预算由原 SC-006 的 200KB **放宽到 1MB**（用户确认）。当前 642KB 在预算内。

构建产物 `dist/_astro/` 里共有 232 个字体文件、5.6MB —— 全部是
Noto Sans SC 的分片（120 分片 × 2 字重）加 Geist 的子集。靠 `unicode-range`
筛选，浏览器只取上面 22 个。

> **注意**：下载量**随站内汉字数量线性增长**。当前 240 个汉字命中 13 个分片；
> 内容量大幅增加后需复测。SC-006 的验收命令见 quickstart.md 第七关。

> **T006 实施修正后的口径**：改用 Inter Variable + Noto Sans SC 400 +
> Fira Code，并**去掉字体栈里的本机 CJK 字体**（PingFang SC / 微软雅黑 /
> Hiragino）。中文只发 400 一个字重 —— 400 + 600 一起发要 1090KB，
> 会超出 1MB 预算。
>
> 各页实测体积：
>
> | 页面 | 总量 | 构成 |
> | --- | --- | --- |
> | `/about/` | 47KB | inter 47KB |
> | `/tags/` | 132KB | inter 47KB + noto 84KB |
> | `/` `/blog/` `/archives/` | 666KB | inter 47KB + noto 618KB |
> | `/blog/hello-world/` | 668KB | + fira-code 36KB |
> | `/blog/markdown-vs-mdx/` | 687KB | inter 98KB + fira 36KB + noto 553KB |
> | `/blog/cjk-typography-test/` | 914KB | inter 98KB + fira 36KB + noto 780KB |
> | `/blog/article-structure-guide/` | **960KB** | inter 47KB + fira 36KB + noto 877KB |
>
> 全部在预算内，但最重的一篇（367 个不同汉字）已到 960KB，**距上限只剩
> 64KB** —— 内容量继续增长需重新评估。


**`text-justify` 取值修正（T003）**：计划里写的 `text-justify: inter-ideograph`
**不是合法的 CSS 值** —— 该关键字早在 2013 年就被 CSSWG 从 CSS Text Level 3
中删除，Chrome 解析后返回空串（实测 `el.style.textJustify = 'inter-ideograph'`
→ `""`）。当前规范的合法值只有 `auto | none | inter-word | inter-character`。
中文排版对应的是 `inter-character`（在相邻字符单元之间调整间距），
已改用该值并实测生效（`el.style.textJustify = 'inter-character'` → 保留）。

---

## 决策 4：Markdown 处理器 —— 采用 Astro 7 默认的 Sätteri

**决策**：不配置 `markdown.processor`，使用 Astro 7 的默认 Sätteri 管线，
移除 `@astrojs/markdown-remark` 依赖。

**依据**：Astro Paper 的三个自定义 rehype 插件（`rehypeCallouts` 提示块、
`rehypeTableWrapper` 表格包装、`rehypeInlineToc` 内联目录）全部属于
AstroPaper 特性，按 FR-005 不移植。Astro Micro 不使用任何 remark/rehype 插件，
在 Sätteri 下可直接工作。

**副作用**：Shiki 配置需从 `themes: { light, dark }` 双主题改为
`theme: "css-variables"`（Micro 的做法），否则双主题高亮在 Sätteri 下不生效。

---

## 决策 5：内容集合与路由

**决策**：
- 内容目录 `src/content/posts/` → `src/content/blog/`，一篇文章一个文件
  （`blog/<slug>.md`）。最初沿用 Micro 的 `blog/<name>/index.md` 约定，
  后改为扁平文件 —— 一篇文章一个只装一个 `index.md` 的目录是多余的，
  而文件名已经能表达同样的 slug。URL 不受影响，仍是 `/blog/<slug>/`。
- 前置元数据 `pubDatetime` → `date`；`draft` / `tags` 保留；
  `featured` / `ogImage` 随动态 OG 图一并移除。
- 路由 `src/pages/posts/[...slug]/index.astro` → `src/pages/blog/[...id].astro`。
- **不启用** `projects` 集合（FR-027）。

**依据**：用户明确要求「全面对齐 Micro 的 `blog/` 约定」。站点按新项目对待，
旧 `/posts/<slug>/` 不做重定向（FR-008）。

**注意**：Micro 的 `blog` 集合用 `glob({ pattern: '**/*.{md,mdx}' })` loader，
子目录结构下 `post.id` 会是 `hello-world/index` 这样的路径。Micro 自己的
`getStaticPaths` 用 `params: { id: post.id }` 配 `[...id]` 路由，
可正确生成 `/blog/hello-world/`（catch-all 路由会吞掉 `index` 段）。
沿用 Micro 的写法即可。

---

## 决策 6：文章列表分页

**决策**：**不实现分页**。沿用 Micro 的按年份分组列表。

**依据**：Micro 的 `blog/index.astro` 按年份分组展示全部文章，没有 Pagination 组件
（`grep -rn "Pagination" src/` 无结果）。当前项目有 3 篇文章 + 1 篇草稿，
按规格 FR-005「只保留 Micro 原生功能」，分页不在保留清单内。

**取舍记录**：当前 AstroPaper 版本有分页（`posts.perPage: 8`）。替换后
文章增多时列表会变长。列为**显式非目标**，日后需要时再单独加。

---

## 决策 7：归档页需新写

**决策**：新建 `src/pages/archives/index.astro`，作为新功能实现
（不是移植 AstroPaper 的实现）。

**依据**：FR-028 要求 Archive 图标必须跳转到存在的归档页，而 Astro Micro 没有
归档页。规格 FR-005 禁止移植 AstroPaper 独有功能，归档页恰在其中 ——
但 FR-028 又明确要求该页面存在。**规格内部存在张力**，
按「用户明确要求的导航项优先」处理：写一个全新的归档页。

**实现要点**：复用 Micro 的 `ArrowCard` 展示样式，按年份分组，读取同一个
`blog` 集合。

---

## 决策 8：Giscus 评论

**决策**：采用 Micro 的 `Giscus.astro`，凭据改从 `import.meta.env` 的
`PUBLIC_GISCUS_*` 环境变量读取。

**依据**：Micro 用环境变量 + `giscus.json` 的 `origins` 白名单，
比当前项目的 `src/config/giscus.ts` 硬编码配置更标准。
凭据当前为空 → 评论区不渲染（与现状一致，属既有状态）。

---

## 未决 / 待 tasks 阶段处理

| 项 | 说明 | 状态 |
|---|---|---|
| SC-006 的字体体积口径 | 「浏览器下载的字体」vs「构建产物中最大字体文件」 | **已定（T003）**：取前者，预算放宽到 1MB，实测 642KB |
| `compressHTML` 取值 | `'jsx'`（Astro 7 默认）还是 `true`（保留 Astro 6 行为）。视觉检查后定 | 待 T008 视觉检查 |
| TOC 滚动高亮的实现 | 零框架约束下用原生 `IntersectionObserver`。属 tasks 阶段细节 | **已定（T005）**：原生 `IntersectionObserver` + `requestAnimationFrame` 调度；判定线 132px（顶栏 84px + 余量），与标题跳转落点一致 |
| 中文 `line-height` 与行宽 | 建议 `line-height: 1.8`，正文宽度收紧到约 30–40 个汉字/行 | **已定（T003）**：正文 1.8 / 标题 1.3 / 代码 1.6；正文列固定 34em（实测 544px = 34 汉字/行） |
| 西文族名 | 计划写 `"Geist"`，实际 fontsource 注册的是 `'Geist Sans'` | **已修正（T003）** |
| `text-justify` 取值 | 计划写 `inter-ideograph`（2013 年已从规范删除，浏览器拒绝） | **已修正（T003）**：改用 `inter-character` |

