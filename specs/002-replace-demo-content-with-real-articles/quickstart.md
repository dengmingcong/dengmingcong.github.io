# Quickstart：验证指南

**日期**：2026-12-02 · **对应规格**：[spec.md](./spec.md) · **契约**：[contracts/content-contract.md](./contracts/content-contract.md)

本指南说明如何逐项验证「用真实内容替换演示内容」这次改动。

**不含实现代码** —— 实现细节属于 `tasks.md` 与实现阶段。

---

## 前置条件

| 项 | 要求 |
|---|---|
| Node | >= 22.23.4（推荐 24 LTS） |
| 包管理器 | pnpm 10.11.0（`corepack enable`） |
| 环境 | macOS / Linux / Windows 均可 |

```bash
nvm install 24 && nvm use 24
corepack enable
pnpm install
```

---

## 常用命令

| 命令 | 作用 |
|---|---|
| `pnpm dev` | 开发服务器（`astro dev`，默认 http://localhost:4321） |
| `pnpm build` | `astro check && astro build && pagefind --site dist && node copy-pagefind.mjs` |
| `pnpm preview` | 预览 `dist/` |
| `pnpm lint` | ESLint |
| `pnpm format:check` | Prettier 只检查 |
| `pnpm check` | 仅类型检查（`astro check`） |

> **注意**：Pagefind 索引在 `pnpm build` 之后才存在。`pnpm dev` 下搜索无结果
> 是预期行为，不是缺陷。

> **本次的预期产物形态**：站内 **0 篇文章**。构建产物是 **6 个 HTML 页面**
> （首页、博客列表、归档、标签、关于、404）加 `rss.xml`、`robots.txt`、
> `sitemap-*.xml`。这不是构建失败，是本轮交付的**目标形态**。

---

## 第一关：构建通过（0 篇文章下）

```bash
pnpm build
```

**预期**：

```
- 0 errors
- 0 warnings
[build] 6 page(s) built in Xs
Indexed 1 language
Indexed 6 pages
```

**为什么是 6 个页面**：`src/content/blog/` 为空 → 不生成任何 `/blog/<slug>` 路由，
也不生成任何 `/tags/<tag>` 路由。剩下 6 个固定页面照常生成。

**验证产物确实没有文章页**：

```bash
ls dist/blog/ 2>/dev/null && echo "有文章页，异常" || echo "无文章页 ✓"
ls dist/*.html | wc -l    # 应为 6
```

**失败排查**：

| 症状 | 原因 | 处理 |
|---|---|---|
| `Invalid input: expected string, received undefined` | `blog` 或 `info` 集合缺必填字段 | 检查 `src/content/info/*.mdx` 的 frontmatter |
| `src/content/info/intro.mdx is missing` | 文件被误删 | 恢复文件；本轮它应当存在 |
| `getStaticPaths()` 报错 | 删文章时误改了路由文件 | `src/pages/blog/[...id].astro` 与 `src/pages/tags/[...id].astro` 本轮**不应**被修改 |
| `astro check` 报 `NOT_FOUND` 未定义 | `src/consts.ts` 漏了新增的导出 | 补上 `NOT_FOUND` |

---

## 第二关：静态检查

```bash
pnpm lint && pnpm format:check
```

**预期**：无输出即通过。

---

## 第三关：路由可达性与旧 URL 落 404

```bash
pnpm build && pnpm preview --port 4321 &
sleep 3
```

**应全部 200 的路径**（注意：URL **不带结尾斜杠**）：

```bash
for p in "" "blog" "tags" "archives" "about" "rss.xml" "robots.txt"; do
  printf "%-14s %s\n" "/$p" "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:4321/$p")"
done
```

**预期**：全部 `200`。

**应全部 404 的路径**（被删除的演示文章，FR-014）：

```bash
for p in "blog/hello-world" "blog/markdown-vs-mdx" "blog/cjk-typography-test" \
         "blog/article-structure-guide" "blog/body-components-example" \
         "blog/draft-example"; do
  printf "%-32s %s\n" "/$p" "$(curl -s -o /dev/null -w '%{http_code}' "http://localhost:4321/$p")"
done
```

**预期**：全部 `404`。且响应体是站点的 404 页（含「404：页面不存在」），
不是服务器的默认错误页。

