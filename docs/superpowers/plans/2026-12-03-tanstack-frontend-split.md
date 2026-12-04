# Chunk 3：拆出 Studio + TanStack 前端 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal：** 用 `apps/web`（TanStack Start，SSR）+ `apps/studio`（独立 Sanity 6 Studio）+ `packages/content`（查询/类型/常量）替代 `apps/who-is-miles-guo`，在线 URL 和 SEO 元数据保持不变。

**Architecture：** Sanity Content Lake 是唯一后端。`apps/web` 的路由 loader 通过 `createServerFn` 在服务端查 Sanity（token 只在服务端），页面由 Vercel CDN 按 `s-maxage` 缓存。旧 URL 的 301 在一个 request middleware 里统一处理。Studio 独立部署到 `*.sanity.studio`。

**Tech Stack：** TanStack Start（React）+ TanStack Router、Vite、Nitro（Vercel）、`@sanity/client`、`groq`、`@sanity/image-url` 2、`use-intl`、Tailwind v4（`@tailwindcss/vite`）、zod、vitest、`feed`、Sanity 6、pnpm + turbo。

**Spec：** `docs/superpowers/specs/2026-12-03-tanstack-frontend-split-design.md`

> 提示：TanStack Router 仓库里有一份官方的 `packages/react-start/skills/lifecycle/migrate-from-nextjs` 指南，搬页面时可以对照着看。所有依赖都装当前最新的大版本，API 名称以安装后的类型定义为准（比如 `createServerFn(...).inputValidator` 在旧版本里叫 `.validator`）。

## Global Constraints

- 语言：`en`（默认）、`zh`；URL 一律带语言前缀。
- 在线路由保持原 URL：`/$locale`、`/$locale/about-miles`、`/$locale/post/$slug`、`/$locale/category/$slug`、`/feed.xml`。
- 首页 search：`category?: string`，`order: 'asc' | 'desc'`，默认 `'asc'`，**不再重定向**。
- 页面缓存头：`Cache-Control: public, s-maxage=300, stale-while-revalidate=86400`。
- 301：`/$locale/{about-us,articles,projects,uses,login}` → `/$locale`；`/studio`、`/studio/*` → `STUDIO_URL`。
- `SANITY_API_TOKEN` 只能出现在服务端代码里；公开变量只有 `VITE_SANITY_PROJECT_ID`、`VITE_SANITY_DATASET`、`VITE_SANITY_API_VERSION`。服务端专用：`SANITY_API_TOKEN`、`SITE_URL`、`STUDIO_URL`。
- 视觉和现站一致；评论、登录、暗色模式不迁。
- 包名：`@nfsc/content`、`@nfsc/web`、`@nfsc/studio`。
- Studio 的环境变量：`SANITY_STUDIO_PROJECT_ID`、`SANITY_STUDIO_DATASET`。
- 动生产 dataset 的数据迁移、`sanity deploy`、Vercel 项目创建和域名切换，都要**先找项目所有者确认**，实现者不能自己执行。

## Review Focus

1. URL 里的 `order` 不合法（`?order=DESC`、`?order=`）时应该回落到 `asc`，不能报错页。→ Task 6 的 `homeSearchSchema` 测试。
2. 分类 slug 不存在（`?category=nope` 或 `/en/category/nope`）应该显示“没有文章”的空状态，不能 500。→ Task 6、Task 7 的 loader 测试。
3. 文章只存在于一种语言时，在文章页切换语言会打开 `/zh/post/<英文 slug>`，这时要渲染带站点布局的 404，而不是崩溃。→ Task 7 的 `getPostPage` 测试（返回 `null` 时 loader 抛出 `notFound`）。
4. `Accept-Language` 的各种写法：`zh-TW`、带 q 值、空值、`*`。→ Task 4 的 `pickLocale` 测试。
5. 旧 URL 带结尾斜杠（`/en/about-us/`）或者是 `/studio` 的深层路径，都要正确 301。→ Task 8 的 `legacyRedirect` 测试。

