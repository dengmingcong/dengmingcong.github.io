# 本地开发

需要 Node.js >= 22.23.4（推荐 24 LTS）。

```bash
nvm install 24 && nvm use 24
corepack enable        # 启用 pnpm
pnpm install
pnpm dev               # http://localhost:4321
```

## 常用命令

```bash
pnpm dev            # 启动开发服务器
pnpm build          # 类型检查 + 构建 + 生成搜索索引
pnpm preview        # 本地预览构建产物
pnpm lint           # ESLint
pnpm format         # Prettier 格式化
```

> **注意**：搜索索引只在 `pnpm build` 之后生成，`pnpm dev` 下搜索不可用。
> 想在开发环境测试搜索，请运行 `pnpm build && pnpm preview`。

## 构建流程

`pnpm build` 实际执行三步：

```bash
astro check && astro build && pagefind --site dist && node copy-pagefind.mjs
```

1. **`astro check`** —— 类型检查。`.astro` 文件的类型错误在这一步暴露，
   不会拖到后面。
2. **`astro build`** —— 构建静态产物到 `dist/`。
3. **`pagefind --site dist`** —— 扫描 `dist/`，生成搜索索引。
4. **`copy-pagefind.mjs`** —— 把索引搬到 Astro 的输出目录结构下。

分步执行的好处是：类型错误和构建错误不会混在一起，搜索索引的问题也
单独可见。

## 容器化开发

仓库里有 `Dockerfile` 与 `compose.yaml`，用于在容器里跑开发环境：

```bash
docker compose up
```

需要 `docker compose` 与 `docker-compose` 两个命令时，前者是新写法、
后者是旧写法；`compose.yaml` 用的是新版文件名。

## 代码风格

- **Prettier** 负责格式化，`pnpm format` 写回，`pnpm format:check` 只检查
- **ESLint** 负责静态检查，`pnpm lint`
- 提交信息用 **Conventional Commits**（`cz` 也接好了，`pnpm cz` 走交互式
  提问）

`.prettierignore` 里排除了大部分目录 —— Prettier 只处理 `src/`、`public/`、
`.github/` 以及若干根级配置文件，`README.md` 也在内。`CHANGELOG.md` 被排除了：
它由 standard-version 生成，包含上游项目的完整历史，重新排版会让主题替换
那一条改动淹没在上百处换行变化里。
