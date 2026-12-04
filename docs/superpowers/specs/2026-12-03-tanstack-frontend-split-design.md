# Chunk 3：拆出 Studio，前端迁移到 TanStack Start

**日期：** 2026-12-03
**状态：** 已批准（2026-12-03）

## 与 Chunk 2（依赖升级）的关系

`docs/superpowers/specs/2026-12-03-dependency-upgrade-design.md`（Chunk 2）计划分阶段升级现有 Next 应用：阶段 0 安全补丁（已在分支 `chore/phase0-security-patch` 上完成）、阶段 1 清理、阶段 2 Sanity 3→6、阶段 3 Next 15→16、阶段 4 其余大版本。

本 chunk 会删掉整个 Next 应用，所以两边有重叠：Next 16、next-intl、next-auth、next-themes 这些升级对新前端都没有意义；Sanity 3→6 的升级和 Studio 搬家改的是同一批文件。

**项目所有者的决定：Chunk 2 只做阶段 0。**
- 阶段 0（安全补丁）先合并、上线，保证迁移期间线上的旧站是安全的。这也是对比脚本的基线。
- 阶段 1–4 不再执行。其中仍然有价值的部分由本 chunk 接手：Sanity 6 在新的 `apps/studio` 里一步到位，`/feed.xml` 在 `apps/web` 里重写，`live.ts`、Sentry 残留和模板图片随旧应用一起删除。
- 阶段 0 里修好的 CI（pnpm 版本、Node 22、`check-types` 步骤）保留，新应用的包也要接入。

新应用里的所有依赖都直接用当前最新的大版本（Sanity 6 及其配套插件、`@sanity/client`、`@sanity/image-url` 2 等），不继承旧应用的版本号。

## 意图

`apps/who-is-miles-guo` 现在是一个 Next.js 15 应用，里面同时装着对外站点和内嵌的 Sanity Studio（`/studio`）。

- 项目所有者想用 **TanStack 的路由**（类型安全的 path/search params、loader）来写前端，这是迁移的主要动机。
- 架构上要把“编辑用的 Studio”和“读者看到的站点”拆开：这个项目没有自研后端，真正的后端是 Sanity Content Lake；Studio 只是编辑界面，不该和站点绑在一个应用、一套依赖里。

结果是 monorepo 第一次有了真实的多包结构：

```
Sanity Content Lake          ← 数据/后端，不动
   ↑                ↑
apps/studio         apps/web（TanStack Start，SSR + CDN 缓存）
（独立 Studio）
   ↘                ↙
   packages/content（GROQ 查询、typegen 生成的类型、共享常量）
```

## 目标

1. 新建 `apps/web`：TanStack Start（React），SSR，部署在 Vercel，替代现有站点。
2. 新建 `apps/studio`：独立 Sanity Studio，用 `sanity deploy` 托管（`*.sanity.studio`）。
3. 新建 `packages/content`：查询 + 生成类型 + 语言常量，两边共用。
4. **所有在线路由 URL 保持不变**，SEO 元数据（title、description、og、twitter）保持等价。
5. 视觉上与现站一致（这次不改设计）。
6. 首页时间线的筛选用 TanStack Router 的 `validateSearch` + `loaderDeps` 实现。
7. 零停机切换、可回滚；切换后删除 `apps/who-is-miles-guo`。

## 非目标

- 评论和登录（NextAuth、`/login`、`/api/create-comment`、`write-comment`、`navbar` 的 session 部分）：功能开关本来就是关的，**这次整块不迁**，代码随旧 app 删除，留在 git 历史里。将来要做，用 server function + Better Auth 之类重新做。
- 暗色模式（`next-themes`、`ThemeToggle`）：本来就关着，不迁。
- Visual Editing、Sanity Live、发布即刷新的 webhook：不做（可作为后续 chunk）。
- 改 Sanity schema 或内容。
- 设计系统 / `packages/ui`：后续 chunk。

## 反目标（技术上成功但算失败的情况）

