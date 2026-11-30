# Implementation Plan: 整体改用 Astro Micro 主题

**Branch**: `feature/001-astro-micro-theme-migration` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-astro-micro-theme-migration/spec.md`

## Summary

把博客主题从 AstroPaper **整体替换**为 Astro Micro（`trevortylerlee/astro-micro`，MIT），
并在替换后追加三项改造：顶栏导航改造成 flo-bit/blog-template 的样式并支持激活态高亮、
文章 TOC 从正文上方折叠改为右侧固定且跟随滚动高亮、页脚联系图标改用 flo-bit 的图标集，
同时解决中英文混排的字体搭配问题。

**技术路线**：不做增量改造 —— 删除 AstroPaper 的全部组件、样式与工具函数，
以 Astro Micro 的源码为基线重建 `src/`，再在 Micro 的结构上施加上述改造。
内容层同时从 `src/content/posts/`（`pubDatetime`）迁移到 Micro 约定的
`src/content/blog/`（`date`），文章 URL 从 `/posts/<slug>/` 变为 `/blog/<slug>/`。
本站尚未对外发布，不提供旧路径重定向。

## Technical Context

**Language/Version**: TypeScript 6.0.3 / Astro 7.4.12（沿用当前项目版本）· Node >= 22.23.4（CI 用 24）· pnpm 10.11.0

**Primary Dependencies**: astro 7.4.12 · @astrojs/mdx 8.1.6 · @astrojs/rss 4.0.19 ·
@astrojs/sitemap 3.7.5 · @tailwindcss/vite 4.3.5 + tailwindcss 4.3.5 ·
@tailwindcss/typography 0.5.20 · pagefind 1.6.0 + @pagefind/default-ui 1.6.0 ·
shiki（astro 内置）· @fontsource/geist-sans + @fontsource/geist-mono（待研究确认）

**Storage**: 无数据库。内容为静态文件（Markdown/MDX），构建产物为静态 HTML/CSS/JS

**Testing**: `astro check`（类型）+ `eslint .`（lint）+ `prettier --check .`（格式）+
无头浏览器手工验证（DOM/样式/截图）。无自动化测试套件 —— 本站为静态博客，
现有项目亦无测试套件，不引入

**Target Platform**: 静态站点，GitHub Pages（`user.github.io` 仓库，无 base 路径）

**Project Type**: 静态博客站点（Web）

**Performance Goals**: 首屏 JS 体积 ≤ 100KB（gzip）；中文字体资源 ≤ 200KB（单字重压缩后）；
Lighthouse Performance 保持 90+；构建耗时 < 60s

**Constraints**: 零客户端框架（Astro Micro 定位为零框架，本项目同样不引入 Svelte/React）；
纯静态输出，不引入服务端运行时；不引入任何外部计数/统计服务

**Scale/Scope**: 3 篇文章 + 1 篇草稿；4 个顶层栏目（Blog / Tags / About / Archive）
+ 1 个搜索入口；单个开发者维护

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 门槛 | 判定 |
|---|---|---|
| I. 最小可用优先交付（不可协商） | 计划必须以「能上线的 MVP」为目标；可选校验/边界处理/打磨须推迟 | **通过** — 范围仅含主题替换 + 三项改造。无阅读次数、无 Projects 栏目、无归档页移植。TOC 滚动高亮、字体优化均列为独立后续项，非阻塞上线 |
| II. 不确定先确认（不可协商） | 歧义处必须先确认，不得猜测 | **通过** — 两轮澄清共 8 问已覆盖：替换方式、内容约定、URL、功能取舍、字号、阅读次数、Projects、Archive 呈现 |
| III. 逐任务确认（不可协商） | 一次只做一个任务，完成并汇报后再继续 | **通过（执行期约束）** — tasks.md 须按可独立验证的任务切分，实施时逐个确认 |
| IV. 决策以选项形式提出 | 决策以交互式选项呈现，一次一问 | **通过** — 澄清阶段已逐题交互确认 |
| V. 显式非目标（YAGNI） | 计划须显式列出推迟项 | **通过** — 见下方「显式非目标」小节 |

**复杂度论证**：本次唯一超出「常规主题替换」的部分是「整体删除 AstroPaper 全部代码后重建」。
这不是过度设计 —— 用户已明确要求「完全放弃 AstroPaper，不要在 AstroPaper 的基础上改」。
若改为增量改造，将产生两套并存的样式体系与组件，冲突面更大、长期维护成本更高。

**显式非目标（本次不做）**：
- 阅读次数统计与显示（用户已取消）
- Projects 栏目 / 项目集合
- AstroPaper 独有功能的移植：归档页、动态 OG 图、「编辑此页」、分享按钮、图片放大预览
- 旧 `/posts/<slug>/` 路径的重定向兼容
- 自动化测试套件的引入
- Astro Micro 上游同步策略的确定（属后续独立决策）

**门禁结果**：无违反项。Phase 1 设计完成后需重新检查。

### Phase 1 后复核（设计完成后）

| 原则 | 复核结论 |
|---|---|
| I. 最小可用优先交付 | **通过** — Phase 1 的设计产物未引入额外范围。TOC 滚动高亮、字体子集化均作为独立任务而非阻塞项。分页明确列为非目标 |
| II. 不确定先确认 | **通过** — 研究阶段发现的 8 项技术不确定（依赖版本、astro-pagefind、字体体积口径、compressHTML 取值等）已在 research.md 中记录决策与依据；其中「SC-006 字体体积口径」与「compressHTML 取值」属实现细节，标注为 tasks 阶段的确认项 |
| III. 逐任务确认 | **通过（执行期约束）** — tasks.md 须按可独立验证的任务切分 |
| IV. 决策以选项形式提出 | **通过** — 澄清阶段已逐题交互确认；本计划阶段的技术决策依据充分，无需追加提问 |
| V. 显式非目标 | **通过** — 分页、动态 OG 图、编辑链接、分享按钮、图片放大预览、旧路径重定向，均已在「显式非目标」中列明 |

**复核后新增的两项范围确认点**（不构成违反，但需在 tasks 阶段与用户确认）：

1. **SC-006 的字体体积口径** —— 「浏览器下载的字体」与「构建产物中最大字体文件」
   是两个不同的指标。现状：浏览器不下载中文字体（`dist/index.html` 无 `<Font>` 标签），
   1.1MB 的 CJK 字体仅用于构建期渲染 OG 图。因此若口径是前者，现状已达标；
   若后者，则需引入字体切片方案（`@fontsource-variable/noto-sans-sc` 的 97 个预切片，
   或构建期 `pyftsubset`）。**后者会增加一个独立任务**，需确认。
2. **`compressHTML` 取值** —— Astro 7 默认 `'jsx'` 会去掉行内元素间的空格。
   Micro 的模板在 Astro 6 下构建正常，迁到 Astro 7 后可能出现细微空格差异。
   需目视检查后决定是否设 `compressHTML: true`。

**最终门禁结果**：通过。

## Project Structure

### Documentation (this feature)

```text
specs/001-astro-micro-theme-migration/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

