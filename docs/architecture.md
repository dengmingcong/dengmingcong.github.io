# 技术栈与架构

## 技术栈

| 能力     | 实现                                                                |
| -------- | ------------------------------------------------------------------- |
| 框架     | Astro 7（静态输出，无服务端）                                       |
| 主题     | [Astro Micro](https://github.com/trevortylerlee/astro-micro)（MIT） |
| 样式     | Tailwind CSS 4                                                      |
| 内容     | Markdown / MDX + Content Collections（Zod schema 校验）             |
| 代码高亮 | Shiki（`css-variables` 主题，明暗双模式）                           |
| 全文搜索 | [Pagefind](https://pagefind.app/)（构建时生成静态索引）             |
| 评论     | [Giscus](https://giscus.app/)（基于 GitHub Discussions）            |
| 订阅     | RSS                                                                 |
| 站点地图 | `@astrojs/sitemap`                                                  |
| 部署     | GitHub Actions（`withastro/action`）                                |
| 界面语言 | 中文（无 i18n 层，文案写在组件里或 `src/consts.ts`）                |
| 内容语言 | 中文                                                                |

## 目录结构

```
src/
├── components/       # UI 组件
├── consts.ts         # ← 站点配置主入口（SITE / HOME / BLOG / SOCIALS）
├── content/
│   ├── blog/         # 文章，一篇一个 .md 文件（文件名即 slug）
│   └── info/         # 独立页面（about.mdx / intro.mdx）
├── content.config.ts # 内容集合 schema
├── layouts/          # 页面布局（Layout / PostLayout）
├── lib/utils.ts      # 工具函数（cn / formatDate / readingTime）
├── pages/            # 路由
├── styles/           # 全局样式与字体变量
└── types/            # 类型定义
```

路径别名 `@/*` → `./src/*`。

## 静态输出，无服务端

站点是纯静态的：构建期把 Markdown 编译成 HTML，搜索索引由 Pagefind 在构建
后生成静态文件。没有任何服务端运行时，也就没有服务端成本、冷启动和运行时
故障点。

代价是所有依赖「按请求计算」的功能都需要在构建期解决：

- 阅读时长在构建时从正文算出（`src/lib/utils.ts` 的 `readingTime`）
- 搜索索引在 `pnpm build` 后由 `pagefind --site dist` 生成
- RSS 与站点地图由 `@astrojs/rss`、`@astrojs/sitemap` 在构建期写出

这些取舍带来的好处是：GitHub Pages 就能托管，不需要服务器，页面速度只
取决于静态资源的体积。
