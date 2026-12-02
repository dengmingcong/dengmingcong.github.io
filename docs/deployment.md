# 部署

推送到 `main` 分支即触发 GitHub Actions 自动构建并发布到 GitHub Pages。

首次使用需要在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。

工作流定义见 `.github/workflows/deploy.yml`。

## 绑定自定义域名

1. 在 DNS 服务商处添加 `CNAME` 记录指向 `dengmingcong.github.io`
2. 在 `public/` 下创建 `CNAME` 文件，内容为你的域名
3. 把 `astro.config.ts` 的 `site` 改成 `https://你的域名`
4. 在仓库 Settings → Pages 中开启 **Enforce HTTPS**

## Docker 部署

仓库里有 `Dockerfile` 与 `compose.yaml`，可以把站点打包成镜像自建部署：

```bash
docker build -t dengmingcong.github.io .
docker compose up
```

Dockerfile 以构建产物为准 —— 依赖装好后先 `pnpm build`，再用静态服务器
托管 `dist/`。这和 GitHub Pages 的产物是同一份。

## 升级主题

Astro Micro 的升级方式是「比对上游 + 手动合并」：

```bash
git remote add upstream https://github.com/trevortylerlee/astro-micro.git
git fetch upstream
git diff upstream/main -- src/          # 查看上游改动
```

`src/components/`、`src/pages/` 和 `src/consts.ts` 是本地改动较多的地方，
升级时通常会冲突，需要手动合并。

主题不是以依赖的形式引入的，而是**源码 fork** —— `src/` 下的文件就是
主题代码本身，改动直接落在仓库里。代价是升级要手工合并，收益是没有
一层间接，改主题源码不用绕。
