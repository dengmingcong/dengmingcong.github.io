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

**预期**：5 个入口，顺序为 Blog → Tags → About → 归档图标 → 搜索图标。
**无 Projects 项**（FR-027）。

### 激活态高亮

在每个栏目页检查对应导航项：

| 页面 | 应高亮 |
|---|---|
| `/blog/` | Blog |
| `/blog/hello-world/` | Blog（FR-023） |
| `/tags/` | Tags |
| `/about/` | About |
| `/archives/` | 归档图标 |

首页 `/` 不高亮任何项。

用无头浏览器读取激活项的 class 或 `aria-current="page"`。

### 响应式

视口宽度 375px 下：五个入口全部可达，无横向滚动条（FR-026）。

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
# 预期："16px"（FR-056）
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
| 三态主题 | 浅色 / 深色 / 跟随系统三个按钮均生效，刷新后保持 |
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

- [ ] `pnpm build` 通过，0 errors 0 warnings
- [ ] `pnpm lint` 与 `pnpm format:check` 干净
- [ ] 8 条主要路由全部 200，草稿不在产物中
- [ ] `/posts/<slug>/` 返回 404
- [ ] 导航 5 项，顺序正确，无 Projects
- [ ] 6 个页面的激活态高亮正确
- [ ] 375px 下无横向滚动条
- [ ] TOC 在右侧，滚动高亮准确，锚点不被顶栏遮挡
- [ ] 页脚 3 个图标，标签完整
- [ ] 根字号 16px，中文无缺字，基线对齐
- [ ] `<head>` 中无 `<Font>` 标签
- [ ] 三态主题切换生效，无 FOUC
- [ ] AstroPaper 专有文件残留数为 0
