# Quickstart：验证指南

**日期**：2026-11-28 · **对应规格**：[spec.md](./spec.md)

本指南说明如何跑起改造后的站点，并逐项验证规格中的验收标准。
**不含实现代码** —— 实现细节属于 `tasks.md` 与实现阶段。

---

## 前置条件

| 项 | 要求 |
|---|---|
| Node | >= 22.23.4（推荐 24 LTS）。Astro 在不支持的 Node 版本上直接失败 |
| 包管理器 | pnpm 10.11.0（`corepack enable`） |
| 环境 | macOS / Linux / Windows 均可。构建脚本用 Node 的 `cpSync` 替代 `cp`，跨平台 |

```bash
nvm install 24 && nvm use 24
corepack enable
pnpm install
```

---

## 常用命令

| 命令 | 作用 |
|---|---|
| `pnpm dev` | 开发服务器（`astro dev`） |
| `pnpm build` | `astro check && astro build && pagefind --site dist && node copy-pagefind.mjs` |
| `pnpm preview` | 预览 `dist/` |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier 格式化 |
| `pnpm check` | 仅类型检查（`astro check`） |

**注意**：Pagefind 索引在构建后才存在。`pnpm dev` 下搜索无结果是预期行为，
不是缺陷。

---

## 第一关：构建通过

```bash
pnpm build
```

**预期**：

```
- 0 errors
- 0 warnings
[build] N page(s) built in Xs
Indexed 1 language
Indexed N pages
```

**失败排查**：

| 症状 | 原因 | 处理 |
|---|---|---|
| `ERESOLVE` 提到 `astro` peer | 依赖版本未对齐 | 见 research.md 决策 1 的版本表 |
| `Rolldown failed to resolve import` | 无扩展名子路径导入 | 检查是否误引入 `astro-pagefind` |
| `Property 'id' does not exist on type 'Props'` | `astro-pagefind` v2 的 props 变更 | 同上 —— 本项目不应引入该包 |
| `Type 'number' is not assignable to type 'Weight'` | Satori 字重类型 | 用数字字面量联合 + `as const` |
| 中文标题渲染成方框 | 字体缺中文字形 | 检查 OG 端点是否仍用 `fontData` + `experimental_getFontFileURL` |

---

## 第二关：静态检查

```bash
pnpm lint && pnpm format:check
```

**预期**：无输出即通过。

---

## 第三关：路由可达性

```bash
pnpm build && pnpm preview --port 4321
```

逐个检查（应全部 200）：

```bash
for p in "" "blog/" "blog/hello-world/" "blog/markdown-vs-mdx/" \
         "tags/" "tags/astro/" "archives/" "about/" "search/" "404" \
         "rss.xml" "robots.txt"; do
  printf "%-28s %s\n" "/$p" "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:4321/$p")"
done
```

**预期**：全部 `200`。

**额外检查**：

```bash
# 旧路径应当 404（站点按新项目对待，不做重定向 —— FR-008）
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:4321/posts/hello-world/
# 预期：404

# 草稿不应出现在产物中（FR-009）
ls dist/blog/
# 预期：无 draft-example 目录
```

---

## 第四关：导航栏（FR-020 ~ FR-028）

### 结构与顺序

```bash
curl -s http://localhost:4321/ | python3 -c "
import re, sys
d = sys.stdin.read()
nav = re.search(r'<nav[^>]*>.*?</nav>', d, re.S)
for m in re.finditer(r'<a[^>]*href=\"([^\"]*)\"[^>]*>(.*?)</a>', nav.group(0), re.S):
    label = ' '.join(re.sub(r'<[^>]+>', ' ', m.group(2)).split())
    print(f'{m.group(1):20} {label!r}')
"
```

**预期**：6 个入口，顺序为 博客 → 标签 → 关于 → 归档 → 主题图标 → 搜索图标。
**无 Projects 项**（FR-027）。

界面是中文：文字导航项显示为「博客 / 标签 / 关于 / 归档」，两个图标按钮的
`aria-label` 是「切换主题」与「搜索」。

### 激活态高亮

在每个栏目页检查对应导航项：