---

## 文件结构

```
packages/content/
  package.json  tsconfig.json  sanity-typegen.json
  schema.json                      ← 由 studio 生成（提交到仓库）
  src/locales.ts                   LocaleEnum、locales、defaultLocale、isLocale
  src/queries/post.queries.ts      从旧 src/sanity/queries.ts 搬来
  src/queries/category.queries.ts  从旧 src/sanity/queries/category.queries.ts 搬来
  src/types.ts                     typegen 生成
  src/index.ts
apps/studio/
  package.json  tsconfig.json  sanity.config.ts  sanity.cli.ts  .env.example
  schemaTypes/*  structure.ts      从旧 src/sanity/ 搬来
apps/web/
  package.json  vite.config.ts  tsconfig.json  vitest.config.ts  .env.example
  public/                          banner-*.png、favicon、apple-icon、manifest、web-app-manifest-*.png
  scripts/compare-sites.ts         新旧站对比脚本
  scripts/compare-paths.txt
  src/router.tsx  src/start.ts     start.ts 里注册 redirect middleware
  src/routes/__root.tsx            <html>、全局 css、Analytics
  src/routes/index.tsx             “/” → 按 Accept-Language 重定向
  src/routes/$locale.tsx           校验 locale、站点 head、IntlProvider、Layout
  src/routes/$locale/index.tsx     时间线
  src/routes/$locale/about-miles.tsx
  src/routes/$locale/post.$slug.tsx
  src/routes/$locale/category.$slug.tsx
  src/routes/feed[.]xml.ts
  src/lib/sanity.server.ts         @sanity/client（只在服务端）
  src/lib/content.functions.ts     createServerFn 包装的取数函数
  src/lib/image.ts                 urlFor
  src/lib/locale.ts                pickLocale
  src/lib/redirects.ts             legacyRedirect
  src/lib/home-search.ts           homeSearchSchema
  src/lib/seo.ts                   siteHead、postHead
  src/lib/feed.ts                  buildFeed
  src/lib/cache.ts                 PAGE_CACHE_CONTROL
  src/i18n/messages/{en,zh}.json   从旧 messages/ 搬来
  src/i18n/IntlProvider.tsx  src/i18n/LocaleLink.tsx
  src/components/**  src/post/**   从旧应用搬来的组件
  src/styles.css                   旧 globals.css
```

---

### Task 1：`apps/web` 骨架 + Vercel 部署验证（关卡）

**Files:**
- Create: `apps/web/{package.json,vite.config.ts,tsconfig.json,.env.example}`、`src/router.tsx`、`src/routes/__root.tsx`、`src/routes/index.tsx`（临时页面）、`src/lib/sanity.server.ts`、`src/lib/cache.ts`

**Interfaces:**
- Produces：`sanityClient`（`src/lib/sanity.server.ts`，`@sanity/client` 实例：`useCdn: true`，从 `process.env` 读 `SANITY_API_TOKEN`，从 `import.meta.env` 读 `VITE_SANITY_*`，apiVersion 默认 `'2025-02-19'`）；`PAGE_CACHE_CONTROL = 'public, s-maxage=300, stale-while-revalidate=86400'`。