> **补充核对**：404 响应必须来自 `dist/404.html`。可用
> `curl -s http://localhost:4321/blog/hello-world | grep -q "页面不存在"` 验证。

**不存在的标签页也应是 404**：

```bash
curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:4321/tags/Python"   # 404（无文章即无该标签）
```

---

## 第四关：演示措辞扫描

FR-011 / SC-008 要求站内任意页面不出现「示例」「测试」「占位」「待补充」等
**描述站点状态的措辞**。

注意那个限定语 —— 被禁的是「描述站点状态的措辞」，不是这几个字本身。
「自动化**测试**」是作者的技术领域词，出现在站点描述与真实文章里都是正常的，
不能算违规。所以这一关分两档扫。

### 4.1 精确档 —— 必须 0 命中

这些是演示内容特有的措辞，没有任何正当用途：

```bash
pnpm build >/dev/null 2>&1
grep -rno -E "示例文章|正文组件示例|排版测试|测试文章|这篇是草稿|这里有什么|待补充|占位" dist/ \
  || echo "未命中 ✓"
```

**预期**：`未命中 ✓`。

### 4.2 宽泛档 —— 每一条都要人工判读

```bash
grep -rnoE ".{0,14}(示例|测试|占位|待补充|演示).{0,14}" dist/ \
  || echo "未命中 ✓"
```

**预期**：输出为空；或每一条都经得起判读 —— 它要么不是描述站点状态的措辞
（是技术领域词），要么根本不在可见文本里。

> **必须带上下文扫**。`grep -o` 只打印匹配到的那几个字，打出来就是「测试」
> 两个字，看不到它前面是不是「自动化」，也就没法排除。`.{0,14}` 带上前后
> 上下文，每条命中才看得懂。
>
> 用整行 `grep -rn` 再 `grep -v` 排除也能工作，但那是**按行**排除 —— 同一行
> 里既有合法的「自动化测试」又有真的违规时，整行会被一起丢掉，违规就藏住了。
>
> 目前已知的合法领域词：「自动化测试」「软件测试工程师」「接口自动化测试」。
> 真实文章落地后若出现「性能测试」「单元测试」「测试覆盖率」等，同样属于技术
> 领域词，按同样方式判读。

**同时扫源码里的演示文章残留**（FR-001 / SC-001）：

```bash
ls src/content/blog/                                  # 只应有 _template.md
grep -rn "hello-world\|markdown-vs-mdx\|cjk-typography-test\|article-structure-guide\|body-components-example\|draft-example" \
     src/ docs/ || echo "无残留 ✓"
```

**预期**：内容目录里只有 `_template.md`（文章模板，作者中途追加的需求，Phase 7）；
源码与文档里无残留引用。

> `src/components/Head.astro`、`src/components/PageFind.astro`、
> `astro.config.ts` 里的注释本轮已从 `hello-world` 换成 `<slug>` 通用写法，
> 所以上面这条扫描应当干净。
>
> `docs/fonts.md` 的字体体积表里**会**命中那 4 个演示文章的路径 —— 那是
> 有意保留的：那张表测量的就是这些页面，数字是字体预算的历史参考，表下
> 已注明「测量对象是已删除的演示文章」。

---

## 第五关：空状态的可见文本核对

0 篇文章时，四个页面**只保留结构，不出现描述状态的文字**（research.md 决策 3）。

**逐页提取可见文本**：

```bash
for p in index blog archives tags; do
  echo "=== /$p ==="
  python3 - "dist/$p.html" <<'PY'
import re, sys
h = open(sys.argv[1], encoding="utf-8").read()
body = re.search(r"<body.*?</body>", h, re.S).group(0)
body = re.sub(r"<script.*?</script>", "", body, flags=re.S)
body = re.sub(r"<svg.*?</svg>", "", body, flags=re.S)
body = re.sub(r"<style.*?</style>", "", body, flags=re.S)
print(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", body)).strip())
PY
done
```

**预期**：

| 页面 | 可见文本里**不应**出现 |
|---|---|
| `/` | 「最近文章」（0 篇时整个区不渲染） |
| `/blog` | 任何列表项 |
| `/archives` | 任何年份分组与「N 篇文章」 |
| `/tags` | 「共 0 个标签」 |