| 页面 | 应高亮 |
|---|---|
| `/blog/` | 博客 |
| `/blog/hello-world/` | 博客（FR-023） |
| `/tags/` | 标签 |
| `/about/` | 关于 |
| `/archives/` | 归档 |

首页 `/` 不高亮任何项。

用无头浏览器读取激活项的 class 或 `aria-current="page"`。

### 响应式

视口宽度 375px 下：六个入口全部可达，无横向滚动条（FR-026）。
汉化后标题、四项文字导航与两个图标**仍能排在同一行**（中文文字项比英文窄）；
图标组带 `ml-auto`，万一以后换行会靠右对齐，全部入口仍在视口内。

```bash
# 检查是否出现横向滚动
curl -s http://localhost:4321/ | grep -o 'overflow-x[^;"]*' | head
```

---

## 第五关：文章目录（FR-030 ~ FR-036）

测试文章：`/blog/article-structure-guide/`（14 个标题，含 h2/h3 两级嵌套）。

| 检查项 | 方法 | 预期 |
|---|---|---|
| 位置 | 测量正文与目录的横向坐标 | 目录在正文右侧（`tocLeft >= articleRight`） |
| 层级 | 目视 | h2 顶层、h3 缩进 |
| 滚动高亮 | 滚动到第 3 个 h2，读取目录激活项 | 高亮第 3 项（FR-031） |
| 高亮准确率 | 在整篇文章上均匀取 120 个滚动位置，逐个比对 | ≥ 95%（SC-003） |
| 自动滚动 | 目录长于视口时，看高亮项是否保持在可视区（FR-032） | 是 |
| 锚点跳转 | 点击目录项 | 滚动到对应标题，**标题不被顶栏遮挡**（FR-033） |
| 无标题文章 | 打开无标题的文章 | 无目录、无空白（FR-034） |
| 窄屏 | 375px | 目录不挤压正文，无横向滚动条（FR-035） |

**注意**：页面上有**两个** TOC 实例 —— 侧栏版（`lg` 及以上可见）与窄屏折叠版。
测量时须挑 `getBoundingClientRect().width > 0` 的那一个，否则会量到
`display: none` 的折叠版。

**锚点遮挡的验证**：跳转后测量标题元素的 `getBoundingClientRect().top`，
应 ≥ 顶栏底部（实测 84px）。标题落点实测为 96px。

> **不要同时使用 `scroll-padding-top` 与 `scroll-margin-top`** —— 两者相加，
> 标题会落到 196px。当前实现只用 `html { scroll-padding-top: 6rem }`。

---

## 第六关：页脚（FR-040 ~ FR-044）

```bash
curl -s http://localhost:4321/ | python3 -c "
import re, sys
d = sys.stdin.read()
f = re.search(r'<footer.*?</footer>', d, re.S).group(0)
for m in re.finditer(r'<a[^>]*href=\"([^\"]*)\"[^>]*>(.*?)</a>', f, re.S):
    label = ' '.join(re.sub(r'<[^>]+>', ' ', m.group(2)).split())
    print(f'{m.group(1):40} {label!r}')
"
```

**预期**：GitHub、邮件、RSS 三个图标，各带 `sr-only` 文本标签。
未配置的链接不出现占位图标（FR-041）。

---

## 第七关：字体与排版（FR-050 ~ FR-056）

### 字号

```bash
# 通过 CDP 求值
getComputedStyle(document.documentElement).fontSize
# 预期："15px"（FR-056）
```

### 字体栈顺序

```bash
getComputedStyle(document.body).fontFamily
# 预期以 "Inter Variable" 开头（西文在前 —— 否则中文字体的拉丁字形会吞掉英文）
# 且不含 PingFang SC / Microsoft YaHei / Hiragino（已去掉本机 CJK 字体）
```

### 中文字形无缺字

目视检查中文段落：无方框（tofu）、无缺字（FR-052）。

### 基线对齐

目视检查中英文混排行：中文与英文位于同一基线，行高一致（FR-050）。

**基线偏差 ≤1px 的测量方法**：在同一行内放置一个西文字符与一个汉字，
用 `getBoundingClientRect().bottom` 比较两者的基线位置。

### 英文斜体（FR-051）