整体替换后的目标结构（以 Astro Micro 为骨架，删除 AstroPaper 全部文件）：

```text
src/
├── components/          # 来自 Astro Micro，按需裁剪
│   ├── ArrowCard.astro          # 列表条目卡片
│   ├── BackToPrevious.astro     # 返回链接
│   ├── BackToTop.astro          # 回到顶部
│   ├── CodeCopyButton.astro     # 代码复制按钮
│   ├── Container.astro          # 窄栏容器（max-w-sm）
│   ├── FormattedDate.astro      # 日期格式化
│   ├── Giscus.astro             # 评论（凭据为空时不渲染）
│   ├── Header.astro             # ★ 改造：导航栏
│   ├── HeaderLink.astro         # ★ 改造：导航项 + 激活态高亮
│   ├── Head.astro               # SEO meta
│   ├── Layout → layouts/
│   ├── Link.astro               # 带下划线样式的链接
│   ├── PageFind.astro           # ★ 改造：搜索（保留 AstroPaper 的 translations）
│   ├── TableOfContents.astro    # ★ 改造：右侧固定 + 滚动高亮
│   ├── TableOfContentsHeading.astro
│   ├── Tag.astro
│   └── Footer.astro             # ★ 改造：flo-bit 风格联系图标
├── consts.ts            # 站点常量（SITE / HOME / BLOG / SOCIALS）
├── content/
│   ├── blog/            # ★ 新目录：文章（从 posts/ 迁移，字段 pubDatetime → date）
│   │   ├── hello-world/
│   │   ├── markdown-vs-mdx/
│   │   └── draft-example/
│   └── info/
│       └── about.mdx    # 关于页
├── content.config.ts    # ★ 只有 blog 集合（不启用 projects）
├── layouts/
│   ├── Layout.astro
│   └── PostLayout.astro     # ★ 新增：文章页布局（容纳右侧 TOC）
├── lib/
│   └── utils.ts         # cn() / formatDate() / readingTime()
├── pages/
│   ├── index.astro      # 首页
│   ├── 404.astro
│   ├── blog/
│   │   ├── index.astro  # 文章列表
│   │   └── [...id].astro# ★ 文章详情（URL: /blog/<slug>/）
│   ├── tags/
│   │   ├── index.astro
│   │   └── [...id].astro
│   ├── archives/        # ★ 归档页（Micro 无此功能，需新写）
│   │   └── index.astro
│   ├── rss.xml.js
│   └── robots.txt.ts
├── styles/
│   └── global.css       # Tailwind 4 + @theme 字体变量 + 主题切换
└── types.ts             # Site / Metadata / Socials 类型

public/
├── favicon.ico / favicon.svg / og-default.jpg   # 沿用现有
└── ...                                            # Micro 的静态资源

astro.config.ts           # ★ 重写：Tailwind 4 + MDX + sitemap + shiki
astro.config.mjs          # 删除（与 astro.config.ts 二选一）
tsconfig.json              # 路径别名 @/* → ./src/*
package.json               # ★ 依赖调整
```

