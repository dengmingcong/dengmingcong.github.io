# 验证指南：提升站点 SEO 友好度

**特性**：`003-improve-seo` · **日期**：2026-12-04
**相关**：[spec.md](./spec.md) · [plan.md](./plan.md) · [data-model.md](./data-model.md) ·
[contracts/seo-contract.md](./contracts/seo-contract.md)

12 关验证。每一关都是「跑命令 → 看结果 → 对照契约」，不含新代码。
全部命令在**仓库根目录**执行。

---

## 准备

```bash
pnpm install          # 装依赖（含新增的 schema-dts）
pnpm build            # astro check && astro build && pagefind && copy-pagefind
```

`pnpm build` 必须是 **exit 0**。这是后续所有关卡的前提。

---

## 关 1 · 静态检查与代码风格

```bash
npx astro check                       # 期望：0 errors, 0 warnings
pnpm lint                             # 期望：无告警
pnpm format:check                     # 期望：Prettier 无差异
```

---

## 关 2 · 文章页的分享语义

```bash
cat dist/blog/stoma.html | tr '>' '>\n' | grep -E 'og:type|og:site_name|og:locale|article:|og:image:(alt|width|height)|name="author"'
```

期望（逐条对照 [契约 §1.2](./contracts/seo-contract.md)）：

| 出现的东西 | 期望值 |
|---|---|
| `og:type` | `article`（**不是** `website`） |
| `og:site_name` | `邓明聪` |
| `og:locale` | `zh_CN`（下划线） |
| `article:published_time` | 该文章的发布日期，ISO 8601 |
| `article:modified_time` | 同上 |
| `article:author` | 作者主页的绝对地址 |
| `article:tag` | 每个标签一条 |
| `og:image:alt` | 非空 |
| `og:image:width` / `og:image:height` | `1200` / `630` |
| `name="author"` | `邓明聪` |

**反向检查**（普通页面不该有 `article:`）：

```bash
cat dist/blog.html | grep -c 'article:'   # 期望：0
```

---

## 关 3 · 首页标题

```bash
grep -o '<title>[^<]*</title>' dist/index.html
```

期望：`<title>邓明聪 · 个人博客</title>` —— **不是** `首页 | 邓明聪`。

其余页面的标题形状：

```bash
for f in dist/blog.html dist/about.html dist/archives.html dist/tags.html; do
  grep -o '<title>[^<]*</title>' "$f"
done
```

期望：每个都是「页面标题 | 邓明聪」。

---

## 关 4 · 列表页摘要两两不同

```bash
for f in dist/blog.html dist/archives.html dist/tags.html dist/tags/stoma.html dist/about.html; do
  printf '%-28s ' "$f"
  grep -o '<meta name="description" content="[^"]*"' "$f"
done
```

期望：**5 行的描述两两不同**。若出现两行完全一样，说明 FR-006 未满足。

---

## 关 5 · 结构化数据：每个类型一份

```bash
node -e '
const fs = require("fs");
const file = "dist/blog/stoma.html";
const html = fs.readFileSync(file, "utf8");
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
console.log("ld+json 块数:", blocks.length, "（期望 4）");
console.log("各块的 @type:", blocks.map(b => JSON.parse(b[1])["@type"]).join(", "));
'
```

期望：

- 块数 **4**（每个顶层类型一份，不是一个 `@graph`）
- `@type` 依次是 `WebSite`、`Person`、`BlogPosting`、`BreadcrumbList`

非文章页只应有前两个：

```bash
node -e '
const fs = require("fs");
for (const f of ["dist/index.html","dist/blog.html","dist/tags.html","dist/about.html"]) {
  const html = fs.readFileSync(f, "utf8");
  const b = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  console.log(f.padEnd(20), b.length + " 块:", b.map(x => JSON.parse(x[1])["@type"]).join(", "));
}
'
```

期望：四行都是 `2 块: WebSite, Person`。

---

## 关 6 · 结构化数据可解析，且不含 `<`

