# UI 契约：导航栏与页脚

**日期**：2026-11-28 · **对应需求**：FR-020 ~ FR-028（导航）、FR-040 ~ FR-044（页脚）

本站是静态博客，无外部 API。此契约定义「用户可感知的界面行为」，
供实现与验证共同依据。

---

## 契约 1：顶栏导航

### 结构

```text
<header>
  <div class="flex flex-wrap items-center justify-between gap-x-2 sm:gap-x-6">
    <div>                                        ← ① 站点标题
      <a href="/">[站点标题]</a>
    </div>
    <nav aria-label="主导航">                    ← ② 文字导航
      <a href="/blog/">博客</a>
      <a href="/tags/">标签</a>
      <a href="/about/">关于</a>
      <a href="/archives/">归档</a>
    </nav>
    <nav aria-label="工具导航">                  ← ③ 图标导航
      <button id="theme-toggle">[主题图标]</button>
      <button id="magnifying-glass">[搜索图标]</button>
    </nav>
  </div>
</header>
```

**顺序固定**：博客 → 标签 → 关于 → 归档 → 主题图标 → 搜索图标。
**无 Projects 项**（FR-027）。

**界面语言**：整站界面是中文，没有 i18n 层 —— 文案直接写在各个 `.astro` 文件里。
专有名词（GitHub、RSS、Astro、Python、Markdown）保留英文，URL 路径也保留
英文（`/blog/` `/tags/` `/about/` `/archives/`）。下文的结构块与视觉规格描述
的是**中文渲染后的样子**。

**三组分组**：`justify-between` 把站点标题、文字导航、图标导航分成左中右
三组。文字与图标分开成组，是为了把图标收在右端，而不是让它们夹在
文字链接中间。

**顶栏与正文靠两件事区分开**：

1. **一条 1px 的发丝线**（`border-b border-black/6 dark:border-white/8`）。
   顶栏背景是半透明的（页面色的 75%）且带模糊，与正文共用同一个背景色，
   表面上没有任何东西说明这里是「框架」。是这条线画出了那个边界 ——
   而它用 `border-color` 而非纯黑，是为了让 alpha 与背后的内容混合，
   滚动时从下方透过的正文不会撞上一条硬规则。

2. **一段大留白**。顶栏是 `fixed` 的，所以这段距离不在顶栏上，而在
   `main` 的上内边距上：`py-44`（165px），实测顶栏底部到正文首行约
   81px（此前是 36px）。导航内部元素紧凑、正文离得远，靠接近性原则
   （格式塔原理）分成两块 —— 不需要画框，也不需要加粗。

顶栏因此高 83.5px（`py-6` + 37.5px 内容行 + 1px 线；窄屏换行时为 120px）。
这个高度没有超过 `scroll-padding-top`（`6rem` / 90px）与 sticky 目录面板的
`top`（`6rem` / 90px），所以这两处不必调整。

**归档是文字链接**，不是图标：原先的归档图标移到文字导航里，图标列
因此只剩主题与搜索两个。文字比图标读得快，「归档」也比一个
收纳盒图形更直接。

**搜索图标是按钮不是链接**（用户确认）：搜索不设独立页面，弹窗是唯一的
搜索入口。因此没有「搜索页选中态」。

**主题切换是单个按钮**：`#theme-toggle`，点击在浅色 / 深色之间切换，与 flo-bit
的模板一致。太阳 / 月亮两个图标由 CSS 按 `<html>` 上的 `dark` 类决定显示哪
一个（`dark:hidden` / `dark:block`），JavaScript 不参与图标切换，因此按钮
不可能同时显示两个图标。读者手动选择之前跟随系统偏好。

### 视觉规格

