# 分享预览 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal：** 让 `apps/web` 每个页面输出完整、正确的 og/twitter 分享标签，分享图为 1200×630 的 JPG。

**Architecture：** 标签全部由 `apps/web/src/lib/seo.ts` 生成。文章分享图通过 Sanity 图片 URL 参数裁剪、转码；站点级分享图是 `public/` 下的静态 JPG。绝对地址统一来自公开变量 `VITE_SITE_URL`。TanStack Router 的子路由 `head()` 会按 `name`/`property` 覆盖父路由的同名标签，所以子路由只需输出自己要覆盖的那部分。

**Tech Stack：** TanStack Start / Router 1.170、`@sanity/image-url` 2、Vitest 5、pnpm + turbo。

**Spec：** `docs/superpowers/specs/2026-12-04-share-previews-design.md`

**基线分支：** 在 chunk 3 分支 `claude/whoismilesguo-tanstack-migration-09d49e` 上新开一个 worktree 实施。先把本 spec 和本 plan 两个文档的 commit cherry-pick 过去，它们在分支 `claude/tanstack-deployment-architecture-7c8dac` 上。下文路径都相对于仓库根目录；命令在 `apps/web` 下运行，除非另有说明。

## Global Constraints

- 分享图规格：**1200×630**，`og:image:type=image/jpeg`。文章图 ≤300KB，站点图 ≤200KB。
- 文章分享图 URL 必须带 `w=1200`、`h=630`、`fit=crop`、`fm=jpg`、`q=80`，**不能带 `auto=format`**。
- 生产站点地址：`https://www.whoismilesguo.info`（不带结尾斜杠）。
- `og:site_name` = `WiMG`；`og:locale` 取值：en → `en_US`，zh → `zh_CN`；另一种语言输出为 `og:locale:alternate`。
- `og:url` 只包含路径，不含查询参数。
- 站点级分享图的 alt：en `Who is Miles Guo?`，zh `郭文贵是谁？`。
- 站点描述用 `messages[locale].metadata.description`。站点标题保持不变：
  - en：`Miles Guo - the founder of NFSC, also the No.1 enemy of CCP | WiMG`
  - zh：`郭文贵 - 新中国联邦创始人, 共产党头号敌人 |  WiMG`（`|` 后面原本就是两个空格，保留）
- `twitter:image`、`twitter:image:alt` 始终与 `og:image`、`og:image:alt` 的值相同；`twitter:card` = `summary_large_image`。
- 不修改页面正文、视觉和 URL；不修改 Sanity schema；`SANITY_API_TOKEN` 不能用 `VITE_` 前缀。

## Review Focus

1. 文章没有 `mainImage`：`postHead` 不输出任何图片标签，由父路由的站点图接上，不能输出空的 `og:image`。（Task 2 测试）
2. 文章有图但 `alt` 为空：alt 回退为文章标题。（Task 2 测试）
3. `VITE_SITE_URL` 带结尾斜杠：生成的地址不能出现 `//en`。（Task 1 测试）
4. locale 参数非法（如 `xx`）：路由的 `head()` 返回 `{}`，不抛错。（Task 3 测试）
5. 首页带 `?category=`：`og:url` 仍然是 `/{locale}`。首页不新增 `head()`，直接继承 `$locale.tsx` 的 `/{locale}`，所以只需测父路由传入的路径。（Task 3 测试）

---

### Task 1：站点地址与分享图 URL

**Files:**
- Create: `apps/web/src/lib/site.ts`
- Create: `apps/web/src/lib/site.test.ts`
- Create: `apps/web/src/lib/image.test.ts`
- Modify: `apps/web/src/lib/image.ts`
- Modify: `apps/web/vitest.config.ts`（`test.env` 增加 `VITE_SITE_URL: 'https://www.example.test'`）
- Modify: `apps/web/.env.example`：新增 `VITE_SITE_URL=https://www.whoismilesguo.info`，注释写明 “Public; used for og:url and share images”；`# SITE_URL=` 示例改成 www
- Modify: `apps/web/src/routes/feed[.]xml.ts`：`SITE_URL` 的默认值改成 `https://www.whoismilesguo.info`
- Modify: `docs/superpowers/runbooks/2026-12-04-chunk3-cutover.md` 第 1 节环境变量：`SITE_URL` 改成 www；新增一行 `VITE_SITE_URL`，Production 填 `https://www.whoismilesguo.info`，Preview 填该项目分支固定的 preview 域名（Vercel 每次部署的 URL 都不同，不要用那个）