- [ ] **Step 1：** 搭好 TanStack Start 应用：`vite.config.ts` 里放 `tanstackStart()`、`nitro()`、`viteReact()`、`tailwindcss()`，`tsconfig` 里配 `@/*` 路径别名，`package.json` 里写 `dev`、`build`、`start`、`check-types`（`tsc --noEmit`）、`test`（`vitest run`）这几个脚本。
- [ ] **Step 2：** 临时首页：`createServerFn({ method: 'GET' })` 执行 `count(*[_type == "post"])`，在 loader 里调用并渲染这个数字；路由的 `headers()` 返回 `PAGE_CACHE_CONTROL`。
- [ ] **Step 3：** 运行 `pnpm --filter @nfsc/web build && pnpm --filter @nfsc/web start`，打开首页，应该看到文章数（大于 0）。
- [ ] **Step 4：** 提交：`git commit -m "feat(web): scaffold TanStack Start app"`
- [ ] **Step 5（需要项目所有者操作）：** 请项目所有者新建 Vercel 项目（Root Directory 填 `apps/web`）并配置环境变量，然后部署 preview。执行 `curl -sI <preview>/`，应该返回 200，响应头里有 `cache-control: public, s-maxage=300, ...`；页面上显示文章数。**如果失败，停下来汇报，不要继续往下做。**

### Task 2：`packages/content` 骨架（常量 + 查询）

**Files:**
- Create: `packages/content/{package.json,tsconfig.json}`、`src/locales.ts`、`src/queries/post.queries.ts`、`src/queries/category.queries.ts`、`src/index.ts`、`src/locales.test.ts`

**Interfaces:**
- Produces：
  - `enum LocaleEnum { en = 'en', zh = 'zh' }`
  - `locales: LocaleEnum[]`
  - `defaultLocale = LocaleEnum.en`
  - `isLocale(v: unknown): v is LocaleEnum`
  - 查询常量（名字和内容都与旧代码相同，只把 `defineQuery` 的来源改成 `groq`）：`FEATURED_POSTS_QUERY`、`ALL_POSTS_QUERY`、`POST_QUERY`、`CATEGORY_POST`、`GET_OTHERS_POSTS_QUERY`、`CATEGORY_QUERY`、`CATEGORIES_QUERY`
  - `POST_QUERY` 去掉 `comments` 子查询（评论不迁）。
  - 新增 `FEED_POSTS_QUERY`：语言等于 `$language` 的文章，按 `publishedAt desc` 排序，取前 50 篇，字段为 `{title, "slug": slug.current, publishedAt, excerpt}`。

- [ ] **Step 1：** 写测试 `isLocale`：`'en'`、`'zh'` 返回 true；`'fr'`、`''`、`undefined` 返回 false。
- [ ] **Step 2：** 运行 `pnpm --filter @nfsc/content test`，应该失败。
- [ ] **Step 3：** 实现上面列出的导出。
- [ ] **Step 4：** 再跑同一条命令，应该通过。
- [ ] **Step 5：** 提交：`git commit -m "feat(content): shared locales and GROQ queries"`

### Task 3：`apps/studio`（Sanity 6）+ typegen 流程

**Files:**
- Create: `apps/studio/{package.json,tsconfig.json,sanity.config.ts,sanity.cli.ts,.env.example}`、`schemaTypes/*`、`structure.ts`（从旧 `src/sanity/` 搬来）、`packages/content/sanity-typegen.json`
- Modify: 根 `package.json`（加 `typegen` 脚本）、`turbo.json`

**Interfaces:**
- Consumes：`LocaleEnum`（来自 `@nfsc/content`）
- Produces：`packages/content/schema.json`、`packages/content/src/types.ts`（查询结果类型，比如 `POST_QUERYResult`，命名和旧的 `types.ts` 一致）