检查 `<em>` 内的英文：应为真斜体；`<em>` 内的汉字应保持正立（不倾斜）。

**真斜体的判定**：真斜体来自 `@font-face` 的 `font-style: italic` face，
不受 `font-synthesis-style` 影响；合成斜体则会随之消失。逐个比对宽度：

```bash
const em = document.querySelector('article em');
const before = em.getBoundingClientRect().width;
em.style.fontSynthesisStyle = 'none';
const after = em.getBoundingClientRect().width;
// 预期：两者相同（英文真斜体），说明宽度未因关闭合成而改变
```

**汉字正立的判定**：同法比对含中文的 `<em>`，宽度应保持不变。

**已加载的字体 face**：

```bash
[...new Set([...document.fonts].filter(f => f.status === 'loaded')
  .map(f => f.family + '|' + f.style))]
# 预期包含 "Inter Variable|normal"、"Inter Variable|italic"、
#          "Noto Sans SC|normal"、"Fira Code Variable|normal"
# 且不含 "Noto Sans SC|italic"（中文没有斜体 face）
```

### 字体体积（SC-006）

中文字体以 webfont 形式下发（Noto Sans SC，**仅 400 一个字重**，自托管）。
`@fontsource/noto-sans-sc` 把 CJK 拆成约 120 个**按使用频率排序**的分片，
每个分片带 `unicode-range`，浏览器只下载当前页面真正用到的分片。

> 只发 400 是因为体积：400 + 600 一起发要 1090KB，超出 1MB 预算。
> 标题的 600 由浏览器合成（`font-synthesis-weight` 保持默认）。

```bash
# 产物里共有多少字体文件（分片 × 字重 × 子集）
ls dist/_astro/*.woff2 | wc -l

# 单个字重所有分片的总量（预算参考）
du -ch dist/_astro/noto-sans-sc-*-400-normal*.woff2 | tail -1
```

**首屏实际下载量**需要用浏览器测（`unicode-range` 只在客户端生效）：

```bash
pnpm build && pnpm preview --port 4321
```

用 headless Chrome 读 `performance.getEntriesByType('resource')`，过滤
`.woff2` 并按文件名区分 `noto-sans-sc`（中文）、`inter`（西文）、
`fira-code`（等宽）。

**预期**：

| 页面 | 字体合计 | 构成 |
|---|---|---|
| `/about/` | 47KB | inter 47KB |
| `/tags/` | 132KB | inter 47KB + noto 84KB |
| `/` `/blog/` `/archives/` | 666KB | inter 47KB + noto 618KB |
| `/blog/hello-world/` | 668KB | + fira-code 36KB |
| `/blog/markdown-vs-mdx/` | 687KB | inter 98KB（含斜体）+ fira 36KB + noto 553KB |
| `/blog/cjk-typography-test/` | 914KB | inter 98KB + fira 36KB + noto 780KB |
| `/blog/article-structure-guide/` | **960KB** | inter 47KB + fira 36KB + noto 877KB |

全部在 1MB 预算内。**最重的一篇（367 个不同汉字）已到 960KB，距上限只剩
64KB** —— 分片命中数随内容量线性上升，新增大量中文内容后必须复测。

---

## 第八关：功能完整性（FR-004、SC-008）

| 功能 | 验证 |
|---|---|
| 文章列表 | `/blog/` 按年份分组展示 |
| 标签页 | `/tags/` 列出全部标签；`/tags/<tag>/` 正确筛选 |
| 归档页 | `/archives/` 按年份分组，与 `/blog/` 的文章集合一致 |
| 搜索 | 点击顶栏放大镜（或按 `/` / `Cmd+K`）弹开搜索框，输入关键词后出现结果（需先 `pnpm build`） |
| RSS | `/rss.xml` 含文章条目，`<language>` 为 `en` |
| 站点地图 | `/sitemap-index.xml` 存在，URL 不含 `/posts/` |
| 代码高亮 | 文章中的代码块有语法着色 |
| 主题切换 | 顶栏单个按钮在浅色 / 深色之间切换，刷新后保持；未手动选择前跟随系统 |
| 评论 | 无 Giscus 凭据时不渲染评论区（当前预期） |