**首页应有的内容**：导航 + 简介 + 页脚。
**关于页应有的内容**：导航 + 简介 + 关于页正文 + 页脚。

---

## 第六关：草稿过滤

FR-013 的「生产构建排除草稿」——仓库里目前没有草稿文件，**本关用一份临时
草稿验证，验证完删掉**（不留演示文件，FR-001）。

```bash
cat > src/content/blog/__temp-draft-check.md <<'EOF'
---
title: "临时草稿验证"
description: "临时草稿验证"
date: 2026-12-02T00:00:00.000Z
draft: true
tags:
  - 临时标签
---

临时正文。
EOF

pnpm build >/dev/null 2>&1
echo "产物里的文章页数：$(ls dist/blog/ 2>/dev/null | wc -l | tr -d ' ')"
grep -q "临时草稿验证" dist/rss.xml && echo "订阅源含草稿 ✗" || echo "订阅源无草稿 ✓"
grep -q "临时标签" dist/tags.html && echo "标签云含草稿标签 ✗" || echo "标签云无草稿标签 ✓"

rm src/content/blog/__temp-draft-check.md
pnpm build >/dev/null 2>&1
```

**预期**：

- `dist/blog/` 下 0 个页面（草稿不生成路由）。
- 订阅源里搜不到草稿标题。
- 标签页里搜不到「临时标签」——**这一条同时验证了 `TagCloud` 的草稿过滤
  修复**（research.md 决策 6）。修复前，标签云里会出现「临时标签」，
  而 `/tags/临时标签` 页面并不存在。
- 删除临时文件并重新构建后，`dist/` 回到 6 个页面。

> **已知偏差**：草稿在 `pnpm dev` 下**也不可见**（dev 与 build 走同一套过滤
> 逻辑）。规格 FR-013 字面要求「在本地开发时可见」，本次按作者决定保持现状
> —— 详见 plan.md 的「已知偏差」。若要改用 `pnpm dev` 打开一个临时草稿，
> 只能用 `pnpm dev` 直接访问 `/blog/__temp-draft-check` 确认页面能否渲染。

---

## 第七关：订阅源与搜索索引

```bash
cat dist/rss.xml
```

**预期**（0 篇文章时）：

```xml
<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>
<title>邓明聪</title>
<description>（改写后的站点描述）</description>
<link>https://dengmingcong.github.io/</link>
<language>zh-cn</language></channel></rss>
```

**核对**：

| 项 | 预期 |
|---|---|
| `<channel><title>` | 站点标题 |
| `<channel><description>` | **改写后**的站点描述（不是旧的「技术笔记」文案） |
| `<channel><link>` | `https://dengmingcong.github.io/`（带结尾斜杠） |
| `<language>` | `zh-cn` |
| `<item>` 数 | 0（无文章时合法） |

**搜索索引**：

```bash
ls dist/pagefind/ | head
```

**预期**：索引存在，`pagefind.js` / `pagefind-entry.json` 等文件齐全。
`pnpm build` 的输出里应有 `Indexed 6 pages`。

---

## 第八关：元数据与文案来源核对

FR-012：每个固定页面的 title 与 description 都与页面实际内容一致。

```bash
for p in index blog archives tags about 404; do
  echo "=== /$p ==="
  grep -o '<title>[^<]*</title>' "dist/$p.html"
  grep -o '<meta name="description" content="[^"]*"' "dist/$p.html"
done
```

**预期**：

| 页面 | description 的来源 | 核对 |
|---|---|---|
| `/` | `HOME.DESCRIPTION` | 改写后的文案 |
| `/blog` | `BLOG.DESCRIPTION` | 改写后的文案 |
| `/archives` | 硬编码 | `所有文章，按年份分组。` |
| `/tags` | 硬编码 | `全站使用过的所有标签。` |
| `/about` | `about.mdx` 的 frontmatter | 与 `about.mdx` 里写的 description 一致 |
| `/404` | `NOT_FOUND.DESCRIPTION` | 描述「页面不存在」，**不是**站点描述 |

**核对关于页的 description 与 frontmatter 是否同源**：

```bash
grep -A1 "^description:" src/content/info/about.mdx
grep -o '<meta name="description" content="[^"]*"' dist/about.html
```

两处文字应完全一致。

---