**Interfaces:**
- Produces: `site.ts` 导出 `SITE_URL: string`（读 `import.meta.env.VITE_SITE_URL`，为空时用 `https://www.whoismilesguo.info`，去掉结尾的 `/`），以及 `absoluteUrl(path: string): string`（返回 `SITE_URL + path`，`path` 以 `/` 开头）。
- Produces: `image.ts` 导出 `shareImageUrl(source: SanityImageSource): string`。

- [ ] **Step 1：写失败的测试**

`site.test.ts`：
```ts
it('absoluteUrl joins SITE_URL and path', async () => {
  const { absoluteUrl } = await import('./site')
  expect(absoluteUrl('/en/about-miles')).toBe('https://www.example.test/en/about-miles')
})
it('strips trailing slash from VITE_SITE_URL', async () => {
  vi.resetModules()
  vi.stubEnv('VITE_SITE_URL', 'https://www.example.test/')
  const { absoluteUrl } = await import('./site')
  expect(absoluteUrl('/en')).toBe('https://www.example.test/en')
  vi.unstubAllEnvs()
})
```
`image.test.ts`（使用真实的 builder，测试环境的 project 来自 vitest env）：
```ts
it('shareImageUrl crops to 1200x630 jpg without auto=format', () => {
  const url = shareImageUrl({ asset: { _ref: 'image-abc123-1280x720-png' } })
  for (const p of ['w=1200', 'h=630', 'fit=crop', 'fm=jpg', 'q=80'])
    expect(url).toContain(p)
  expect(url).not.toContain('auto=format')
})
```

- [ ] **Step 2：运行测试，确认失败**

Run: `pnpm vitest run src/lib/site.test.ts src/lib/image.test.ts`
Expected: FAIL（模块或导出不存在）

- [ ] **Step 3：实现 `site.ts`，并在 `image.ts` 里新增 `shareImageUrl`**

`shareImageUrl` 的写法：`urlFor(source).width(1200).height(630).fit('crop').format('jpg').quality(80).url()`。不要改现有的 `imageUrl`，并把 `imageUrl` 上方提到 og:image 的注释改成指向 `shareImageUrl`。

- [ ] **Step 4：运行测试，确认通过**

Run: `pnpm vitest run src/lib/site.test.ts src/lib/image.test.ts`
Expected: PASS

- [ ] **Step 5：Commit**

```bash
git add apps/web/src/lib/site.ts apps/web/src/lib/site.test.ts apps/web/src/lib/image.ts apps/web/src/lib/image.test.ts apps/web/vitest.config.ts apps/web/.env.example "apps/web/src/routes/feed[.]xml.ts" docs/superpowers/runbooks/2026-12-04-chunk3-cutover.md
git commit -m "feat(web): site URL helper and 1200x630 share image URL"
```

---

### Task 2：`seo.ts` 输出完整分享标签

**Files:**
- Modify: `apps/web/src/lib/seo.ts`
- Modify: `apps/web/src/lib/seo.test.ts`

**Interfaces:**
- Consumes: `absoluteUrl`、`SITE_URL`（Task 1）；`shareImageUrl`（Task 1）
- Produces: `siteHead(locale: LocaleEnum, path: string): { meta: MetaTag[] }`；`postHead(post: NonNullable<POST_QUERYResult>, locale: LocaleEnum, path: string): { meta: MetaTag[] }`。`path` 是不含域名、不含查询参数的页面路径，比如 `/zh/post/foo`。

两个函数共用的标签（建议抽成文件内的私有 helper）：`og:url`（`absoluteUrl(path)`）、`og:site_name`、`og:locale`、`og:locale:alternate`、`og:type`、`twitter:card`。图片相关标签放在另一个 helper 里，接收 `(url, alt)`，输出 `og:image`、`og:image:width`、`og:image:height`、`og:image:type`、`og:image:alt`、`twitter:image`、`twitter:image:alt`。

