# dengmingcong.github.io

个人博客，基于 [Astro](https://astro.build/) + [Astro Micro](https://github.com/trevortylerlee/astro-micro) 主题构建，部署在 GitHub Pages。

站点地址：<https://dengmingcong.github.io>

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

## 快速开始

需要 Node.js >= 22.23.4（推荐 24 LTS）。

```bash
nvm install 24 && nvm use 24
corepack enable        # 启用 pnpm
pnpm install
pnpm dev               # http://localhost:4321
```

常用命令：

```bash
pnpm dev            # 启动开发服务器
pnpm build          # 类型检查 + 构建 + 生成搜索索引
pnpm preview        # 本地预览构建产物
pnpm lint           # ESLint
pnpm format         # Prettier 格式化
```

> 搜索索引只在 `pnpm build` 之后生成，`pnpm dev` 下搜索不可用。

## 文档

| 章节                                 | 内容                                         |
| ------------------------------------ | -------------------------------------------- |
| [技术栈与架构](docs/architecture.md) | 整体构成、目录结构、为什么是静态输出         |
| [本地开发](docs/development.md)      | 环境准备、命令、构建流程、代码风格           |
| [站点配置](docs/configuration.md)    | `src/consts.ts`、界面语言与文案约定          |
| [写文章](docs/content.md)            | frontmatter 字段、草稿、标签、目录、正文组件 |
| [明暗主题](docs/theming.md)          | 主题切换的实现、配色、顶栏分隔线             |
| [字体与中文排版](docs/fonts.md)      | 字体栈、字重、加载体积、中文排版细节         |
| [搜索与评论](docs/features.md)       | Pagefind 搜索、Giscus 评论的配置             |
| [部署](docs/deployment.md)           | GitHub Pages、自定义域名、Docker、升级主题   |

## 许可

本站代码以 MIT 协议开源。主题 [Astro Micro](https://github.com/trevortylerlee/astro-micro) 亦为 MIT。