```bash
node -e '
const fs = require("fs");
const html = fs.readFileSync("dist/blog/stoma.html", "utf8");
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
for (const b of blocks) {
  const raw = b[1];
  JSON.parse(raw);                                  // 抛异常即为不合格
  const type = JSON.parse(raw)["@type"];
  console.log(type.padEnd(16),
    "JSON 可解析 ✓",
    "| 含 < :", raw.includes("<") ? "是 ✗" : "否 ✓",
    "| 含 & 实体:", /&(amp|lt|gt|quot|apos);/.test(raw) ? "是 ✗" : "否 ✓");
}
'
```

期望：四行都是 ✓。**含 `&amp;` / `&quot;` 是不合格的** —— 那说明用了 HTML 实体
转义，搜索引擎读到的会是转义后的字面量。

---

## 关 7 · 结构化数据与页面可见内容一致

```bash
node -e '
const fs = require("fs");
const html = fs.readFileSync("dist/blog/stoma.html", "utf8");
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(b => JSON.parse(b[1]));
const post = blocks.find(n => n["@type"] === "BlogPosting");
const title = html.match(/<title>([^<]*)<\/title>/)[1];
console.log("页面 <title>        :", title);
console.log("headline            :", post.headline);
console.log("description 与 meta :", post.description === html.match(/<meta name="description" content="([^"]*)"/)[1]);
console.log("datePublished       :", post.datePublished);
console.log("页面上的 time 标签   :", html.match(/<time datetime="([^"]*)"/)[1]);
console.log("不含 publisher      :", !("publisher" in post));
'
```

期望：

- `headline` 是**文章原标题**（不带 `| 邓明聪` 后缀）
- `description` 与 `<meta name="description">` 完全相同
- `datePublished` 与页面上 `<time datetime="…">` 的日期部分相同
- `publisher` **不存在**（Google 的文章文档里没有这个属性）

再检查交叉引用的节点确实在同一页面上：

```bash
node -e '
const fs = require("fs");
const html = fs.readFileSync("dist/blog/stoma.html", "utf8");
const g = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(b => JSON.parse(b[1]));
const ids = g.map(n => n["@id"]).filter(Boolean);
for (const n of g) for (const k of ["author","isPartOf"]) {
  const v = n[k];
  if (v && v["@id"]) console.log((n["@type"]+"."+k).padEnd(28), "->", v["@id"], ids.includes(v["@id"]) ? "✓" : "✗ 悬空引用");
}
'
```

期望：每一行都是 ✓，没有「悬空引用」。

---

## 关 8 · 四处地址一致

```bash
node -e '
const fs = require("fs");
const html = fs.readFileSync("dist/blog/stoma.html", "utf8");
const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)[1];
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(b => JSON.parse(b[1]));
const mep = blocks.find(n => n["@type"] === "BlogPosting").mainEntityOfPage["@id"];
const crumbs = blocks.find(n => n["@type"] === "BreadcrumbList").itemListElement;
const sitemap = fs.readFileSync("dist/sitemap-0.xml", "utf8");
const sm = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
const rss = fs.readFileSync("dist/rss.xml", "utf8");
const rm = [...rss.matchAll(/<link>([^<]*)<\/link>/g)].map(m => m[1]);

// 文章本身的地址出现在四处，必须逐字相同
const article = [canonical, mep, sm.find(u => u.includes("/blog/")), rm.find(u => u.includes("/blog/"))];
article.forEach(u => console.log(u));
console.log(new Set(article).size === 1 ? "✓ 文章地址四处一致" : "✗ 文章地址不一致");

// 面包屑的前两级是站点根与博客列表 —— 它们与「文章地址」本来就不是一回事，
// 要各自与那一页自己的 canonical 相同
const home = fs.readFileSync("dist/index.html", "utf8").match(/<link rel="canonical" href="([^"]*)"/)[1];
const blog = fs.readFileSync("dist/blog.html", "utf8").match(/<link rel="canonical" href="([^"]*)"/)[1];
console.log("面包屑 1 级:", crumbs[0].item, "== 首页 canonical:", crumbs[0].item === home ? "✓" : "✗");
console.log("面包屑 2 级:", crumbs[1].item, "== 博客 canonical:", crumbs[1].item === blog ? "✓" : "✗");
console.log("末级面包屑:", crumbs[2].name, "| item =", crumbs[2].item, "（期望 undefined）");
'
```

