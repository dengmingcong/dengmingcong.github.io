---
date: 2026-11-29T00:00:00.000Z
title: 中英混排排版测试：字体、斜体与基线
description: 用来验证英文真斜体、中文正立、基线对齐与代码块等宽字体的一篇测试文章。
tags:
  - 写作
---

中英混排是中文技术博客绕不开的问题。这篇文章把站点会用到的排版场景
都摆一遍，方便逐条检查字体的表现。

## 英文斜体与中文正立

英文的 _italic emphasis_ 应该用真正的斜体字形，而不是浏览器倾斜出来的
仿斜体。中文则相反：汉字没有斜体，传统排版里「着重号」才是强调的正规
做法，把汉字倾斜只会让它看起来像印刷错误。

同一行里写 English italic 与 _English italic_ 应该完全一致，而中文段落
里的 _强调_ 应该保持正立。

> 引用块里同样如此：English _italic_ 与中文 _强调_ 并存。

## 字体切换

西文用 Inter，中文用 Noto Sans SC，两者的字面高度接近，所以同一行里的
Latin and 中文 baseline 应当对齐。

### 字重

正文用 400，标题用 600。中文只有 400 一个字重入库，600 由浏览器合成。

- 列表项里的 _italic_ 与中文 _强调_
- 表格单元格里的 English _italic_ 与中文 _强调_

| 英文     | 中文   | 说明         |
| -------- | ------ | ------------ |
| _italic_ | _强调_ | 同一行内混排 |
| normal   | 正文   | 对照组       |

## 代码块

代码块用等宽字体，JetBrains Mono。代码注释里也可能有中文：

```python
def greet(name: str) -> str:
    """生成问候语。"""
    return f"你好，{name}！"  # 中文注释：你好，世界
```

内联代码 `print("你好")` 也走等宽栈。

## 中英混排的常见问题

混排时的主要坑是标点与字距。中文段落里的 English words 之间如果被
`text-justify: inter-character` 拉开，会显得忽宽忽窄；反过来完全对齐，
又会牺牲西文的自然词距。

Another common pitfall is the space between a Han character and a Latin
word: 中英文之间需要留白，否则两个字符会挤在一起。

### 长英文单词

遇到 Supercalifragilisticexpialidocious 这样的超长单词，或者
https://example.com/a/very/long/path/that/should/break 这类长链接时，
换行策略要保证不撑破版面。