- `siteHead`：`og:type=website`；图片为 `${SITE_URL}/og-${locale}.jpg`，配站点级 alt；描述用 `messages[locale].metadata.description`，同时输出到 `description`、`og:description`、`twitter:description`。`title`、`keywords`、`og:title`、`twitter:title` 保持现状。
- `postHead`：`og:type=article`；有 `publishedAt` 时输出 `article:published_time`（原值）；有 `mainImage` 时用 `shareImageUrl(post.mainImage)` 生成图片标签，alt 依次取 `post.mainImage.alt`、`post.title`；没有 `mainImage` 时不输出任何图片标签。其余现有标签（`title`、`description`、`keywords` 等）保持不变，去掉 `'Your alt text'`。

- [ ] **Step 1：改写测试**

`vi.mock('./image')` 改成同时提供 `shareImageUrl: () => 'https://cdn.example/share.jpg'`。删掉对 `banner-*.png` 和 “Click to know more” 的旧断言，换成下面这些（`find` helper 沿用现有的）：
```ts
// siteHead
const { meta } = siteHead(LocaleEnum.zh, '/zh/about-miles')
expect(find(meta,'property','og:url')).toMatchObject({ content: 'https://www.example.test/zh/about-miles' })
expect(find(meta,'property','og:image')).toMatchObject({ content: 'https://www.example.test/og-zh.jpg' })
expect(find(meta,'property','og:image:alt')).toMatchObject({ content: '郭文贵是谁？' })
expect(find(meta,'property','og:image:width')).toMatchObject({ content: '1200' })
expect(find(meta,'property','og:image:height')).toMatchObject({ content: '630' })
expect(find(meta,'property','og:image:type')).toMatchObject({ content: 'image/jpeg' })
expect(find(meta,'property','og:type')).toMatchObject({ content: 'website' })
expect(find(meta,'property','og:site_name')).toMatchObject({ content: 'WiMG' })
expect(find(meta,'property','og:locale')).toMatchObject({ content: 'zh_CN' })
expect(find(meta,'property','og:locale:alternate')).toMatchObject({ content: 'en_US' })
expect(find(meta,'name','twitter:image')).toMatchObject({ content: 'https://www.example.test/og-zh.jpg' })
expect(find(meta,'name','description')).toMatchObject({ content: expect.stringContaining('郭文贵是中国著名的商人') })
// en: og:description contains 'Miles Guo is a prominent'; og:image:alt === 'Who is Miles Guo?'; og:locale 'en_US'
// title 断言保留原来两条
```
```ts
// postHead
const { meta } = postHead(basePost, LocaleEnum.en, '/en/post/hello')
expect(find(meta,'property','og:type')).toMatchObject({ content: 'article' })
expect(find(meta,'property','og:url')).toMatchObject({ content: 'https://www.example.test/en/post/hello' })
expect(find(meta,'property','og:image')).toMatchObject({ content: 'https://cdn.example/share.jpg' })
expect(find(meta,'name','twitter:image')).toMatchObject({ content: 'https://cdn.example/share.jpg' })
expect(find(meta,'property','article:published_time')).toMatchObject({ content: '2024-03-01T00:00:00Z' })
expect(find(meta,'property','og:image:alt')).toMatchObject({ content: 'Hello' })          // Review Focus 2：无 alt -> 标题
// mainImage: { _type:'image', alt:'Cover' } -> og:image:alt 与 twitter:image:alt 都是 'Cover'
// Review Focus 1：mainImage: null -> og:image、og:image:width、twitter:image 都 toBeUndefined()
// 保留原有的 title / description / keywords / 回退 metadata.description 的断言
```

- [ ] **Step 2：运行测试，确认失败**

Run: `pnpm vitest run src/lib/seo.test.ts`
Expected: FAIL（参数数量不符，缺少新标签）

- [ ] **Step 3：按上面的 Interfaces 改写 `seo.ts`**

- [ ] **Step 4：运行测试，确认通过**

Run: `pnpm vitest run src/lib/seo.test.ts`
Expected: PASS。此时 `pnpm check-types` 会因为路由调用的签名还没改而报错，属于预期，Task 3 会修好。

- [ ] **Step 5：Commit**

```bash
git add apps/web/src/lib/seo.ts apps/web/src/lib/seo.test.ts
git commit -m "feat(web): full og/twitter share tags in seo helpers"
```

---

### Task 3：路由传入页面路径