期望：**文章地址那四行字面完全相同**，第二行是 `✓ 文章地址四处一致`；面包屑两级
各自 `✓`；最后一行显示末级面包屑没有 `item`（这是刻意的，见契约 §2.2）。

> 这一关的脚本原先把面包屑的前两级与文章地址放在一起比 —— 那是六个不同的地址，
> 比出来必然「不一致」。站点根与文章地址本来就是两个地址。

另外检查没有尾斜杠变体：

```bash
node -e '
const fs = require("fs");
const locs = [...fs.readFileSync("dist/sitemap-0.xml", "utf8").matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
// 同一个页面不得同时出现带尾斜杠与不带尾斜杠两种写法
const seen = new Map();
let variants = 0;
for (const u of locs) {
  const key = u.replace(/\/$/, "");
  if (seen.has(key) && seen.get(key) !== u) { variants++; console.log("✗ 两种写法:", seen.get(key), u); }
  seen.set(key, u);
}
console.log(locs.length + " 条地址，尾斜杠变体 " + variants + " 处（期望 0）");
'
```

> 原先的写法是 `grep -c '/</loc>'`，它把站点根 `https://dengmingcong.github.io/`
> 也算成一处变体 —— 但站点根带尾斜杠是它本来的样子（首页的 canonical 就是这个
> 字符串），不是变体。要查的是「同一个页面出现两种写法」。

---

## 关 9 · 站点地图

```bash
cat dist/sitemap-0.xml | sed 's/<url>/\n<url>/g' | grep '<lastmod>'
```

期望：**只有文章那一条**带 `<lastmod>`。静态页（`/`、`/about`、`/archives`、
`/blog`、`/tags`、`/tags/*`）都**不得**出现该字段。

```bash
grep -c '404' dist/sitemap-0.xml        # 期望：0
grep -o 'xmlns="[^"]*"' dist/sitemap-0.xml   # 期望：只有 sitemap/0.9 一条
```

期望：命名空间只有 `http://www.sitemaps.org/schemas/sitemap/0.9` —— `news` /
`xhtml` / `image` / `video` 四个应已被关掉。

---

## 关 10 · 抓取入口与 404

```bash
echo "--- robots.txt ---"; cat dist/robots.txt
echo "--- 声明的站点地图存在吗 ---"; ls dist/sitemap-index.xml
echo "--- 404 的 robots 标签 ---"; grep -o '<meta name="robots"[^>]*>' dist/404.html
echo "--- 404 有没有 canonical（应为 0）---"; grep -c 'rel="canonical"' dist/404.html
echo "--- 404 有没有出现在站点地图里 ---"; grep -c '404' dist/sitemap-0.xml
echo "--- RSS 自动发现 ---"; grep -o '<link rel="alternate"[^>]*>' dist/index.html
echo "--- sitemap 发现链接 ---"; grep -o '<link rel="sitemap"[^>]*>' dist/index.html
```

期望：

- `robots.txt` 里的 `Sitemap:` 行指向 `https://dengmingcong.github.io/sitemap-index.xml`
- `dist/sitemap-index.xml` **存在**
- `404.html` 里有 `<meta name="robots" content="noindex, follow">`
- `404.html` 里**没有** `rel="canonical"`（指向不存在地址的 canonical 是纯噪声）
- 站点地图里没有 404
- 首页有 `<link rel="alternate" type="application/rss+xml" …>` 与 `<link rel="sitemap" href="/sitemap-index.xml">`

**404 页不应有 `og:type="article"`，也不应有文章类结构化数据**：

