# Implementation Plan: 用真实内容替换演示内容

**Branch**: `002-replace-demo-content-with-real-articles` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-replace-demo-content-with-real-articles/spec.md`

## Summary

删除站内全部 6 篇演示文章，把首页简介与「关于」页改成作者自己的真实介绍，
把站点元数据与固定页面的文案从模板话术换成针对真实作者的表述，并让站点在
**0 篇文章**的状态下正确渲染。

**技术路线**：内容层为主 —— 删文件、改 frontmatter、改 `src/consts.ts` 的文案。
代码层只做三处小改动（首页「最近文章」区的空判断、标签页计数行的空判断、
`TagCloud` 补草稿过滤），外加一处缺陷修复（`TagCloud` 的草稿标签泄漏会让
生产构建里出现指向 404 的标签链接）与一处健壮性修复（`Intro.astro` /
`about.astro` 在文件缺失时不再让整站构建失败）。

**范围的关键调整**：规格的 User Story 2 与 SC-001～SC-006 预设了「站内有一批
真实文章」。作者确认本轮**不交付文章**（规格 Assumptions 禁止代理编造作者的
经历作为最终稿，缺少作者素材时没有合法的实现路径）。因此本轮结束时站内是
0 篇文章，规格中所有关于「文章集合非空」的验收口径都变成空真。这一偏差已在
下文「已知偏差」中显式记录。

**个人介绍文案的分工**：代理把 `intro.mdx` / `about.mdx` 的 frontmatter 与小节
结构准备好，并在文件里放一段**页面上不可见**的 MDX 写作提示；正文由作者自己
写。站点元数据（`SITE` / `HOME` / `BLOG` / `NOT_FOUND`）由代理改写 —— 那是
规格 FR-006 / FR-012 明确划给本次改动的部分，且只重新组织作者已确认过的
真实信息（名字、软件测试工程师、接口自动化测试、用 AI 做自己的产品、
GitHub、邮箱），不引入任何新的经历。

> **实施期修订**（2026-12-03）：这段话原来列的是「名字、Python、自动化测试、
> API 工具」—— 那是**旧占位简介**里的说法。作者后来把简介与关于页定稿成
> 「软件测试工程师 / 接口自动化测试 / 工作之外用 AI 做自己的产品」，
> **Python 不再出现**。元数据的三句措辞据此重写（research.md 决策 8.4）。

## Technical Context

**Language/Version**: TypeScript 6.0.3 / Astro 7.4.12（沿用当前项目版本）· Node >= 22.23.4（CI 用 24）· pnpm 10.11.0 · MDX 8.1.6

**Primary Dependencies**: astro 7.4.12 · @astrojs/mdx 8.1.6 · @astrojs/rss 4.0.19 ·
@astrojs/sitemap 3.7.5 · @tailwindcss/vite 4.3.5 + tailwindcss 4.3.5 ·
@tailwindcss/typography 0.5.20 · pagefind 1.6.0 + @pagefind/default-ui 1.6.0 ·
@fontsource-variable/inter · @fontsource/noto-sans-sc · @fontsource-variable/fira-code ·
rehype-callouts 2.2.0 · @astrojs/markdown-remark 7.3.10 · @shikijs/transformers 4.6.0

**Storage**: 无数据库。内容为静态文件（`.md` / `.mdx`），构建产物为静态 HTML/CSS/JS

**Testing**: `astro check`（类型）+ `eslint .`（lint）+ `prettier --check .`（格式）+
`pagefind` 索引检查 + 产物文本扫描 + 人工目视（浅色／深色）。无自动化测试套件
—— 本站为静态博客，现有项目亦无测试套件，本轮不引入（原则 I）

**Target Platform**: 静态站点，GitHub Pages（`user.github.io` 仓库，无 base 路径）

**Project Type**: 静态博客站点（Web）

**Performance Goals**: 不变（首屏 JS ≤ 100KB gzip；中文字体 ≤ 1MB 预算；
构建 < 60s）。本轮交付 0 篇文章，产物从 14 个页面减到 6 个，字体与 JS 体积只会下降

**Constraints**: 零客户端框架；纯静态输出，不引入服务端运行时（FR-015）；
界面与文章保持中文，专有名词保留英文（FR-016）；不新增内容集合；不改路由形状；
不引入任何 npm 依赖

**Scale/Scope**: **0 篇发布文章** + 0 篇草稿（现状 5 篇发布 + 1 篇草稿）·
6 个固定页面 · 0 个标签 · 单个开发者维护 · 本轮 2 页个人介绍（结构就绪，正文待作者填）

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 门槛 | 判定 |
|---|---|---|
| I. 最小可用优先交付（不可协商） | 计划以「能上线的 MVP」为目标；可选校验/边界处理/打磨须推迟 | **通过** — 本轮只交付「删干净 + 文案改真」。不引入共享取数助手、不引入空状态文案系统、不引入内容校验脚本、不写自动化测试。代码改动只有 4 处，全是「内容为空时不能出错」所必需 |
| II. 不确定先确认（不可协商） | 歧义处必须先确认，不得猜测 | **通过** — 计划阶段共 5 题交互确认：① 真实文章来源 ② 个人介绍素材来源 ③ 介绍文案的交付方式 ④ 0 篇时的页面表现 ⑤ 草稿在 dev 的可见性。每题都给选项、一次一问 |
| III. 逐任务确认（不可协商） | 一次只做一个任务，完成并汇报后再继续 | **通过（执行期约束）** — tasks.md 须按可独立验证的任务切分，实施时逐个确认。`src/consts.ts` 的三句新文案在任务阶段逐条交作者确认 |
| IV. 决策以选项形式提出 | 决策以交互式选项呈现，一次一问 | **通过** — 5 次确认全部用交互式选项控件，单题单问，未合并 |
| V. 显式非目标（YAGNI） | 计划须显式列出推迟项 | **通过** — 见下方「显式非目标」小节 |
| VI. 越界改动需先确认（不可协商） | 触及公共配置、内容集合、路由约定时先确认 | **通过（经确认）** — 本轮触及 `src/consts.ts`（公共配置）与 `src/pages/about.astro`（固定页路由）。改法见下方「触及其他模块」，已在计划阶段向作者说明并取得确认 |
| VII. 缺陷修复五步流程（不可协商） | 用户报告缺陷时走五步流程 | **不适用** — 本轮不是缺陷修复。但包含一处**自主发现**的缺陷（`TagCloud` 草稿标签泄漏），已完整记录现象、原因与证据（research.md 决策 6），修复方案是单行过滤 |
| VIII. 先查现成方案（不可协商） | 动手前检索现成方案并汇报 | **通过** — 检索范围与结论见下方「现成方案检索」小节 |

**复杂度论证**：本轮没有超出「常规内容替换」的部分。四处代码改动都是
「集合可能为空时不要出错」这一件事的不同表现，每一处都可以单独一行讲清楚。
唯一需要论证的是**不引入共享取数助手** —— 见下方「显式非目标」第 1 条。

### 显式非目标（本次不做）

| # | 推迟项 | 为什么现在不做 |
|---|---|---|
| 1 | 抽出共享的 `getPublishedPosts()` 助手，替掉 7 处重复的 `getCollection` + filter | **这会是最「像样」的工程做法，但恰好是过度设计。** 上游 Astro Micro 自己就没有这个助手 —— 检索确认过（见下）。本仓库的既有惯例就是每个页面自己取一次。加助手要改 7 个调用点、动 `src/pages/` 下的路由文件，属于原则 VI 的越界范围，而当前 4 处改动各自只差一行。**等第三篇真实文章落地、重复开始碍事时再说** |
| 2 | 让草稿在 `pnpm dev` 下可见（FR-013 的字面要求） | 作者已决定保持现状。代价是本地看不到草稿 —— 记为已知偏差 |
| 3 | 删掉 `src/consts.ts` 的 `NUM_PROJECTS_ON_HOMEPAGE` 死字段 | 与本次「内容与文案」无关，且要连带改 `src/types.ts` 的 `Site` 类型。列入待办，等作者单独决定 |
| 4 | 给旧的 6 个演示文章 URL 做重定向 | 规格 Assumptions 明确不做；站点未发布，无既有外链需要保护 |
| 5 | 新建 `projects` 内容集合来展示作者的真实项目 | 规格 Assumptions 明确不引入新集合；章程「附加约束」也要求启用新集合先确认。作者已确认「产品展示柜」指文章里写的产品，不需要专门栏目（research.md 决策 12） |
| 6 | 引入内容校验脚本（检查标题是否含「示例」、摘要是否与正文相关） | 原则 I：不得在需求尚未验证时预先堆砌校验。FR-002 / FR-003 由人工核对即可（quickstart 有清单） |
| 7 | 引入自动化测试套件 | 本站无测试套件；静态博客的内容正确性靠产物扫描 + 人工核对更直接 |
| 8 | 给 0 篇文章的站点加「敬请期待」类的引导文案 | 属于 FR-011 禁止的「描述站点状态」措辞 |
| 9 | 改 `docs/fonts.md` 里字体体积表的**测量方法** | 表里的数字是历史测量，标注清楚即可。真实文章落地后重测一次，那是下一轮的事 |
| 10 | 动态 OG 图、按文章生成社交分享卡 | 属于主题能力扩展，与本次内容替换无关 |

### 触及其他模块（本轮会碰到的范围，原则 VI）

| 触及点 | 改法 | 依据 |
|---|---|---|
| `src/consts.ts`（公共配置与常量） | 改写 `SITE.DESCRIPTION` / `HOME.DESCRIPTION` / `BLOG.DESCRIPTION` 三句；新增 `NOT_FOUND` 导出 | FR-006 / FR-007 / FR-012 明确把站点元数据与页面文案划给本次改动。章程要求新增界面文案写入该文件 |
| `src/pages/about.astro`（固定页路由） | 页面描述从硬编码改为读 `about.data.description` | FR-012 要求描述与页面实际内容一致。硬编码的那份不随作者写的内容变化，且与 `about.mdx` 的 frontmatter 重复 |
| `src/pages/index.astro` / `src/pages/tags/index.astro`（固定页路由） | 各加一处「内容为空则不渲染」的判断 | FR-011 / 决策 3。没有内容的小节不渲染 —— 这条规则已存在于归档页与文章页 |
| `src/components/TagCloud.astro` | 补上草稿过滤 | 修缺陷（research.md 决策 6），同时满足 FR-008 |
| `src/components/Intro.astro` | 缺失文件时不再 `throw` | 规格 Edge Cases「简介缺失」 |
| `src/content.config.ts` | **不动** | schema 无需变更 |
| `src/pages/blog/[...id].astro` / `src/pages/tags/[...id].astro` / `src/pages/rss.xml.js` | **不动** | 取数逻辑无需调整（草稿过滤维持现状） |
| `astro.config.ts` / `src/styles/global.css` / `src/layouts/` | **不动**（仅注释文字） | 路由形状、样式、布局均不变 |

### 现成方案检索（原则 VIII）

检索范围与结论：

| 检索对象 | 结论 |
|---|---|
| 上游 Astro Micro（`trevortylerlee/astro-micro`，源码 fork） | **无可复用的现成方案。** 上游 `src/content/blog/` 下就是 `00-micro-changelog` ～ `08-prev-next-order-example` 这批演示文章 —— 本项目的演示内容正是从这里继承来的。上游没有共享取数助手（每个页面各自 `getCollection` + filter），没有空状态处理。上游的 `TagCloud.astro` 甚至还是个 `<span> </span>` 的桩 —— 本地那个版本是本地重写的 |
| 项目内已有实现（`src/`） | **可直接复用的既有惯例**：代码库通篇用 `length > 0` 判断「没有内容就不渲染」（`blog/[...id].astro` 的目录区、`ArrowCard.astro` 的标签区、`Footer.astro` 的图标区、`TableOfContents*.astro`）。本轮的 4 处改动全部沿用这个惯例，不发明新模式 |
| 已安装依赖 | 无需新增依赖。MDX 的 `{/* ... */}` 注释经**实测**确认不在渲染产物里（构建 0 errors / 0 warnings，`dist/**/*.html` 检索命中 0 次）—— 用它承载给作者的写作提示 |
| 公开现成方案 | 无需。本轮没有需要造轮子的部分 |

**为什么仍需自行实现**：本轮的工作是**内容与文案**，不是能力。没有可复用的
「真实内容替换」工具 —— 这类工作本身就是逐文件的内容决策。唯一有「现成实现」
气味的是共享取数助手，但检索结论是上游与本项目都**没有**这个惯例，加它属于
引入新抽象（原则 V / 原则 VI），已列为显式非目标第 1 条。

### 已知偏差（与规格不符之处，显式记录）

| # | 规格要求 | 实际情况 | 原因 |
|---|---|---|---|
| 1 | FR-013：草稿「在本地开发时可见」 | 草稿在 dev 与 build 下**都**不可见 | 作者决定保持现状。生产构建排除草稿这一半仍然成立；本地可见这一半不成立 |
| 2 | FR-004 / FR-005：首页简介与关于页「MUST 改写为」真实自我介绍 | 本轮交付的是**结构就绪**，正文待作者填写 | 规格 Assumptions 禁止代理编造作者的经历作为最终稿，作者亦选择自己写 |
| 3 | User Story 2 / SC-001～SC-006：预设站内有一批真实文章 | 本轮交付 0 篇 | 同上。空集使这些口径成为空真；真实文章的验收留给下一轮（quickstart 有「下一轮的验证清单」） |
| 4 | Edge Cases「简介缺失：首页应给出可读的提示」 | 缺失时不渲染简介块，**不显示任何提示文字** | 与决策 3「不加文案，只留结构」一致。页面其余部分正常显示，构建不失败 |

**门禁结果**：无违反项（偏差已显式记录并取得作者确认）。Phase 1 设计完成后需重新检查。

### Phase 1 后复核（设计完成后）

| 原则 | 复核结论 |
|---|---|
| I. 最小可用优先交付 | **通过** — Phase 1 的设计产物（data-model / content-contract / quickstart）没有引入额外范围。契约文档只描述既有页面形状与文案来源，未新增规则；quickstart 的 11 关全部是「跑命令看结果」，不含新代码 |
| II. 不确定先确认 | **通过** — 研究阶段没有产生新的技术不确定。Phase 1 里所有「空集合下的行为」都基于实测（0 篇文章时构建成功、6 个页面、RSS 合法、标签页计数行为），不是推测 |
| III. 逐任务确认 | **通过（执行期约束）** — tasks.md 须按可独立验证的任务切分；`src/consts.ts` 的三句文案逐条确认 |
| IV. 决策以选项形式提出 | **通过** — Phase 1 没有需要作者拍板的新决策。`about` 页描述改读 frontmatter 这项已在上文「触及其他模块」中说明并确认 |
| V. 显式非目标 | **通过** — 10 项推迟项已列明，其中「共享取数助手」是本轮唯一被认真考虑过又主动否决的方案，否决理由已记录 |
| VI. 越界改动需先确认 | **通过** — 触及其他模块的 7 处已逐一列出改法与依据，均在计划阶段向作者说明 |
| VII. 缺陷修复五步流程 | **不适用** — 非缺陷修复。自主发现的 `TagCloud` 缺陷已完整记录现象、原因与证据（research.md 决策 6） |
| VIII. 先查现成方案 | **通过** — 检索范围覆盖上游仓库、本项目 `src/`、已装依赖与 MDX 注释行为（实测）。结论已写入上文 |

**复核后的门禁结果**：通过。

## Project Structure

### Documentation (this feature)

```text
specs/002-replace-demo-content-with-real-articles/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/
│   └── content-contract.md   # Phase 1 output (/speckit.plan command)
├── checklists/
│   └── requirements.md  # 规格阶段产出（本命令不修改）
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── consts.ts                    # ★ 改：SITE/HOME/BLOG 的 DESCRIPTION 改写；新增 NOT_FOUND
│                                #   （NUM_PROJECTS_ON_HOMEPAGE 不动 —— 显式非目标第 3 条）
├── content/
│   ├── blog/                    # ★ 删：6 篇演示文章全部删除 → 空目录
│   │   ├── (hello-world.md)          ✗ 删除
│   │   ├── (markdown-vs-mdx.md)      ✗ 删除
│   │   ├── (cjk-typography-test.md)  ✗ 删除
│   │   ├── (article-structure-guide.md) ✗ 删除
│   │   ├── (body-components-example.md) ✗ 删除（内容迁入 docs/content.md）
│   │   └── (draft-example.md)        ✗ 删除（草稿机制保留，仓库不留演示文件）
│   └── info/
│       ├── intro.mdx            # ★ 改：清掉演示正文，留 frontmatter + 小节结构
│       │                        #   + 仅源码可见的 MDX 写作提示（正文待作者填）
│       └── about.mdx            # ★ 改：清掉「这里有什么」式的条目清单
│                                #   留 frontmatter + 三段结构（背景 / 关注方向 / 联系方式）
│                                #   联系方式填 GitHub 与邮箱（站上已有的真实信息）
├── components/
│   ├── TagCloud.astro          # ★ 改：补草稿过滤（修缺陷：草稿标签会指向 404）
│   ├── Intro.astro             # ★ 改：文件缺失时不再 throw，改为不渲染
│   ├── PageFind.astro          # ○ 注释：/blog/hello-world.html → /blog/<slug>.html
│   └── Head.astro              # ○ 注释：同上
├── pages/
│   ├── index.astro             # ★ 改：0 篇时不渲染「最近文章」整个 section
│   ├── about.astro             # ★ 改：描述改读 about.data.description
│   ├── 404.astro               # ★ 改：描述改读 NOT_FOUND.DESCRIPTION
│   ├── tags/index.astro        # ★ 改：0 个标签时不渲染「共 N 个标签」计数行
│   ├── blog/index.astro        # ○ 不改（空 ul 页面上不可见）
│   ├── archives/index.astro    # ○ 不改（空 years 已正确）
│   ├── blog/[...id].astro      # ○ 不改
│   ├── tags/[...id].astro      # ○ 不改
│   └── rss.xml.js              # ○ 不改（0 条目时产出合法 feed）
├── layouts/                    # ○ 不改
├── lib/utils.ts                # ○ 不改
├── content.config.ts           # ○ 不改（schema 无需变更）
└── styles/global.css           # ○ 不改

astro.config.ts                 # ○ 注释：3 处 /blog/hello-world → /blog/<slug>

docs/
├── content.md                  # ★ 改：文件名示例改 <slug>；草稿说明改现状；
│                               #   提示框／表格示例从「链接到文章」改为文档内联
├── fonts.md                    # ★ 改：字体体积表加一行说明（测量对象是已删的演示文章）
└── configuration.md            # ★ 改：SITE.DESCRIPTION 的示例值同步

public/                         # ○ 不改
.github/workflows/deploy.yml    # ○ 不改
```

**Structure Decision**：沿用单项目结构（Option 1），与现状一致 —— 本次不引入
任何新的目录、新的内容集合或新的构建产物。`contracts/` 下只新增一个
`content-contract.md`：本站没有 API，它对外暴露的是一组页面、一份订阅源、
一个搜索索引与一组固定 URL，契约文档描述的正是这些「对外形状」的要求。

## Complexity Tracking

> **无违反项，无需填写。** 本轮唯一的「看起来可以更工程化」的做法是抽出共享
> 取数助手，已在「显式非目标」第 1 条中主动否决并记录了理由 —— 上游 Astro Micro
> 与本项目都没有这个惯例，加它属于引入新抽象与越界改动。