- [ ] **Step 1：** 搬 schema 和配置：去掉 `basePath`；markdown 插件改用非 Next 的入口；`postType` 的 slug 唯一性校验改成用 `context.getClient({ apiVersion: '2025-02-19' })`。
- [ ] **Step 2：** 依赖装 Sanity 6 和配套插件的最新版本。阅读 `@sanity/document-internationalization`、`sanity-plugin-internationalized-array`、`sanity-plugin-markdown` 各自的迁移说明，把需要关注的点记在 PR 描述里。
- [ ] **Step 3：** 根脚本 `typegen` 依次执行两步：在 `apps/studio` 里运行 `sanity schema extract --path ../../packages/content/schema.json`，再在 `packages/content` 里运行 `sanity typegen generate`（扫描 `src/queries/**`，输出 `src/types.ts`）。运行 `pnpm typegen`，生成的 `types.ts` 应该包含 `POST_QUERYResult`、`CATEGORIES_QUERYResult`。
- [ ] **Step 4：** 运行 `pnpm --filter @nfsc/studio build`，应该成功。
- [ ] **Step 5（需要项目所有者操作）：** 请项目所有者把生产 dataset 复制一份作为演练用 dataset（`sanity dataset copy`），然后用 `sanity dev` 连上这个副本，依次检查：打开旧文章、新建文章、切换语言版本、编辑 Markdown 字段、slug 重复时会报错。如果有插件要求迁移数据，**停下来，先向项目所有者确认**。
- [ ] **Step 6：** 提交：`git commit -m "feat(studio): standalone Sanity 6 studio and typegen pipeline"`

### Task 4：web 基础：i18n、语言路由、站点 head、布局

**Files:**
- Create: `src/lib/locale.ts`、`src/lib/locale.test.ts`、`src/lib/seo.ts`、`src/lib/seo.test.ts`、`src/i18n/*`、`src/routes/$locale.tsx`、`src/styles.css`
- Modify: `src/routes/__root.tsx`、`src/routes/index.tsx`
- Move: `header`、`footer`、`layout`、`container`、`logo`、`button`、`ui/*`、`social-icons`、`gradient`、`plus-grid`，以及它们依赖的组件

**Interfaces:**
- Consumes：`LocaleEnum`、`isLocale`、`defaultLocale`
- Produces：
  - `pickLocale(acceptLanguage: string | null | undefined): LocaleEnum`
  - `siteHead(locale: LocaleEnum): { meta: MetaTag[] }`，内容（标题、描述、关键词、og/twitter 图片 `https://whoismilesguo.info/banner-{locale}.png`）原样照搬旧的 `[locale]/layout.tsx` 里的 `generateMetadata`
  - `<LocaleLink to=... params=...>`：自动补上当前的 `locale` 参数
  - `useLocale(): LocaleEnum`

- [ ] **Step 1：** 写测试 `pickLocale`：`'zh-CN,zh;q=0.9,en;q=0.8'` → zh；`'zh-TW'` → zh；`'en-US,en'` → en；`'en;q=0.5,zh;q=0.9'` → zh；`'fr-FR'` → en；`'*'` → en；`''` → en；`null` → en。
- [ ] **Step 2：** 写测试 `siteHead`：`siteHead(zh)` 包含 `{ title: '郭文贵 - 新中国联邦创始人, 共产党头号敌人 |  WiMG' }`、`og:image` 的值是 `https://whoismilesguo.info/banner-zh.png`、`twitter:card` 的值是 `summary_large_image`；`siteHead(en)` 的 `description` 是 `Click to know more about Miles Guo`。
- [ ] **Step 3：** 运行 `pnpm --filter @nfsc/web test`，应该失败。
- [ ] **Step 4：** 实现 `pickLocale`（按 q 值排序，取每一项的主语言子标签，返回第一个匹配到的；都不匹配就返回 `en`）和 `siteHead`。
- [ ] **Step 5：** 再跑一次测试，应该通过。
- [ ] **Step 6：** 接上路由：
  - `/`：在 server handler 或 `beforeLoad` 里读请求头，`redirect` 到 `/${pickLocale(...)}`。
  - `$locale.tsx`：`beforeLoad` 里如果 `!isLocale(params.locale)` 就 `throw redirect({ to: '/$locale', params: { locale: 'en' } })`；`head` 用 `siteHead`；组件用 `IntlProvider`（`use-intl`，消息文件按 locale 加载）包住 `Layout`。
  - `__root.tsx`：`<html lang>`、fontshare 的 `<link>`、`apple-mobile-web-app-title`、`@vercel/analytics/react` 和 `@vercel/speed-insights/react`。
  - 搬组件：`next/link` 换成 `LocaleLink`，`next/image` 换成 `<img>`，`next-intl` 的 hook 换成 `use-intl`，删掉 `'use client'`。header 里的主题切换和 `FeatureFlags.isDarkThemeEnabled` 都删掉；`FeatureFlags` 只留 `showUnfinishedUI`。