**Files:**
- Modify: `apps/web/src/routes/$locale.tsx`：`head` 改为 `siteHead(params.locale, \`/${params.locale}\`)`
- Modify: `apps/web/src/routes/$locale/about-miles.tsx`：新增 `head`，locale 合法时返回 `siteHead(locale, \`/${locale}/about-miles\`)`，否则返回 `{}`
- Modify: `apps/web/src/routes/$locale/category.$slug.tsx`：新增 `head`，路径为 `` `/${locale}/category/${slug}` ``，locale 非法时返回 `{}`
- Modify: `apps/web/src/routes/$locale/post.$slug.tsx`：`postHead(loaderData.post, locale, \`/${locale}/post/${params.slug}\`)`；“Post not found” 分支不变
- 不改：`apps/web/src/routes/$locale/index.tsx`。首页的 `og:url` 应该是 `/{locale}`，与父路由一致，直接继承即可。这与 spec “三个路由各自新增 `head()`”的结果相同，只是首页不需要新增。（plan 的决定）
- Create: `apps/web/src/routes/$locale/about-miles.test.ts`
- Create: `apps/web/src/routes/$locale.test.ts`
- Modify: `apps/web/src/routes/$locale/category.$slug.test.ts`、`apps/web/src/routes/$locale/post.$slug.test.ts`

**Interfaces:**
- Consumes: `siteHead(locale, path)`、`postHead(post, locale, path)`（Task 2）

`$locale.test.ts` 和 `about-miles.test.ts` 的 mock 写法参照 `category.$slug.test.ts`：mock 掉 `@/lib/content.functions` 和 `@/lib/image`，并在 image mock 里加上 `shareImageUrl`。调用方式是 `(Route.options.head as (ctx: unknown) => { meta?: MetaTag[] })({ params, loaderData })`。

- [ ] **Step 1：写失败的测试**

```ts
// about-miles.test.ts
expect(ogUrl(head({ params: { locale: 'zh' } }))).toBe('https://www.example.test/zh/about-miles')
expect(head({ params: { locale: 'xx' } })).toEqual({})                    // Review Focus 4
// category.$slug.test.ts（新增一条）
expect(ogUrl(head({ params: { locale: 'en', slug: 'himalaya-exchange-coin' } })))
  .toBe('https://www.example.test/en/category/himalaya-exchange-coin')
// post.$slug.test.ts（新增一条，loaderData 用一个最小 post，含 title、publishedAt、mainImage: null）
expect(ogUrl(head({ params: { locale: 'zh', slug: 'foo' }, loaderData: { post, otherPosts: [] } })))
  .toBe('https://www.example.test/zh/post/foo')
// $locale.test.ts                                                          // Review Focus 5
expect(ogUrl(head({ params: { locale: 'en' } }))).toBe('https://www.example.test/en')
```
`ogUrl` 是测试文件里的小 helper：取 `meta` 中 `property === 'og:url'` 那一项的 `content`。

- [ ] **Step 2：运行测试，确认失败**

Run: `pnpm vitest run src/routes`
Expected: FAIL（`head` 不存在，或 `og:url` 不对）

- [ ] **Step 3：按上面的 Files 修改四个路由**

- [ ] **Step 4：运行全部测试和类型检查**

Run: `pnpm test && pnpm check-types`
Expected: 全部 PASS，类型检查 0 error

- [ ] **Step 5：Commit**

```bash
git add apps/web/src/routes
git commit -m "feat(web): per-route og:url for about, category and post pages"
```

---

### Task 4：站点分享图、对比脚本与切换手册

**Files:**
- Create: `apps/web/public/og-en.jpg`、`apps/web/public/og-zh.jpg`
- Modify: `apps/web/scripts/compare-sites.ts`（`KNOWN_DIFFS`）
- Modify: `docs/superpowers/runbooks/2026-12-04-chunk3-cutover.md`

- [ ] **Step 1：从 `apps/web/public/banner-{en,zh}.png` 导出两张 JPG**

先等比缩放到高 630，再居中裁成 1200 宽。工具不限（比如 macOS 自带的 `sips`，或 ImageMagick）。导出后打开图片目视检查：人像和主要文字要落在中间约 630×630 的区域内。如果不在，在裁剪时调整水平偏移，并在 commit message 里写明。不删除原来的 `banner-*.png`。

- [ ] **Step 2：检查规格**