- 任何现有在线 URL 变成 404 或者变了地址（不迁的模板页按下文做 301，不算违反）。
- 页面的 SSR HTML 里缺少 title、description、og/twitter 标签（分享预览坏掉）。
- Sanity token 出现在浏览器 bundle 或客户端请求里。
- 编辑因为 Studio 搬家而无法继续工作（必须在切换前就能用新 Studio）。

## 约束

- pnpm workspace + turbo，monorepo 根不变；`pnpm-workspace.yaml` 已经包含 `apps/*`、`packages/*`。
- 部署在 Vercel，生产域名 `whoismilesguo.info`。
- Sanity 项目和 dataset 不变；schema 不变（Studio 只是搬家）。
- 双语：`en`（默认）、`zh`，URL 带语言前缀（`/en/...`、`/zh/...`）。
- 现有环境变量：`NEXT_PUBLIC_SANITY_PROJECT_ID`、`NEXT_PUBLIC_SANITY_DATASET`、`NEXT_PUBLIC_SANITY_API_VERSION`（可选）、`SANITY_API_TOKEN`、`NEXT_PUBLIC_SITE_URL`。新应用里需要改成 Vite/Start 的命名方式（见“留给实现者”）。

## 方案对比（渲染方式）

| 方案 | 说明 | 取舍 |
|---|---|---|
| **A. Start SSR + CDN 缓存（已选）** | 每个请求服务端渲染，Vercel CDN 用 `s-maxage` + `stale-while-revalidate` 缓存；站内导航由 loader 客户端取数 | 发布后几分钟内可见、无需重建；search params + loader 联动是 TanStack 路由的核心用法；将来的评论/feed 直接用 server function。代价：依赖 Nitro 在 Vercel 上的 serverless 运行时，需要先验证 |
| B. Start 静态预渲染（SSG） | 构建时生成全部页面，Sanity webhook 触发重建 | 最快最便宜、无服务端；但每次发布都要重建，首页筛选只能把全部文章塞给客户端过滤，将来评论还得补服务端 |
| C. 纯 SPA（Vite + Router） | 浏览器直接查 Sanity | 服务端不出内容，SEO 和分享预览失效——对这个站是硬伤，直接排除 |

**选 A**，由项目所有者在对话中确认。A+B 混合（个别静态页预渲染）以后可作为优化，本 chunk 不做。

另外考虑过“留在 Next 上做现代化”：Next 对 CMS 内容站的支持更完整（RSC、按 tag revalidate、next-sanity）。但迁移的核心动机是 TanStack 路由，项目所有者选择迁移。

## 已定的设计

### 路由范围

当前真正在用、在导航里可达的路由，全部按原 URL 迁移：

| 旧路由 | 新路由文件（示意） | 备注 |
|---|---|---|
| `/` | 根路由重定向 | 见下方“语言检测” |
| `/$locale` | 首页时间线 | `?category=<slug>&order=asc\|desc` |
| `/$locale/about-miles` | 关于页 | 用到 featured posts、categories、banner |
| `/$locale/post/$slug` | 文章页 | 含 `head()` 元数据、other posts；评论区不迁 |
| `/$locale/category/$slug` | 分类页 | |

以下是 Tailwind Spotlight 模板遗留（作者 Spencer Sharp、Planetaria 等占位内容），导航里没有入口，**不迁**，旧 app 删除时一起删掉：`about-us`、`articles`、`projects`、`uses`、`login`，以及 `navbar.tsx`（Company/Contact 占位链接）。

**重定向（我的决定）：** 为了不让旧 URL 直接 404，在 `apps/web` 里加 301：
- `/$locale/{about-us,articles,projects,uses,login}` → `/$locale`
- `/studio` 和 `/studio/*` → 新 Studio 的根地址（主机名在 Studio 首次部署时确定，实现时先用占位值）
- `/api/auth/*`、`/api/create-comment` 直接返回 404 即可（不是给人访问的地址）。

### `/feed.xml`

现在的实现是模板遗留（作者写死成 Spencer Sharp，抓取不存在的 `/articles/`），线上一直返回 500。**我的决定：** 在 `apps/web` 里用 server route 重写，直接从 Sanity 取文章生成 RSS（默认语言 `en`；每种语言单独出 feed 留到以后），作者、标题等改成本站的信息。