- [ ] **Step 7：** 运行 `pnpm --filter @nfsc/web dev` 检查：带 `Accept-Language: zh` 访问 `/` 会跳到 `/zh`；`/fr` 会跳到 `/en`；header 和 footer 的外观和旧站一致；语言切换会保留当前路径。
- [ ] **Step 8：** 提交：`git commit -m "feat(web): i18n, locale routing, site head and layout"`

### Task 5：数据层（server functions + 图片）

**Files:**
- Create: `src/lib/content.functions.ts`、`src/lib/image.ts`

**Interfaces:**
- Consumes：`sanityClient`、`@nfsc/content` 的查询和类型
- Produces（全部用 `createServerFn({ method: 'GET' })`，参数通过 `inputValidator` 用 zod 校验）：
  - `getTimelineData({ locale, category?: string }) → { posts, categories }`：有 `category` 时用 `CATEGORY_POST`，否则用 `ALL_POSTS_QUERY`（`quantity: 100`），和旧逻辑一致
  - `getPostPage({ locale, slug }) → { post: POST_QUERYResult, otherPosts } | null`：`otherPosts` 是 `GET_OTHERS_POSTS_QUERY` 取 3 篇
  - `getCategoryPage({ locale, slug }) → { category, posts, categories }`
  - `getAboutMilesData({ locale }) → …`：旧 `about-miles/page.tsx` 里所有查询的结果都放进来
  - `getFeedPosts({ locale }) → FEED_POSTS_QUERYResult`
  - `urlFor(source)`：`@sanity/image-url` 2，`projectId`、`dataset` 从 `VITE_SANITY_*` 读

- [ ] **Step 1：** 实现上面的接口。`sanity.server.ts` 只能被 server function 的 handler 引用，任何组件都不能 import 它。
- [ ] **Step 2：** 运行 `pnpm --filter @nfsc/web check-types`，应该通过。
- [ ] **Step 3：** 提交：`git commit -m "feat(web): server functions for Sanity content"`

### Task 6：首页时间线

**Files:**
- Create: `src/lib/home-search.ts`、`src/lib/home-search.test.ts`、`src/routes/$locale/index.tsx`
- Move: `post/components/timeline.tsx`、`post-list.component.tsx`、`category-navigation-menu.tsx` 及其依赖

**Interfaces:**
- Produces：`homeSearchSchema`（zod）：`{ category?: string; order: 'asc' | 'desc' }`

- [ ] **Step 1：** 写测试：`parse({})` → `{ order: 'asc' }`；`parse({ order: 'desc', category: 'x' })` 原样返回；`parse({ order: 'DESC' })` → `{ order: 'asc' }`；`parse({ order: '' })` → `{ order: 'asc' }`；`parse({ category: '' })` → `{ order: 'asc' }`，也就是空字符串的 `category` 视为没传。
- [ ] **Step 2：** 运行测试，应该失败。
- [ ] **Step 3：** 用 `.catch('asc')` 处理 `order`，再加一个预处理，把空的 `category` 转成 `undefined`。
- [ ] **Step 4：** 运行测试，应该通过。
- [ ] **Step 5：** 写路由：`validateSearch: homeSearchSchema`，`loaderDeps: ({ search }) => ({ category: search.category, order: search.order })`，loader 调 `getTimelineData`，`headers` 返回 `PAGE_CACHE_CONTROL`。时间线组件改用 `Route.useSearch()` 和 `<Link search>` 来切换筛选。
- [ ] **Step 6：** 在 dev 环境检查：`/en?category=<真实 slug>&order=desc` 和旧站显示的内容一致；`/en?category=nope` 显示空状态，不报错；切换筛选不会整页刷新。
- [ ] **Step 7：** 提交：`git commit -m "feat(web): timeline home with typed search params"`