```bash
grep -c 'og:type" content="article"' dist/404.html        # 期望：0
grep -c 'BlogPosting\|BreadcrumbList' dist/404.html        # 期望：0
```

---

## 关 11 · 默认配图

```bash
sips -g pixelWidth -g pixelHeight public/og-default.jpg | tail -2
ls -la public/og-default.jpg
```

期望：`1200 × 630`，体积 **≤ 300 KB**。

**画面内容**：打开 `public/og-default.jpg` 目视确认 —— 品牌青深色档底（`accent-900`，
`#0B534D`，接近品牌色 `#0F766E`）、居中是 favicon 的圆角方块标识（里面是那两道斜
笔画，**不是字母**）、标题「邓明聪 · 个人博客」、副标题「业余产品经理，用 AI 把想法
变成自己的产品」。**字必须一字不差**。

> 这一稿是作者看过初稿后定的：去掉字母 `d`、换成 favicon 本体、背景换成接近主题
> 色的深青；副标题随后随 2026-12-05 的定位改动一起换掉了。

旧图不得残留：

```bash
git log --oneline --diff-filter=D -- public/og-default*.png public/og-default*.jpg
ls public/ | grep -i 'og-'   # 期望：只有 og-default.jpg
```

---

## 关 12 · 长度告警：告警了，但构建没挂

**这是唯一一关需要临时改动源码的。**

在 `src/content/blog/` 下放一篇临时文章，故意超长：

```bash
cat > src/content/blog/length-probe.md <<'EOF'
---
title: "这是一个刻意写得非常非常长的标题用来触发构建期的长度告警它远远超过了约定的上限"
description: "这是一个刻意写得非常非常长的摘要用来触发构建期的长度告警它远远超过了约定的上限长度区间因此必然会被报告出来"
date: 2026-12-04
tags: []
---

临时探针文章，构建后删除。
EOF
```

```bash
pnpm build 2>&1 | grep -iE 'WARN|length|title|description' ; echo "构建退出码: ${PIPESTATUS[0]}"
```

期望：

- 出现一条**告警**，里面能看出：**是哪一篇文章**、**哪个字段**、**当前长度**、
  **允许区间**
- **构建退出码是 0** —— 告警不阻断发布（FR-034）

```bash
rm src/content/blog/length-probe.md
pnpm build >/dev/null 2>&1 && echo "清理后构建正常"
```

> 探针文件**不能**以 `_` 开头：内容集合的 glob 里有 `!**/_*` 排除项，`readPostMeta()`
> 也跳过这类文件 —— 名字带下划线的话文章根本不进构建，告警永远不会出现，这一关会
> 假绿。

清理后重建，确认产物里没有这篇文章：

```bash
grep -c 'length-probe' dist/sitemap-0.xml   # 期望：0
ls dist/blog/                             # 期望：只有 stoma.html
```

---

## 附：结构化数据的第三方校验

本地命令只能验「格式对、内容一致」。「搜索引擎会不会采纳」要靠外部工具：

1. **Google 富媒体搜索结果测试** —— https://search.google.com/test/rich-results
   贴文章页的线上地址，期望无错误。
2. **Schema.org 校验器** —— https://validator.schema.org/
   贴 `dist/blog/stoma.html` 里的 JSON-LD 内容，期望无错误。

这两个工具的结论记在本次改动的交付说明里。

---

## 人工核对清单（无法用命令判定的那几条）

- [ ] 文章页的分享卡片在微信 / 微博 / LinkedIn 的预览里显示标题、摘要、发布日期
- [ ] 配图在预览里**没有被裁掉标题或副标题**
- [ ] 首页与文章页在浅色、深色两种主题下渲染正常
- [ ] 导航栏、页脚、目录、搜索模态框的渲染与改动前一致
- [ ] 结构化数据里的 `Person.sameAs` 指向作者真实的 GitHub 主页
- [ ] 面包屑的三级（首页 → 博客 → 文章）逐级点开都能正常打开