### 首页时间线：search params

- `validateSearch`：`category` 是可选字符串；`order` 只能是 `'asc' | 'desc'`，**默认 `'asc'`**。现在“缺 `order` 就 redirect 补上”的逻辑，改成由 schema 提供默认值，不再重定向（URL 上可以不出现 `order=asc`）。
- `loaderDeps: ({ search }) => ({ category, order })`，筛选变化时重新取数。
- 排序目前在组件里根据 `order` 做（查询里固定 `publishedAt desc`）；保持现在的行为即可。

### 语言（i18n）

- **我的决定：** 用 `use-intl`（next-intl 的底层、与框架无关的库），`messages/en.json`、`messages/zh.json` 原样复用，`useTranslations` 调用处基本不用改。不选 Paraglide，因为要重写所有调用处，收益不明显。
- `$locale` 布局路由在 `beforeLoad` 里校验 locale，不合法就重定向到 `/en`（和现在的行为一致）。
- **语言检测（我的决定）：** 访问 `/` 时根据 `Accept-Language` 在 `en`、`zh` 之间选，没有匹配就用 `en`。现在的行为是 `/` 一律跳 `/en`（next-intl 的 middleware 放错了位置，从来没执行过），所以这算一次小的行为改进。
- `Link` 包一层，自动带上当前 `locale` 参数，替代 `@/i18n/navigation` 的 `Link`。header 里的语言切换保持“同一路径、换语言前缀”的行为。

### 数据获取

- 查询原样搬到 `packages/content`。`defineQuery` 改为从 `groq` 包导入（不再依赖 `next-sanity`）。
- `apps/web` 里用 `@sanity/client`，**只在服务端使用**：路由 loader 调用 `createServerFn` 包装的取数函数，确保 `SANITY_API_TOKEN` 永远不进客户端 bundle。`useCdn: true`（生产）。
- 删掉 `lib/live.ts`（`defineLive`，从来没被调用过）。

### 缓存

- 页面响应头：`Cache-Control: public, s-maxage=300, stale-while-revalidate=86400`（5 分钟新鲜、过期后后台刷新）。具体数值由实现者在根路由或各路由的 `headers()` 里统一设置。
- 编辑发布后最多约 5 分钟可见，项目所有者已认可这个延迟。

### SEO 元数据

- 根/locale 布局：按语言的 title、description、keywords、og、twitter（`summary_large_image`），og 图片用 `public/banner-en.png` / `banner-zh.png`，内容和现在的 `generateMetadata` 一致。
- 文章页：标题、摘要、主图、分类关键词，逻辑同现在的 `generateMetadata`；找不到文章时返回 404（`notFound()`）。
- 字体：fontshare Switzer 的 `<link>` 和 `apple-mobile-web-app-title` 放进 `head()`；favicon、apple-icon、manifest 搬到 `public/`。

### 图片

- `next/image` 换成普通 `<img>`。Sanity 图片用已有的 `@sanity/image-url`，加上 `.width()`、`.auto('format')`，并设置 `width`/`height`/`loading="lazy"`，避免布局抖动。
- 本地静态图（`src/images/...`）用 Vite 的资源导入。

### 样式和组件

- Tailwind v4 改用 `@tailwindcss/vite`；`globals.css` 原样搬过来。去掉 `easymde` 的 css 引入（只有评论编辑器用到）。
- 用到的组件（`header`、`footer`、`layout`、`container`、`timeline`、`post-list`、`featuredPosts`、`otherPosts`、`ArticleLayout`、`markdown`、`banner`、`category-navigation-menu`、`ui/*`、`button` 等）原样搬过来，只替换 Next 专有的 API：`next/link` → TanStack `Link`，`next/navigation` → TanStack 的 router hooks，`next/image` → `<img>`，删掉 `'use client'`。
- `FeatureFlags` 里只保留还在用的 `showUnfinishedUI`；`comment`、`isDarkThemeEnabled` 连同对应代码一起删。
- 分析：`@vercel/analytics/react`、`@vercel/speed-insights/react`。