### Task 7：文章页、分类页、about-miles

**Files:**
- Create: `src/routes/$locale/post.$slug.tsx`、`category.$slug.tsx`、`about-miles.tsx`，以及 `src/routes/$locale/post.$slug.test.ts`
- Modify: `src/lib/seo.ts`、`src/lib/seo.test.ts`
- Move: `ArticleLayout`、`markdown`、`otherPosts`、`featuredPosts`、`banner`、`FormattedDate`、`Prose`、`utils/dayjs.util.ts`、`lib/formatDate.ts`

**Interfaces:**
- Consumes：Task 5 的 server functions、`urlFor`、`siteHead`
- Produces：`postHead(post: NonNullable<POST_QUERYResult>, locale): { meta }`，逻辑与旧文章页的 `generateMetadata` 一致：`title` 取文章标题；`description` 优先用 `excerpt`，没有就用 i18n 的 `metadata.description`；`keywords` 是分类标题用 `', '` 连接；有 `mainImage` 时 og 和 twitter 的图片用 `urlFor(mainImage).url()`

- [ ] **Step 1：** 写测试 `postHead`：用一个带 `mainImage`、两个分类和 `excerpt` 的文章对象，断言 `title`、`description`、`keywords === 'A, B'`、`og:image` 都在结果里；另用一个没有 `excerpt` 的对象，断言 `description` 回落为 en 的 `metadata.description`。
- [ ] **Step 2：** 写测试，确认文章页 loader 在 `getPostPage` 返回 `null` 时抛出 `notFound()`（server function 用 mock 代替）。
- [ ] **Step 3：** 运行测试，应该失败。
- [ ] **Step 4：** 实现 `postHead` 和这三个路由：每个都设置 `headers: PAGE_CACHE_CONTROL`；`$locale.tsx` 加上 `notFoundComponent`，让 404 页面也带站点布局；文章页不渲染评论区。
- [ ] **Step 5：** 运行测试，应该通过。
- [ ] **Step 6：** 在 dev 环境逐个对比 3 篇文章、2 个分类和 about-miles 页面，外观要和旧站一致。另外检查 `/zh/post/<只有英文版的 slug>` 会显示带布局的 404。
- [ ] **Step 7：** 提交：`git commit -m "feat(web): post, category and about-miles pages"`

### Task 8：旧 URL 301、`/feed.xml`

**Files:**
- Create: `src/lib/redirects.ts`、`redirects.test.ts`、`src/lib/feed.ts`、`feed.test.ts`、`src/start.ts`、`src/routes/feed[.]xml.ts`

**Interfaces:**
- Produces：
  - `legacyRedirect(pathname: string, studioUrl: string): string | null`
  - `buildFeed(posts: FEED_POSTS_QUERYResult, opts: { siteUrl: string; locale: LocaleEnum }): string`，返回 RSS 2.0 字符串

- [ ] **Step 1：** 写测试 `legacyRedirect`：
  - `'/en/about-us'` → `'/en'`
  - `'/zh/uses/'` → `'/zh'`
  - `'/en/articles'`、`'/en/projects'`、`'/en/login'` 都 → `'/en'`
  - `'/studio'` → `studioUrl`
  - `'/studio/structure/post'` → `studioUrl`
  - `'/en/post/x'` → `null`
  - `'/fr/about-us'` → `null`
  - `'/en/about-miles'` → `null`
