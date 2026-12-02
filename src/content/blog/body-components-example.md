---
title: "正文组件示例：提示框与表格"
description: "本站正文里可用的排版组件的示例与用法说明。"
date: 2026-12-01T00:00:00.000Z
tags:
  - 写作
---

正文里除了普通的段落、列表和代码块，还能用两种专门的组件：**提示框**（callout）
和**可横向滚动的表格**。这一篇把它们都列一遍，作为写文章时的参照。

## 提示框

提示框用引用块加一个 `[!类型]` 标记来写，标记必须放在引用块的第一行：

```markdown
> [!NOTE]
> 这是提示框的内容。
```

五种类型，标题固定为中文：

| 标记           | 标题 | 用在哪                 |
| -------------- | ---- | ---------------------- |
| `[!NOTE]`      | 提示 | 需要读者留意的补充说明 |
| `[!TIP]`       | 技巧 | 可以照着做的小窍门     |
| `[!IMPORTANT]` | 重要 | 不看会出问题的地方     |
| `[!WARNING]`   | 警告 | 容易踩的坑             |
| `[!CAUTION]`   | 注意 | 有副作用的操作，慎用   |

渲染出来是这样：

> [!NOTE]
> 提示框用来补充一段话。标记写在引用块的第一行，后面跟正文段落。

> [!TIP]
> 技巧和提示的区别在于：提示是「你应该知道」，技巧是「你可以这样做」。

> [!IMPORTANT]
> 重要的东西会用同样的青色，但标题更重一些。

> [!WARNING]
> 警告用琥珀色 —— 通常是「这样写能跑，但会在某个边界情况炸掉」。

> [!CAUTION]
> 注意是最后一级：真的会造成不可逆后果的操作。

提示框里可以放列表：

> [!NOTE]
> 提示框里能放正常的 Markdown 内容：
>
> - 列表项
> - 另一个列表项
>
> 也可以放代码：
>
> ```js
> console.log("在提示框里");
> ```

## 表格

表格就是标准 Markdown 表格：

```markdown
| 名称 | 说明 |
| ---- | ---- |
| A    | 内容 |
```

渲染出来是这样：

| 名称           | 说明                                                                 | 备注 |
| -------------- | -------------------------------------------------------------------- | ---- |
| 短             | 一句话                                                               | 无   |
| 中等长度的一列 | 这句话稍微长一点，用来撑出表格的宽度                                 | 有   |
| 很长的一列     | 这一列的文字很长很长很长很长很长很长，在窄屏上表格会超出正文列的宽度 | 也有 |

窄屏下表格不会把整页撑出横向滚动条 —— 表格被包在一个可以横向滚动的容器里，
滚动条只作用于表格本身：

| 站点       | 技术栈   | 部署         | 搜索         | 评论       |
| ---------- | -------- | ------------ | ------------ | ---------- |
| Astro      | Astro 7  | GitHub Pages | Pagefind     | Giscus     |
| Hugo       | Hugo     | GitHub Pages | Fuse.js      | Giscus     |
| Eleventy   | Eleventy | GitHub Pages | Pagefind     | utterances |
| Next.js    | Next.js  | Vercel       | Algolia      | 自建       |
| VuePress   | Vue 3    | Netlify      | Algolia      | Giscus     |
| Docusaurus | React    | GitHub Pages | Algolia      | 自建       |
| Gatsby     | React    | Netlify      | Algolia      | Disqus     |
| SvelteKit  | Svelte   | Vercel       | Pagefind     | Giscus     |
| Zola       | Rust     | GitHub Pages | Flexsearch   | 无         |
| Hexo       | Node.js  | GitHub Pages | Hexo Algolia | Gitalk     |

表格也可以在 `not-prose` 的容器里放更复杂的内容，不过那属于自定义 HTML，
普通写作用不到。

## 小结

- 提示框：`> [!类型]` + 内容，五种类型
- 表格：标准 Markdown 表格，宽表格在窄屏上自行横向滚动
- 两者都不需要额外配置，正文里直接写就行