### Studio（`apps/studio`）

- 搬过去的内容：`sanity.config.ts`、`sanity.cli.ts`、`schemaTypes/`、`structure.ts`。去掉 `basePath: '/studio'`。
- `sanity-plugin-markdown/next` 改成非 Next 版本的入口。
- `postType` 里校验 slug 唯一性用的 `client` 原本来自 `next-sanity`，改成用 Sanity 校验上下文提供的 `getClient({ apiVersion })`。
- 用 `sanity deploy` 部署到 `*.sanity.studio`（具体主机名由项目所有者在首次部署时选）。
- **插件大版本升级与数据（我的决定）：** 新 Studio 直接用 Sanity 6 和最新的插件（`@sanity/document-internationalization`、`sanity-plugin-internationalized-array`、`sanity-plugin-markdown`）。先阅读各自的迁移说明，然后在**复制出来的非生产 dataset** 上演练：新建、编辑文章，切换语言版本，编辑 Markdown 字段，并确认旧文档能正常打开。如果某个插件要求迁移数据，先停下来，向项目所有者确认后再对生产 dataset 执行。
- **只保留一个 Studio（我的决定）：** 新 Studio 在生产 dataset 上验证通过后，立刻在旧应用里把 `/studio` 改成重定向到新 Studio，避免两个不同大版本的 Studio 同时写同一个 dataset。
- 环境变量改用 `SANITY_STUDIO_PROJECT_ID`、`SANITY_STUDIO_DATASET`。

### Typegen（`packages/content`）

- schema 留在 `apps/studio`（它是 Studio 的事）。
- 流程：在 studio 里 `sanity schema extract` → 输出 `schema.json` 到 `packages/content`；在 `packages/content` 里 `sanity typegen generate` 扫描查询文件、生成 `types.ts`。在根上用一个 `typegen` 脚本把两步串起来。
- `packages/content` 还要导出：`LocaleEnum`、`locales`、`defaultLocale`（studio 的文档国际化插件和 web 都要用）。

### 部署和切换

1. **第 0 步（先做，用来验证）：** 用最小的 TanStack Start 应用（一个页面 + 一次 Sanity 查询 + 一个 server function）部署到一个新的 Vercel 项目（Root Directory = `apps/web`），确认 SSR、server function 和缓存头都正常。如果在 Vercel 上跑不通，先停下来，回头和项目所有者讨论（备选：Netlify、Cloudflare）。
2. Studio 先上线（`sanity deploy`），编辑确认能正常使用。
3. `apps/web` 在 preview 域名上和旧站逐路由对比（见“验证”）。
4. 把 `whoismilesguo.info` 从旧 Vercel 项目切到新项目。回滚 = 切回旧项目。
5. 观察一段时间（建议一周）后，删除 `apps/who-is-miles-guo` 和旧 Vercel 项目。
- 两个 Vercel 项目都用 `turbo-ignore`，只在自己相关的文件变动时才构建。

## 验证

- `pnpm build`、类型检查在所有包上通过。
- 一个对比脚本：拿一组 URL（每种语言：首页、带 `category` 的首页、about-miles、至少 3 篇文章、至少 2 个分类、一个不存在的文章），分别请求旧站和新的 preview，比较状态码、`<title>`、`meta description`、`og:*`、`twitter:*`。除了有意改动的地方（`/` 的语言检测、`feed.xml`、首页不再自动补 `order`），其余必须一致。
- 检查客户端 bundle 里不包含 `SANITY_API_TOKEN` 的值。
- 页面响应带有预期的 `Cache-Control`。
- 在浏览器里人工比对视觉效果。

## 留给实现者

- TanStack Start 项目的具体脚手架和目录（文件路由的命名）。
- 环境变量的新名字和读取方式（服务端用 `process.env`；只有真正公开的值才用 `VITE_` 前缀，token 绝对不能用）。
- `turbo.json` 里新任务的接法（`typegen`、各应用的 `build`/`dev`）。
- 组件搬迁时的小重构，只要不改变外观和行为。
- `feed.xml` 的具体字段。