## 第九关：浅色与深色模式渲染

本轮改的是文案与内容，理论上不涉及样式。但删除文章会改变**页面的高度**，
而页面高度影响目录浮动面板与回到顶部按钮的表现（它们依赖滚动位置）。

```bash
pnpm preview --port 4321
```

**逐个页面在浅色与深色下目视检查**（可继续用第三关启动的 `pnpm preview`）：

| 页面 | 检查点 |
|---|---|
| `/` | 简介的排版；0 篇时无「最近文章」区，页面不应出现异常留白 |
| `/blog` | 空列表不应留下多余的竖线或占位框 |
| `/archives` | 页面不应塌陷成不可读的样子 |
| `/tags` | 空标签云不应留下空胶囊 |
| `/about` | 简介 + 正文两块的间距正常 |
| `/404` | 「404：页面不存在」与「回到首页」正常显示 |

深色模式：点击顶栏的太阳／月亮图标切换，或在 DevTools 里给 `<html>`
加 `dark` 类。

---

## 第十关：文档与注释同步

```bash
grep -rn "hello-world\|markdown-vs-mdx\|cjk-typography-test\|article-structure-guide\|body-components-example\|draft-example" \
     docs/ src/ astro.config.ts || echo "文档与注释已同步 ✓"
```

**预期**：`文档与注释已同步 ✓`。

> 同第四关：`docs/fonts.md` 的字体体积表里会命中那 4 个演示文章的路径 ——
> 有意保留，那张表测量的就是这些页面。

**逐项人工核对**：

| 文件 | 该改的地方 |
|---|---|
| `docs/content.md` | ① 文件名示例改成 `<slug>` 通用写法 ② 草稿过滤说明改成「dev 与 build 都过滤」并说明仓库里目前没有草稿文件 ③ 提示框／表格的示例从「链接到文章」改成文档内联示例 |
| `docs/fonts.md` | 字体体积表加一行说明：测量对象是已删除的演示文章，数字仅作历史参考 |
| `docs/configuration.md` | `SITE.DESCRIPTION` 的示例值同步成新文案 |
| `src/components/Head.astro` | 注释里的 `/blog/hello-world.html` → `/blog/<slug>.html` |
| `src/components/PageFind.astro` | 同上 |
| `astro.config.ts` | 同上（三处） |

---

## 第十一关：作者填完正文后的回归

这一步不在本次交付范围内，但作者写完 `intro.mdx` 与 `about.mdx` 的正文后
必须跑一遍。

1. **填正文**：编辑 `src/content/info/intro.mdx` 与 `about.mdx`，替换掉
   `{/* ... */}` 写作提示与空正文。
2. **重新构建**：`pnpm build` —— 必须是绿的。
3. **核对关于页的元描述**：如果改了 `about.mdx` 的 `description`，它会直接
   成为页面元描述（第八关）。
4. **核对可见文本**：首页与关于页读到的应该是作者自己的文字，没有任何
   写作提示残留。
5. **确认 MDX 注释没有漏进页面**：

   ```bash
   pnpm build >/dev/null 2>&1
   grep -rno "写作提示\|这里写\|待填" dist/ || echo "提示未泄漏到页面 ✓"
   ```

6. **删掉不再需要的写作提示注释**（可选 —— 它不在页面上，但留在源码里
   会误导下一个人）。

---

## 下一轮（文章落地时）的验证清单

本轮交付 0 篇文章。文章写好之后，下面这些才第一次有意义：

| 验收项 | 对应规格 |
|---|---|
| `/blog` 列出真实文章，标题与摘要与正文一致 | FR-002 / FR-003 / US2 |
| `/archives` 各年份计数与实际文章数一致 | FR-009 / SC-006 |
| `/tags` 与标签云里的标签 100% 来自真实文章 | FR-008 / SC-005 |
| 首页「最近文章」区展示真实文章，数量 = `SITE.NUM_POSTS_ON_HOMEPAGE` | FR-010 |
| 订阅源条目 100% 为真实文章，频道标题与描述与站点身份一致 | FR-007 / SC-004 |
| 文章详情页：日期、阅读时长、标签、目录锚点、上下篇、评论 | US2 |
| 标签云里的每个标签都有对应的 `/tags/<tag>` 页面（不能有 404） | FR-008 |