样式基准为 [flo-bit/blog-template](https://github.com/flo-bit/blog-template)（MIT）。
该模板的 `HeaderLink.astro` 结构为：

```astro
<a class={[
  className,
  active
    ? "text-accent-700 hover:text-accent-600 dark:text-accent-500 dark:hover:text-accent-400"
    : "text-base-900 dark:text-base-50",
]}>
```

| 属性 | 取值 |
|---|---|
| 字号 | `text-[14px]`，比正文小一号 |
| 字重 | `font-medium`（500） |
| 字距 | `tracking-[0.08em]`（14px 下即 1.12px） |
| 激活色 | 浅色 `text-accent-700` / 深色 `text-accent-500` |
| 常态色 | 浅色 `text-black/88` / 深色 `text-white/85` |
| 悬停 | 底色 `hover:bg-black/5` / `dark:hover:bg-white/10` |
| 悬停内边距 | `px-2 py-0.5`（Notion 的 2px 8px） |
| 悬停圆角 | `rounded-[8px]` |
| 间距 | `justify-between` 自动分配，实测约 20.4px |
| 过渡 | `transition-[background-color] duration-150 ease-out` |

**字号：14px，与正文错开一档**：flo-bit 的模板用 `text-sm`（它的根字号是
16px，所以是 14px）。本站根字号是 15px，`text-sm` 只有 13.125px —— 比正文
还小，读起来像附注。

导航一度改成 `text-base`（15px，与正文同号），站点标题相应提到
`text-lg`（16.875px），保住「标题 > 导航」的层级。现在的取值是
`text-[14px]`：**不能写 `text-sm`**（那会变成 13.125px），只能用任意值。

**理由**：导航与正文用同号同字重时，两者之间除了位置之外没有任何区分
线索，眼睛很难把顶栏读成「界面」而不是「正文」。字号降到 14px 把导航
移出正文的字号阶梯，层级由字号、字距、字重共同承担，而不必靠加粗。

**字距：正字距 0.08em**：汉字撑满字身框（墨迹约到 0.86em），笔画远比
拉丁字母密集，两个汉字并排会糊成一块。拉开字距是把它们分开的关键，
而方向**必须是正的** —— 拉丁文导航用负字距（-0.01em）才好看，用在汉
字上只会更挤。站内日期行已用 `tracking-[0.06em]` 处理「数字 + 年月日」
的混排，两者同属一套排版语言。

**字重：500**。flo-bit 用 `font-semibold`（600），那是给拉丁文设计的 ——
Inter 有真的 600 字重。换成中文之后，Noto Sans SC 的 600 在这个尺寸下
笔画撑不开：汉字本来就密，粗体的细横笔画被填死，「档」的彐与「关」的
横糊成灰块。500 正好在中间：比 400 有分量，笔画又还撑得开。

**500 必须真的发出来**：只发 400 和 600 时，浏览器请求 500 会落到 400 字面
（实测渲染出的像素完全相同），`font-medium` 会悄悄地变成 `font-normal`。
`@fontsource/noto-sans-sc` 的 400 / 500 / 600 三档都发。

**代价**：正文里声明了 500 的地方一起变成 500 —— typography 插件给正文链接、
引用块、`kbd` 设的 500（此前一直靠「回落到 400」显示成 400），以及标签胶囊、
目录折叠标题。字体体积最重的一篇从 951KB 涨到 1226KB，超出 SC-006 原定的
1MB 预算。

**悬停用底色而非变色**：底色给标签一个「可点击面」的形态，这是把界面
控件和阅读内容区分开的关键。之所以不用胶囊做激活态：导航用
`justify-between` 排布，激活项一旦因为胶囊的内边距变宽，整行都会横向
挪动，每次跳转都在跳。底色不影响链接宽度，所以只有悬停态用它。

**悬停参数取自 Notion 博客的顶栏**（实测，不是目测）：内边距 2px 8px、
圆角 8px、过渡 `background-color 0.15s`。字号字重（14px / 500）也是从
那儿来的。

**底色没有照抄**：Notion 用的是 `#f6f5f4`（从渲染像素上采样的偏暖的灰），
但他们的页面是纯白，本站是 `neutral-100`（`#f5f5f5`）—— 两者只差一级
红：`rgb(246, 245, 244)` 对 `rgb(245, 245, 245)`。照抄过来等于没有悬停
态：计算样式是对的，浏览器也确实画了，但眼睛看不见。

所以底色改用 `black/5`，在本页读作 `rgb(233, 233, 233)`，与背景差十二
级，一眼可见；这也是站内其他地方（回到顶部按钮、标签胶囊）用的同一套
悬停底色，导航不再像是从别处搬来的。深色模式用 `white/10`。

**主题切换与搜索按钮用同一套悬停底色**。它们原先只有变色，没有底色，
在同一排文字链接里显得像另一种控件。

**间距**：flo-bit 的模板用 `gap-x-10`（40px）分隔文字项，本站更紧。
文字导航是四项，加了 `px-2 py-0.5` 内边距（悬停底色需要）后，
`justify-between` 在 342px 的导航列里自动分出约 20.4px 的等距间隔。

**图标项**（主题、搜索）：沿用 flo-bit 的「圆角边框按钮」形态 ——
`rounded-sm border border-black/15 bg-neutral-100 px-2 py-1 text-xs`，
深色模式 `border-white/20 bg-neutral-900`，悬停 `hover:bg-black/5`。
尺寸 `h-4 w-4`（16px）。搜索图标使用 flo-bit 的放大镜 SVG path。

### 高亮行为（FR-022）

| 规则 | 说明 |
|---|---|
| 匹配方式 | **路径前缀**匹配，非精确相等 |
| 文章详情页 | `/blog/hello-world/` → 博客高亮（FR-023） |
| 标签页 | `/tags/astro/` → 标签高亮 |
| 图标选中态 | `/archives/` → 归档呈激活色 |
| 无匹配 | 首页 `/` 时所有导航项均为常态色（不强行高亮博客） |

**实现约定**：导航组件接收一个「当前激活的栏目标识」作为 prop，
由各页面传入，而非在组件内自行判断路径。这样 `/blog/` 与 `/blog/<slug>/`
都能显式传 `blog`，避免前缀匹配的边界歧义。

### 可访问性（FR-025）

| 要求 | 实现 |
|---|---|
| 图标按钮必须有文本标签 | `<span class="sr-only">切换主题</span>` / `<span class="sr-only">搜索</span>` |
| 键盘可达 | 使用原生 `<a>`，Tab 顺序即视觉顺序 |
| 可见聚焦环 | `focus-visible:` 态样式，与 flo-bit 一致 |
| 当前状态可编程识别 | `aria-current="page"` |
| 可点击的鼠标指针 | 全局 `button:not(:disabled) { cursor: pointer }` |

**指针（cursor）**：链接带 `href` 时浏览器默认就是手型指针，但 `<button>`
继承的是 `cursor: auto`，渲染成普通箭头。顶栏的主题切换与搜索都是纯图标
按钮，没有别的文字提示，鼠标停在上面不换形态就成了「看不出能不能点」。
规则写在 `global.css` 的 base 层而不是逐个按钮加类，是为了连运行时创建的
按钮（复制代码、回到顶部）一起覆盖。

### 响应式（FR-026）

视口 < 768px 时六个入口**全部可达**，无横向滚动条，无裁切。
Mobile 的实现方式（横向滚动条 / 折叠菜单 / 换行）由 tasks 阶段决定，
但 MUST 满足上述验收条件。

375px 下站点标题、四项文字导航与两个图标**仍能排在同一行**（实测：标题
x=11–128，文字导航 x=135–269，图标组 x=300–349，无横向滚动）—— 中文
两字宽于一个英文字母的宽度差，四个文字项比英文版窄得多。

图标组带 `ml-auto`（窄屏生效，`sm:ml-0` 取消）：一旦以后再加一项导致换行，
图标会靠右对齐而不是掉到左边标题下面 —— 掉在左边看起来像布局出错。
换行不改变 DOM 顺序，键盘焦点顺序仍与视觉顺序一致。

---

## 契约 2：页脚联系图标

### 结构

```text
<footer>
  <div class="md:order-1">© 2026 • 邓明聪</div>
  <div class="flex items-center gap-1.5 md:order-2">    ← 图标组，靠右
    <a href="..." target="_blank" rel="noopener noreferrer">
      [GitHub 图标]<span class="sr-only">GitHub</span>
    </a>
    <a href="..." target="_blank" rel="noopener noreferrer">
      [邮件图标]  <span class="sr-only">邮件</span>
    </a>
    <a href="..." target="_blank" rel="noopener noreferrer">
      [RSS 图标]  <span class="sr-only">RSS</span>
    </a>
  </div>
</footer>
```

版权在左、联系图标在右，与 flo-bit 的页脚布局一致。主题切换按钮已移至顶栏
（见契约 1），页脚不再有第三组。

图标的 SVG 全部抽在 `src/components/SocialIcon.astro` 里，按平台名选择。
`Footer.astro` 只负责排列与链接。

### 图标来源

图标造型取自 flo-bit 的 `Footer.astro`（内联 SVG，MIT）：

| 平台 | flo-bit 内的 SVG | 本项目是否使用 |
|---|---|---|
| GitHub | 24×24 viewBox 的 GitHub mark path | 是 |
| Email | 24×24 矩形信封 path | 是 |
| RSS | 20×20 圆形 RSS path | 是 |
| Bluesky | 680×620 viewBox 的蝴蝶 path | 否（无该账号） |
| Twitter/X | 24×24 的 X path | 否 |
| Instagram / Facebook / LinkedIn / Substack / YouTube | 各自 path | 否 |

**原则**：只渲染已配置链接对应的图标，不出现空占位（FR-041）。
`SocialIcon.astro` 里没有对应造型的平台会被 `Footer.astro` 过滤掉 ——
加一个没有造型的 `SOCIALS` 条目不会留下一个空方块。
本项目实际配置：GitHub（`https://github.com/dengmingcong`）、
邮件（`mailto:mc.deng@outlook.com`）、RSS（`/rss.xml`）。

### 视觉规格

| 属性 | 取值 |
|---|---|
| 尺寸 | `h-6 w-6`（24px） |
| 颜色 | `text-base-600 dark:text-base-400` |
| 悬停 | `hover:text-base-800 dark:hover:text-base-200` |
| 图标组间距 | `gap-1.5`（6px） |
| 排列 | 版权在左（`md:order-1`）、图标组居中（`md:order-2`）、主题按钮在右（`md:order-3`） |

### 可访问性（FR-042、FR-043）

- 每个图标链接内 MUST 有 `sr-only` 文本说明（`GitHub` / `邮件` / `RSS`）
- 图标本身 `aria-hidden="true"`
- 链接用 `target="_blank"` 时 MUST 带 `rel="noopener noreferrer"`
- 浅色与深色模式下均清晰可见，悬停有颜色变化

**机器键与可访问名分开**：`SOCIALS` 的 `NAME` 是机器键（决定用哪个 SVG），
`LABEL` 是给读者看的可访问名，缺省时回落到 `NAME`。GitHub 与 RSS 是专有名词，
保持英文；`Email` → `邮件`。

---

## 契约 3：文章目录（TOC）

### 布局

```text
<Container>                            ← max-w-640px，与顶栏同宽
  <div>…折叠式目录…</div>              ← 窄屏可见，正文上方
  <div class="relative mx-auto max-w-(--breakpoint-sm)">
    <article>…正文…</article>          ← 与顶栏容器同宽
    <aside class="toc-floating">…</aside>  ← 浮在正文右侧的留白里
  </div>
</Container>
```

**正文列居中，宽度与顶栏容器一致**（`max-w-640px`）—— 用户的明确要求：
正文的左边缘与站点标题对齐，右边缘与搜索按钮对齐。

**目录不与正文共享 grid**，而是绝对定位浮在正文右侧的留白里
（沿用 AstroPaper 的做法）。起点是正文列的右边缘：

| 变量 | 值 | 含义 |
|---|---|---|
| `--toc-space` | `calc((100vw - 40rem) / 2)` | 正文列右侧的留白 |
| `--toc-gap` | `clamp(0.75rem, …, 2.5rem)` | 正文与目录的间距 |
| `--toc-edge` | `clamp(0.75rem, …, 1.5rem)` | 目录距视口右边的余量 |
| `--toc-width` | `min(16rem, …)` | 目录宽度 |

| 视口 | 行为 |
|---|---|
| ≥ 1280px（80rem） | 目录浮在正文右侧的留白里，sticky 跟随滚动 |
| < 1280px | 目录以可折叠控件（`<details>`）呈现于正文上方，**不得**挤压正文宽度（FR-035） |

**实心面板**：浮动的目录是一块贴右侧的实心面板，**无边框**。

| 属性 | 浅色 | 深色 |
|---|---|---|
| 底色 | `neutral-100` | `neutral-900` |
| 边框 | 无 | 无 |

> **为什么不用磨砂**：顶栏的磨砂之所以好看，是因为正文从它下面滚过去，
> 有东西可以模糊。目录浮在右侧留白里，背后**永远**只有页面底色 ——
> `backdrop-filter` 在技术上生效，但视觉上看不出任何变化，只是多了一层
> 灰蒙蒙的色块。实心面板干净利落。

**面板必须固定不动**：面板是 `position: sticky`，`top: 6rem`（96px）。

| 约束 | 原因 |
|---|---|
| `top` ≥ 顶栏高度（84px） | 否则顶栏的玻璃会盖在面板上 |
| `z-index: 10`（低于顶栏的 50） | 同上 |
| 贴附的容器高度 = 正文高度 | sticky 只在父容器内生效；容器太矮面板就会跟着滚走 |
| 面板高度 = 内容高度 | 拉满视口的话，页面末尾正文剩余高度不够，面板会被推出视野 |

> **两个断点必须一致**：浮动目录在 80rem 出现，折叠目录就要在 80rem 消失
> （`min-[80rem]:hidden`）。若折叠目录用 `lg:hidden`（64rem），64–80rem
> 之间会出现「两个目录都没有」的空档。

**同一页面存在两个 TOC 实例**：侧栏版与折叠版。两者都带 `data-toc-nav` 标记，
脚本对**每一个**实例分别初始化。

只有浮动版的列表限高并独立滚动；折叠版随页面完整展开，不截断。


### 目录条目

| 层级 | 呈现 |
|---|---|
| 二级标题（h2） | 顶层列表项 |
| 三级标题（h3） | 缩进一级的子列表项 |

层级跳跃（如 h2 直接跳到 h4）时，缺失父级的标题提升为顶层，不报错（FR-036）。

### 滚动高亮（FR-031、FR-032）

| 行为 | 规范 |
|---|---|
| 触发 | `IntersectionObserver` 观察所有 `h2[id]`、`h3[id]` |
| 当前项判定 | 视口顶部往下第一个**已越过**的标题；判定线取 132px（顶栏 84px + 余量） |
| 高亮样式 | **仅文字**：主题色，不加粗、无背景、**无左侧竖线**。浅色 `text-accent-700`，深色 `text-accent-400` |
| 标记 | 激活项附加 `data-toc-active` 属性与 `aria-current="true"` |
| 自动滚动 | 高亮项移出目录容器可视区域时，调整容器 `scrollTop` 使其保持可见 |
| 文首特例 | 尚未越过任何标题时（读者还在正文前言），高亮**第一个**标题 —— 那是即将读到的章节 |
| 文末特例 | 滚动到文档底部时，高亮**最后一个**标题 |
| 无标题 | 不渲染目录，无空白（FR-034） |

### 锚点跳转（FR-033）

点击目录项 → 滚动到对应标题。

**约束**：顶栏是 `position: fixed`（实测高 84px），会遮挡目标标题。
MUST 通过 `scroll-padding-top` 为标题预留顶栏高度，使跳转后标题完整可见。

> **注意**：`scroll-padding-top` 与 `scroll-margin-top` **不可同时使用** ——
> 两者相加会让标题落到 196px 处，超出预期。当前实现只用
> `html { scroll-padding-top: 6rem }`（96px），它统一作用于所有滚动定位
> （锚点跳转、`focus()`、`scrollTo`），标题落点实测为 96px，顶栏底部为 84px，
> 标题不被遮挡。

---

## 契约 4：字体与排版

### 字体栈

```css
--font-sans:
  "Inter Variable", "Noto Sans SC", ui-sans-serif, system-ui, sans-serif,
  "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
--font-mono:
  "Fira Code Variable", "Noto Sans SC", ui-monospace, SFMono-Regular, Menlo,
  Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
```

三款字体均为 Google 开源字体。字体栈里**没有本机 CJK 字体** ——
Noto Sans SC 覆盖整个 CJK 统一表意文字区，回退只会在 webfont 真的缺字时
才触发，而段落中途换字体会比重字更糟。

西文在前、中文在后，顺序不可颠倒：`font-family` 逐字符匹配，
中文在前会让它的拉丁字形吞掉全部英文。

### 排版参数

| 项 | 值 | 依据 |
|---|---|---|
| 正文根字号 | `15px` | FR-056 |
| 正文行高 | `1.75` | 中文需比西文更大的行距（汉字满格无天然空隙） |
| 标题行高 | `1.3` | 标题不需额外行距 |
| 代码块行高 | `1.6` | — |
| 正文宽度 | `40em` = 600px，扣除容器 `px-3` 后正文约 38 个汉字/行 | Micro 默认的 `65ch` 对汉字偏宽 |
| 主色 | `#0f766e`（青松绿）| 见下表 |

### 主色色阶

主色是一套自建色阶，以品牌色 `#0f766e` 为 700 档：50–600 由品牌色混白得到，
800–950 由品牌色混黑得到。定义在 `src/styles/global.css` 的 `@theme` 里，
通过 `--color-accent-*` 别名暴露给 `text-accent-700` 这类工具类。

| 档位 | 色值 | 用途 | 浅色底对比度 | 深色底对比度 |
|---|---|---|---|---|
| 400 | `#87bbb7` | 深色模式的目录当前项 | 2.0:1 | **7.9:1** |
| 500 | `#579f9a` | 深色模式的导航激活态 | 2.8:1 | **5.8:1** |
| 600 | `#1b7d75` | 浅色模式的 hover 态 | **4.6:1** | 3.6:1 |
| 700 | `#0f766e` | 品牌色 / 浅色模式的导航激活态 | **5.0:1** | 3.3:1 |
| 800 | `#0d645e` | 需要更明显反馈时的深色 hover | **6.4:1** | 2.6:1 |

品牌色本身在深色底只有 3.3:1，不能直接用作深色模式的文字色，所以深色模式
要用 500 档；浅色模式的 hover 档位受 AA 4.5:1 的下限约束，只能比 700 亮
5%。

### 英文斜体（FR-051）

西文用 **Inter Variable** 的 `wght-italic.css`。可变字体自带
`font-style: italic` 的字体文件，且 `unicode-range` 天然限定在拉丁区段 ——
汉字永远匹配不到斜体 face，因此只有英文被倾斜。

```css
/* 由 @fontsource-variable/inter/wght-italic.css 提供 */
@font-face {
  font-family: "Inter Variable";
  font-style: italic;
  font-weight: 100 900;
  src: url(...inter-latin-wght-italic.woff2) format("woff2-variations");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+2000-206F,
                 U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215,
                 U+FEFF, U+FFFD;
}
```

配套：`font-synthesis-style: none` 阻止浏览器把汉字合成倾斜。

```css
body {
  font-synthesis-style: none;
}
```

> **为什么可以全局设置**：research.md 决策 3 曾警告「全局禁用会连带破坏
> 回退字体的斜体」。那个顾虑针对的是**回退字体**（fallback face）——
> 本项目栈里每个字体都是 webfont，没有任何回退 face：西文有自己的真斜体
> 文件，唯一的合成风险是中文。
>
> 实测（同一行渲染两遍，逐列比对像素）：英文斜体区**逐像素完全一致**
> → 真斜体不受影响；中文区有差异 → 合成倾斜被成功阻止。

### 中文字重

只发 **400** 一个字重。CJK 分片每个字重一套完整的，400 + 600 一起发要
1090KB（超 SC-006 的 1MB 预算），只发 400 时 541KB。标题的 600 由浏览器
合成（`font-synthesis-weight` 保持默认），汉字笔画本就密集，与真 600 视觉
差异极小。

### 中文排版细节

```css
body {
  line-break: strict;              /* 避头尾 */
  text-justify: inter-character;   /* 注意：inter-ideograph 已被规范移除 */
  overflow-wrap: break-word;
}
```

---

## 验证方式

所有契约项均可用无头浏览器（Chrome DevTools Protocol）验证：

| 契约 | 验证手段 |
|---|---|
| 导航结构与顺序 | DOM 查询 `header nav a` 的文本与 href 序列 |
| 高亮态 | 逐个访问栏目页，读取激活项的 class / `aria-current` |
| 页脚图标 | DOM 查询 `footer a svg` 数量与 `href` |
| TOC 位置与高亮 | 滚动页面，读取目录项的激活 class；测量正文与目录的横向位置 |
| 字体 | `getComputedStyle` 读取 `font-family`；截图目视核对基线 |
| 字号 | `getComputedStyle(document.documentElement).fontSize` |