**Structure Decision**：单项目结构（Option 1）。博客站点无需前后端分离或 monorepo。
选择 Astro Micro 的 `src/components` + `src/layouts` + `src/pages` + `src/lib` 四层布局，
`@/*` 指向 `./src/*`（与 Micro 一致，替代当前的 `@/astro-paper.config` 特殊别名）。

**删除清单**（AstroPaper 专有，替换后 MUST NOT 残留 —— 对应 FR-010 / SC-012）：

```text
src/components/     Breadcrumb, Card, Comments, Datetime, Footer(旧), Header(旧),
                    LinkButton, Main, Pagination, ResponsiveTable, Socials, Tag(旧)
src/config.ts       AstroPaper 配置导出
src/config/giscus.ts
src/custom/         BodyEnd, Head, PostEnd
src/i18n/           format, index, lang/en, types
src/layouts/        Layout(旧), PostLayout(旧)
src/pages/          全部（AstroPaper 的路由结构整体废弃）
src/styles/         global.css(旧), theme.css, typography.css
src/utils/          全部 AstroPaper 工具函数
src/assets/icons/   AstroPaper SVG 图标集
src/remark-collapse.d.ts
astro-paper.config.ts
src/types/config.ts
```

> **例外**：`copy-pagefind.mjs` 虽在原删除清单中，但它是跨平台构建工具
> （用 `node:fs` 的 `cpSync` 复制 Pagefind 索引，Windows 上没有 `cp`），
> 与 AstroPaper 主题无关。T001-12 已重建并保留。

## Complexity Tracking

> 无违反项，无需填写。整体替换的复杂度已在 Constitution Check 中论证。