Run（仓库根目录，macOS）：`for f in apps/web/public/og-*.jpg; do sips -g pixelWidth -g pixelHeight "$f"; stat -f '%z bytes' "$f"; done`
Expected: 每张都是 `pixelWidth: 1200`、`pixelHeight: 630`，大小 ≤ 204800 bytes

- [ ] **Step 3：登记 `KNOWN_DIFFS`**

在现有条目之后加上：
- 站点级路径 `['description', 'og:description', 'og:image']`：`/en`、`/zh`、`/en?category=himalaya-exchange-coin`、`/zh?category=new-federal-state-of-china`、`/en/about-miles`、`/zh/about-miles`、`/en/category/himalaya-exchange-coin`、`/en/category/new-federal-state-of-china`、`/zh/category/himalaya-exchange-coin`、`/zh/category/new-federal-state-of-china`
- `compare-paths.txt` 里的 6 篇文章路径：`['og:image']`
- `/en/post/this-post-does-not-exist` 也按站点级路径登记：真正的 404 在两边都只渲染 `$locale` 布局的标签，所以描述和分享图同样会变（执行时 review 发现的修正）

上面加一行注释：`// Share-preview spec (2026-12-04): new share image + site description`。

- [ ] **Step 4：在切换手册里加抓取器备注**

在第 1 节末尾加一段：如果以后开启 Vercel Firewall、Bot Protection 或 Attack Challenge Mode，要放行以下分享抓取器的 UA：`facebookexternalhit`（Threads、Facebook）、`Twitterbot`、`TelegramBot`、`WhatsApp`，以及微信的抓取 UA。另外，preview 如果开着 Deployment Protection，外部抓取器访问不到，平台预览检查要放到切换之后做。

- [ ] **Step 5：Commit**

```bash
git add apps/web/public/og-en.jpg apps/web/public/og-zh.jpg apps/web/scripts/compare-sites.ts docs/superpowers/runbooks/2026-12-04-chunk3-cutover.md
git commit -m "feat(web): 1200x630 site share images; register intended compare diffs"
```

---

### Task 5：整体验证（本地）

不需要 Vercel 凭证。preview 和各平台的检查由项目所有者按 spec “验证”一节去做，不在本 plan 内。

- [ ] **Step 1：构建并启动**

Run（`apps/web`）：`VITE_SITE_URL=https://www.whoismilesguo.info pnpm build && pnpm start`（`pnpm start` 放后台运行）。`VITE_` 变量在构建时写进产物，所以必须在 build 之前设置。如果构建需要 `.env`，从 `.env.example` 复制一份，用完删除。
Expected: 构建成功，服务监听本地端口（默认 3000）

- [ ] **Step 2：检查各页面的标签**

Run：`for p in /en "/en?category=himalaya-exchange-coin" /zh/about-miles /en/category/himalaya-exchange-coin /zh/post/miles-guo-was-arrested-by-the-ccp-for-supporting-the-1989-64-student-movement; do echo "== $p"; curl -s "http://localhost:3000$p" | grep -oE '<meta (property|name)="(og|twitter|article):[^"]*" content="[^"]*"' ; done`
Expected：
- 每个页面都只有一个 `og:url`、一个 `og:image`。
- `og:url` 分别是 `https://www.whoismilesguo.info` 加上 `/en`、`/en`（不带查询参数）、`/zh/about-miles`、`/en/category/himalaya-exchange-coin`、`/zh/post/...`。
- 站点级页面的 `og:image` 是 `https://www.whoismilesguo.info/og-{locale}.jpg`；文章页的是 `cdn.sanity.io` 上带 `w=1200&h=630&fit=crop&fm=jpg&q=80` 的地址。
- 文章页的 `og:type` 是 `article`，其余页面是 `website`。
- 页面里不出现 `Your alt text`。

- [ ] **Step 3：检查文章分享图的实际大小**

Run：把 Step 2 里文章页的 `og:image` 地址（`&amp;` 还原成 `&`）用 `curl -s "<url>" | wc -c` 下载，并用 `curl -sI` 查看 `content-type`。
Expected：≤ 307200 bytes，`content-type: image/jpeg`

- [ ] **Step 4：停止服务，清理临时的 `.env`，确认工作区干净**

Run：`git status`
Expected：没有未提交的改动
