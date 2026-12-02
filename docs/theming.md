# 明暗主题

- 两态：浅色 / 深色，顶栏**单个**按钮切换（太阳 / 月亮两个图标，由 CSS 按 `dark` 类切换）
- 读者手动选择之前跟随系统偏好，选择之后以选择为准（存在 `localStorage`）
- 选择存入 `localStorage`
- 主题在首次渲染前通过内联脚本应用，避免闪烁
- 配色在 `src/styles/global.css` 中调整（Tailwind 4 的 `@theme` 与 `@layer`）

## 深色模式的实现

深色模式不是 Tailwind 默认的 `prefers-color-scheme` 媒体查询，而是**类名驱动**
的 —— 站点自定义了一个 variant：

```css
@custom-variant dark (&:is(.dark *));
```

这样写出来的类名形如 `dark:hover:bg-white/10`，编译成
`.dark\:hover\:bg-white\/10:is(.dark *):hover`。`dark` 类挂在 `<html>` 上，
所以 `&:is(.dark *)` 能匹配到页面内所有后代元素。

切换脚本在首次渲染前跑一遍，把 `localStorage` 里的选择（或系统偏好）写成
`<html>` 上的 `dark` 类 —— 放在 `<head>` 的内联脚本里，是为了赶在第一次
绘制之前生效，否则深色用户会先看到一帧浅色。

## 配色

两套配色都在 `src/styles/global.css` 的 `@theme` 块里定义：

- 中性色阶 `neutral-100` ~ `neutral-900` —— 页面底色、边框、次级文字
- 强调色 `accent-500` ~ `accent-700` —— 链接、激活态的品牌色

两套值在 `@layer` 里用 `.dark` 选择器覆写，因此**不需要**在每个组件上写
两遍深色样式 —— 只写 `text-black/88 dark:text-white/85` 这样的成对类名，
具体色值由主题层决定。

## 顶栏的分隔线

顶栏底部有一条 1px 的发丝线（`border-b border-black/6 dark:border-white/8`）。

表面上没有任何东西说明这里是「框架」。是这条线画出了那个边界 ——
它用 `border-color` 而非纯黑，让 alpha 与背后的内容混合，滚动时从下方透过的
正文不会撞上一条硬规则。

窄屏时顶栏会换行，高度从 83.5px 变成 120px。目录条的位置由脚本量出顶栏
底边后动态设置（`--toc-mobile-offset`），所以两种高度下都不会重叠。
