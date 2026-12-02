# 搜索与评论

## 搜索

`pnpm build` 会在构建后自动执行 `pagefind --site dist`，生成静态搜索索引。

搜索是**顶栏的放大镜按钮弹出的对话框**，没有独立的 `/search/` 页面 ——
弹窗是唯一的搜索入口。搜索界面文案在 `src/components/PageFind.astro` 的
`translations` 选项中配置。

按 `/` 或 `Cmd/Ctrl + K` 可快速打开搜索框，按 `Esc` 关闭。

> Pagefind 的 UI 包（约 570KB）在**第一次打开弹窗时**才动态加载，
> 首屏不下载。用的是 `@pagefind/default-ui` 而不是 `astro-pagefind`
> —— 后者没有兼容 Astro 7 的版本。

> 索引只在 `pnpm build` 之后生成，`pnpm dev` 下搜索不可用。要在开发环境
> 测试搜索，请运行 `pnpm build && pnpm preview`。

## 评论（Giscus）

评论功能已集成并配置完成，基于 GitHub Discussions。

仓库侧的准备工作（一次性）：

1. 仓库 Settings → General → Features 开启 **Discussions** ✅
2. 在仓库安装 **Giscus App**：<https://github.com/apps/giscus/installations/new>
   勾选 `dengmingcong/dengmingcong.github.io` 并授权 ✅
3. 从 <https://giscus.app> 获取 `repoId` 与 `categoryId`

凭据放在两处：

- **本地开发** —— 复制 `.env.example` 为 `.env` 并填入
- **生产构建** —— 仓库 Settings → Secrets and variables → Actions →
  Variables 中的四个 `PUBLIC_GISCUS_*`

```bash
PUBLIC_GISCUS_REPO="dengmingcong/dengmingcong.github.io"
PUBLIC_GISCUS_REPO_ID="R_kgDOV44cxg"
PUBLIC_GISCUS_CATEGORY="General"
PUBLIC_GISCUS_CATEGORY_ID="DIC_kwDOV44cxs4DMPwe"
```

这些值不是密钥 —— Giscus 会把它们写进页面的 client 脚本，任何人都能看到。

只要有一项为空，评论区就不会渲染，站点依然可以正常构建和发布。