**sitemap 验证**：

```bash
curl -s http://localhost:4321/sitemap-0.xml | grep -o '/posts/' | head
# 预期：无输出
```

---

## 第九关：主题切换与 FOUC

```bash
# 切换到深色后刷新，检查是否有闪烁
# 关键：html 元素应尽早带上 .dark class
curl -s http://localhost:4321/ | grep -o 'class="[^"]*dark[^"]*"'
```

目视：切换主题后页面**不应**先闪一下浅色再变深色（FOUC）。

---

## 无头浏览器验证脚本

```js
// 用 Chrome DevTools Protocol 批量检查
// 启动：Chrome --headless --remote-debugging-port=9222 <url>
const results = await cdp.evaluate(`JSON.stringify({
  navItems: [...document.querySelectorAll('header nav a')].map(a => ({
    href: a.getAttribute('href'),
    text: a.textContent.trim(),
    current: a.getAttribute('aria-current'),
  })),
  fontSize: getComputedStyle(document.documentElement).fontSize,
  bodyFont: getComputedStyle(document.body).fontFamily,
  hasFontTag: !!document.querySelector('head font'),
  tocActive: document.querySelector('[data-toc-active]')?.textContent ?? null,
}, null, 2)`);
```

---

## 完整验收清单

替换完成后，逐条勾选：

- [x] `pnpm build` 通过，0 errors 0 warnings
- [x] `pnpm lint` 与 `pnpm format:check` 干净
- [x] 8 条主要路由全部 200，草稿不在产物中
- [x] `/posts/<slug>/` 返回 404
- [x] 导航 5 项，顺序正确，无 Projects
- [x] 6 个页面的激活态高亮正确
- [x] 375px 下无横向滚动条
- [x] TOC 在右侧，滚动高亮准确，锚点不被顶栏遮挡
- [x] 页脚 3 个图标，标签完整，靠右排列
- [x] 根字号 15px，中文无缺字，基线对齐
- [x] `<head>` 中无 `<Font>` 标签
- [x] 主题切换生效（顶栏单按钮，太阳 / 月亮两图标），无 FOUC
- [x] AstroPaper 专有文件残留数为 0

---

## 验收记录（T008，2026-11-29）

### 命令行结果

| 项 | 结果 |
|---|---|
| `pnpm build`（干净状态） | 0 errors / 0 warnings / 0 hints，13 页，构建耗时约 5s |
| `pnpm lint` | 无输出 |
| `pnpm format:check` | All matched files use Prettier code style! |
| 构建可复现性 | 删除 `dist/` 与 `node_modules/.astro/` 后重跑，437 个产物的 SHA-256 **逐个一致** |
| 主要路由 | `/` `/blog/` `/blog/<slug>/` `/tags/` `/tags/<tag>/` `/archives/` `/about/` `/rss.xml` `/robots.txt` 全部 200 |
| 应 404 的路径 | `/posts/hello-world/` `/posts/` `/search/` `/projects/` `/404` 全部 404 |
| 草稿 | `dist/blog/` 下无 `draft-example` |

### 逐条成功标准

