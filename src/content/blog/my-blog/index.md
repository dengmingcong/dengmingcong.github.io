---
title: "我的博客"
description: "从「寻找一见倾心的 Astro 主题」，到「不得不自己动手改到顺眼为止」。"
date: 2026-12-06
tags: ["博客", "astro"]
---

算法和短视频势如破竹铺天盖地，已经没什么人看文字了，但作为博客论坛时代的遗民，能有自己的个人博客始终是我的梦想。

搭建个人博客的技术已相当成熟，有各种开箱即用的框架和免费的网页托管服务，AI 几分钟就可以完成搭建和发布，但我在搭建过程中仍遇到不少问题，如果你也希望搭建自己的个人博客，本文抛砖引玉，希望对你有所帮助。

> [!NOTE]
> 整个搭建过程使用 [OpenCode](https://opencode.ai/) + [MiniMax](https://platform.minimax.cn/) 完成。

## 为什么要自己搭建

---

各种技术网站都推出了博客功能，为什么不直接选择一个呢？

很简单，使用平台的博客功能，就需要接受平台的约束和监督审核，感觉自己住在出租屋，总有种寄人篱下不知何时会被扫地出门的危机感。

只有拥有自己的独立博客网站，才算是有了自己的家，可以有更多的个性化表达。

## 技术栈选择

---

Gemini 推荐 [Astro](https://astro.build/) + [GitHub Pages](https://pages.github.com/) 组合。Astro 作为博客框架，可以自动将 Markdown 文档转换为网页，只需要专心写 Markdown 文档即可。GitHub Pages 负责网页托管。

我的博客使用的就是这个组合，原因如下：

- 免费、简单，不需要额外的中间件，不需要购买服务器和域名。
- GitHub 是全球最大的技术社区，github.io 在国内基本能访问，偶尔会不稳定。
- Astro 和 GitHub Pages 都可以用其他的同类型服务替代，迁移很简单。

## Astro 主题

---

我以为很快就可以有自己的博客网站了，没想到卡在了第一步 —— 主题选择上。

我对博客主题的要求是简洁美观、功能齐全，Gemini 推荐了几个主题：

- [AstroPaper](https://astro-paper.pages.dev/)
- [Astro Micro](https://astro-micro.vercel.app/)
- [Astro Citrus](https://astrocitrus.netlify.app/)
- [flo-bit.dev/blog-template](https://flo-bit.dev/blog-template/)
- [CyanWind](https://blog.rusin7.com/)

对比之后都不是很满意，后来多次尝试，也没能找到一见倾心的主题，很灰心。

没办法，只能自己动手修改，最终选择以 Astro Micro 为基础修改。

## 网站主色（品牌色）

---

网站设计需要主色引导视觉焦点，找到自己喜欢的颜色作为品牌色很重要。

我的个人博客选择了 <span class="rounded-[6px] bg-accent-700 px-[0.4em] py-[0.2em] font-mono text-[85%] font-normal text-white">#0F766E</span>（青松绿）作为主色。

## 排版

---

博客以中文为主，Astro Micro 默认的排版不太适合，需要从字体、字号、颜色几个方面逐一调整。

### 字体

Astro Micro 默认字体显示中文博客不是很美观，遇到中英文混排更加不协调，使用 Gemini 推荐的字体组合：

- 英文字体：Inter
- 中文字体：Noto Sans SC（思源黑体）
- 代码字体：Fira Code

### 字号

Astro Micro 正文字体的字号是 16 px，Ant Design 推荐 14 px，我个人观感 16 px 偏大，14 px 又偏小，最终选择了 15 px。

### 文字颜色

参考 Ant Design，使用不透明度为 88% 的黑色作为正文颜色。

### 链接样式

不太喜欢 Astro Micro 的链接样式，不够明显。

![链接样式：修改前](./link-style-before.png)

改用品牌青色 + 淡下划线（hover 加深），并自动加 `↗` 箭头。

![链接样式：修改后](./link-style-after.png)

### 行内代码样式

自带的样式只是单纯加粗，和流行的做法不一致。

![行内代码样式：修改前](./inline-code-style-before.png)

改为 GitHub 风格：

![行内代码样式：修改后](./inline-code-style-after.png)

### 图片样式

为图片添加默认的样式，避免每次添加图片都需要设置样式，参考本文中的图片。

## 滚动条样式

---

从无滚动条页面跳转到有滚动条页面（如从博客列表进入博客详情页）时，滚动条的出现会导致导航栏文字出现左右跳动。

为了避免这个问题，改为永远给滚动条预留位置，并改为透明轨道。

## 导航栏

---

我很喜欢 flo-bit.dev/blog-template 的导航栏样式：

![导航栏：修改前](./nav-before.png)

但是直接应用到我的博客不是很满意。

做了一些修改，这是当前的效果：

![导航栏：修改后](./nav-after.png)

下面说明具体的改动。

### 导航项

Astro Micro 的导航项较少，改为「博客 / 标签 / 关于 / 归档」四个文字项 + 主题切换 + 搜索两个图标。

> [!NOTE]
> 「主题切换」图标是将 Astro Micro 页脚的三个按钮简化为一个，并移到顶栏。

### 布局

布局采用黄金分割，标题占 38.2%，6 个导航项共用剩下的 61.8% 并且均分间距。

### 导航排版

最终的决定是让导航项字号比正文小，设置为 14 px，字距增加到 0.08 em，字重比正文稍大，设置为 500。

flo-bit.dev/blog-template 的导航项字号和正文一致，通过增加字重来突出对比。同样的规则应用到中文（相同字号，增加字重）却很难看，猜想是因为英文字母笔画圆滑，而中文字形不规则、棱角分明，在小号文字上增加字重很难看。尝试过减小标题字重，又无法和正文形成对比。

Gemini 一语惊醒梦中人：

> 在排印设计里，区分「界面控件（导航）」和「阅读内容（正文）」，最忌讳用同一种排版语言硬碰硬，正文是「大字号 + 正常字重 + 紧密字距」，导航就应该反着来。原理是人眼对「字间距变宽的小号字」极其敏感，会天然将其识别为「标签 / 导航 / 元信息」，绝不会和正文混淆。

这很反直觉，但确实有用。

### 交互

导航项缺少交互显得生硬，缺乏呼吸感，借鉴 Notion 风格，鼠标悬浮时增加克制的背景色。

![鼠标悬浮导航项](./hover-nav.png)

### 分割线

为了进一步区分导航和正文，增加淡淡的地平线。

## 博客目录

---

Astro Micro 的博客目录在页面顶部（标题下），无法在浏览过程中实时高亮当前章节，也不方便跳转到其他章节。

![博客目录：修改前](./toc-before.png)

改为浮动侧边栏，固定在正文右侧。参考 [VitePress](https://vitepress.dev/guide/what-is-vitepress) 实现竖条指示器配轨道线，实时高亮显示当前章节。并且将「回到顶部」按钮移到目录底部。

![博客目录：修改后](./toc-after.png)

### 窄屏幕

窄屏幕下目录无法正常显示在正文右侧，参考 [Starlight](https://starlight.astro.build/getting-started/) 将目录改为顶部固定条。

![窄屏目录：收起状态](./small-screen-toc-collapse.png)

点击可以展开目录面板。

![窄屏目录：展开状态](./small-screen-toc-expand.png)

## 页脚（Footer）

---

Astro Micro 的页脚信息密度过低：

![页脚：修改前](./footer-before.png)

改为使用 flo-bit.dev/blog-template 的样式、布局和图标。

![页脚：修改后](./footer-after.png)

## 源码

---

本文提到的所有改动都在这个仓库里：[dengmingcong.github.io](https://github.com/dengmingcong/dengmingcong.github.io)。