- [ ] **Step 2：** 写测试 `buildFeed`：传入两篇文章，输出里包含 `<link>https://whoismilesguo.info/en/post/<slug></link>`、两篇文章的标题、频道标题 `Who is Miles Guo? | WiMG`，并且不包含 `Spencer Sharp`。
- [ ] **Step 3：** 运行测试，应该失败。
- [ ] **Step 4：** 实现两个函数。在 `src/start.ts` 里注册 request middleware：`legacyRedirect` 有返回值时直接返回 `Response.redirect(target, 301)`。`feed[.]xml.ts` 的 server GET handler 调用 `getFeedPosts({ locale: 'en' })` 和 `buildFeed`，返回 `content-type: application/xml` 和 `PAGE_CACHE_CONTROL`。
- [ ] **Step 5：** 运行测试，应该通过。
- [ ] **Step 6：** 在 dev 环境验证：`curl -sI localhost:3000/en/uses` 返回 301，`location: /en`；`curl -s localhost:3000/feed.xml` 返回 200，内容是合法的 XML。
- [ ] **Step 7：** 提交：`git commit -m "feat(web): legacy redirects and RSS feed from Sanity"`

### Task 9：monorepo 接线、对比脚本、preview 验收

**Files:**
- Modify: `turbo.json`、`.github/workflows/ci.yml`（如果阶段 0 已合并就有这个文件）、根 `README.md`
- Create: `apps/web/scripts/compare-sites.ts`、`apps/web/scripts/compare-paths.txt`

**Interfaces:**
- Produces：`compare-sites.ts <oldBase> <newBase>`。对 `compare-paths.txt` 里的每个路径，比较两边的状态码、`<title>`、`meta[name=description]`、`og:title`、`og:description`、`og:image`、`twitter:card`；有意外差异就以退出码 1 结束。预期内的差异放在 `KNOWN_DIFFS` 里：`/`、`/feed.xml`、5 个模板页，以及首页不再补 `order`。

- [ ] **Step 1：** turbo 加上 `typegen`、`test`；web 和 studio 两个 Vercel 项目的 Ignored Build Step 都用 `npx turbo-ignore`；CI 跑 `check-types` 和 `test`。
- [ ] **Step 2：** 写对比脚本。`compare-paths.txt` 用真实的 slug 填：用 GROQ `*[_type=="post" && language==$l][0...3].slug.current` 和 `*[_type=="category"][0...2].slug.current` 分别查 en 和 zh，再加上首页、`?category=<slug>`、about-miles、一个不存在的文章。
- [ ] **Step 3：** 运行 `pnpm turbo build check-types test`，全部通过。
- [ ] **Step 4（需要项目所有者部署 preview）：** 运行 `tsx apps/web/scripts/compare-sites.ts https://whoismilesguo.info <preview>`，退出码应为 0。
- [ ] **Step 5：** 检查 token 没有泄露：`grep -r "$SANITY_API_TOKEN" apps/web/.output/public` 应该没有任何输出（构建产物目录以 Nitro 实际输出为准）。
- [ ] **Step 6：** 提交：`git commit -m "chore: wire web/studio/content into turbo, CI and compare script"`

### Task 10：切换上线（全部由项目所有者执行，实现者只准备清单）

- [ ] **Step 1：** 项目所有者执行 `sanity deploy`，选定 Studio 主机名，并把 `STUDIO_URL` 写进 web 的环境变量。
- [ ] **Step 2：** 在生产 dataset 上让编辑试用新 Studio。确认没问题后，在旧应用（基于已合并阶段 0 的 main，单独提一个 PR）里把 `/studio/*` 重定向到 `STUDIO_URL`。
- [ ] **Step 3：** 把 `whoismilesguo.info` 切到新的 Vercel 项目，再对生产域名跑一次 `compare-sites.ts`，旧站的 base 用旧项目的 vercel.app 地址。
- [ ] **Step 4：** 回滚方法：把域名切回旧项目。
- [ ] **Step 5（一周后，单独提 PR）：** 删除 `apps/who-is-miles-guo` 和旧的 Vercel 项目，并更新 README。