| 编号 | 内容 | 实测 |
|---|---|---|
| SC-001 | 与 Astro Micro 的布局、配色、动画一致 | 六页浅色／深色截图逐页目视通过；结构标记（`<header>` × 1、`<main>` × 1、`<footer>` × 1、`<nav>` × 2 —— 文字导航与图标导航各一个）全部一致 |
| SC-002 | 导航六项可点击、跳转正确、高亮正确 | 6 项（5 链接 + 1 按钮），顺序 `/blog/` → `/tags/` → `/about/` → `/archives/` → 搜索；7 个页面的 `aria-current="page"` 全部落在正确项上；首页不高亮任何项 |
| SC-003 | 目录高亮准确率 ≥ 95% | **100%**（121/121 个滚动位置，按组件的实际判定规则 `READING_LINE = 132` 计算）；点击 14 个目录项，高亮与落点 **14/14 一致** |
| SC-004 | 点击目录条目后标题可见且不被顶栏遮挡 | 100%（14/14）；顶栏底 84px，标题落点 96px |
| SC-005 | 中文无方框缺字；中英文基线偏差 ≤ 1px | 正文 **0px**、代码块 **0px**；对比度浅色 9.66:1、深色 12.09:1 |
| SC-006 | 首屏中文字体资源 ≤ 1MB | 512KB（`/tags/`）～ **1226KB**（`/blog/article-structure-guide/`）；界面汉化后重测（原表是汉化前的，`/about/` 当时还是英文只有 47KB）。**已超出 1MB**：汉字变多 + 发真 500 字面所致 |
| SC-007 | 既有中文文章无回归 | 三篇文章的正文与原 AstroPaper 版本**逐字相同**；frontmatter 等价（`pubDatetime` → `date`）；源码与产物中 U+FFFD 均为 0；日期解析正确、按时间倒序 |
| SC-008 | 原生功能完整 | 列表／标签（3 个，筛选正确）／归档（与列表文章集合一致）／搜索／RSS／站点地图（12 条 URL）／代码高亮（Shiki 42 个着色 span）／主题切换 全部正常；无 Giscus 凭据时不渲染评论区 |
| SC-009 | 窄屏可达 | 375 / 768 / 1024 / 1440px 均无横向滚动；375px 下 6 个导航入口全部可见（图标换到第二行靠右）；目录回退为正文上方的折叠块 |
| SC-010 | 键盘可达 | `<nav>` 内 6 项全部可聚焦；焦点环可见（`outline: auto 1px`）；Tab 可移动焦点；搜索弹窗打开后焦点落在输入框；目录 14 项与正文链接均可聚焦 |
| SC-011 | 根字号 15px | `getComputedStyle(document.documentElement).fontSize === "15px"` |
| SC-012 | AstroPaper 专有文件残留数为 0 | 删除清单中的 19 个路径全部不存在；`package.json` 无相关依赖；全仓库仅剩 3 处解释性注释提及 "AstroPaper" |
| SC-013 | 无重复构建 | 两次干净构建的 437 个产物 SHA-256 完全一致 |

### 复核中确认的非缺陷

以下是**验证脚本本身的判据过窄**导致的误报，实现无问题：

| 现象 | 实际情况 |
|---|---|
| 归档图标链接没有 `aria-label` | 它用 `<span class="sr-only">Archives</span>` 提供可访问名，与搜索按钮的 `aria-label` 两种写法都合法 |
| 目录层级检查不到 `data-depth` | 层级由嵌套 `<ul>` 表达（10 个一级 + 4 个二级，二级缩进 12px），不是 `data-depth` 属性 |
| 目录面板 `position: static` | sticky 挂在 `.toc-floating > *`（面板本身）上，实测 `position: sticky; top: 96px`，滚动到 2000px 时仍停在 96px |
| 375px 下「目录挤压正文」 | 窄屏时可见的是**正文上方**的折叠版目录（`inArticle: false`），侧栏版已隐藏 |
| 首页与 `/blog/` 没有 `<h1>` | 这是 Astro Micro 上游的结构（标题在顶栏），SC-001 要求与上游一致 |

### `astro preview` 的 sitemap 404（**既有问题，非本次回归**）

`astro preview` 上 `/sitemap-index.xml` 与 `/sitemap-0.xml` 都返回 404，
但 `dist/` 里两份文件都正确存在，用普通静态服务器（`python3 -m http.server`）
访问同一份产物则是 200。

已用 `backup-before-astro-micro`（原始 AstroPaper 版本）单独构建验证：
**原版本表现完全相同**。因此这是 `astro preview` 自身的行为，与本次替换无关。
部署到 GitHub Pages 后由静态托管直接提供 `dist/`，不受影响。

### sitemap 与 RSS 内容

| 项 | 结果 |
|---|---|
| sitemap URL 数 | 12 条 |
| 含 `/posts/` | 否 |
| 含 `/blog/` `/tags/` `/archives/` `/about/` | 是 |
| 含草稿、`/projects/` | 否 |
| RSS 条目数 | 4 条（与 blog 集合一致） |
| `<language>` | `en` |
| robots.txt 的 Sitemap 行 | `https://dengmingcong.github.io/sitemap-index.xml` |

