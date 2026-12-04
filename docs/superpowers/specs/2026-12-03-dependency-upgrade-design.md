# Chunk 2: 依赖升级方案

**Date:** 2026-12-03
**Status:** Draft

## 现状

- 唯一 app `apps/who-is-miles-guo`：Next.js 15.2.3 · React 19.1.0 · Sanity 3.91 · next-sanity 9 · next-auth 5.0.0-beta.25 · next-intl 4.1 · Tailwind 4.1
- `pnpm audit --prod`：**270 个漏洞（12 critical / 118 high）**，其中直接命中本站的：
  - `next` <15.5.24：多条**未认证远程代码执行（RCE）**，含 React flight 协议 RCE（React2Shell）
  - `next-auth` ≤5.0.0-beta.31 / `@auth/core` <0.41.3：配置错误泄露、邮箱规范化绕过
  - 其余大多是 Sanity v3 工具链里的传递依赖（decompress、tar、form-data…）
- 落后的大版本：next 15→16、sanity 3→6、next-sanity 9→13、eslint 9→10、TypeScript 5→7、motion 11→14、feed 4→6、@vercel/* 1→2，以及几个 Sanity 插件
- 已经适配好的：所有页面的 `params` 都已是 `Promise` 并 `await`，Next 15/16 的异步 params 改造不用再做

## 升级前发现的问题（顺带修）

| 问题 | 位置 | 影响 |
|---|---|---|
| `middleware.ts` 同时导出 `middleware`（auth）和 `default`（next-intl） | `middleware.ts` | Next 只会运行其中一个，**next-intl 的语言重定向可能根本没生效**，需实测确认 |
| CI 用 pnpm 8，仓库声明 pnpm 10 | `.github/workflows/ci.yml` | 版本不一致，lockfile 可能装不对 |
| app 没有 `check-types` 脚本 | `apps/who-is-miles-guo/package.json` | `turbo check-types` 实际什么都不跑 |
| Sentry 残留：`api/sentry-example-api`、`.env.sentry-build-plugin`，但依赖里没有 Sentry | app 根目录 | 死代码 |
| `defineLive`/`SanityLive` 定义了但没人用 | `src/sanity/lib/live.ts` | 死代码，或者是没接完的功能 |
| `/feed.xml` 恒 500：仍是模板代码（作者 Spencer Sharp、抓 `/articles/` 里的 `<article><time>`，页面里根本没有） | `src/app/feed.xml/route.ts` | RSS 一直不可用，升级前就坏了，与阶段 0 无关 |

## 分阶段方案

每个阶段单独开分支、单独 PR，跑通验收清单再合并。阶段 0 最紧急，可以马上做；阶段 2、3 互不依赖，但建议一个一个来，出问题时容易定位。

### 阶段 0：安全补丁（不跨大版本，风险低，最紧急）

- `next` 15.2.3 → 最新 15.5.x（≥15.5.24），`eslint-config-next` 跟到 15.5.x
- `react` / `react-dom` → 最新 19.x
- `next-auth` → `5.0.0-beta.32`（beta 版写死精确版本，不用 `^`）
- 对其余依赖跑 `pnpm update`（只在当前 semver 范围内升）
- 修 CI：`pnpm/action-setup` 去掉 `version: 8`，改读 `packageManager`；Node 改 22；加 `check-types` 步骤
- 给 app 加 `"check-types": "tsc --noEmit"`
- 验收：`pnpm audit --prod` 里不再有 next / next-auth / react 的 critical，再过一遍下面的验收清单

### 阶段 1：清理与修 bug

- 合并 middleware：在 next-intl 的 middleware 里套 `auth`，只保留一个导出，并实测语言前缀重定向
- 删除 Sentry 残留；`live.ts` 跟你确认后再决定删掉还是接上
- 删除模板示例图片（`src/images/logos/*`、`photos/*`），先确认没有被引用
- 重写 `/feed.xml`：直接用 Sanity 查询生成 RSS，不再抓取 HTML 页面

### 阶段 2：Sanity 3 → 6（风险最高）

- 一起升：`sanity`、`@sanity/vision`、`@sanity/icons`、`@sanity/image-url` 1→2、`next-sanity` 9→13、`@sanity/document-internationalization` 3→7、`sanity-plugin-internationalized-array` 3→6、`sanity-plugin-markdown` 5→10，以及 `styled-components`（Sanity 的 peer 依赖）
- 按顺序读 v4、v5、v6 每一版的迁移说明（**还没核实具体破坏性变更**，执行前先读）
- 已知要改：`image.ts` 里的 `@sanity/image-url/lib/types/types` 深路径导入在 v2 可能已经失效
- 在非生产 dataset 上测 Studio：新建/编辑文章、切换语言版本、Markdown 字段、评论
- 重新跑 `pnpm typegen`，检查 `src/sanity/types.ts` 的差异
- 这一阶段应该能清掉大部分传递依赖漏洞

### 阶段 3：Next 15 → 16

- `middleware.ts` 按 Next 16 约定改名为 `proxy.ts`（用官方 codemod）
- `next lint` 已被移除：`lint` 脚本改成直接跑 `eslint .`；`eslint.config.mjs` 去掉 `FlatCompat`，改用 `eslint-config-next` 16 自带的 flat config
- `next-intl` 升到最新 4.x，确认支持 Next 16
- 先运行 `npx @next/codemod@latest upgrade`，再人工过一遍 diff

### 阶段 4：其余大版本

| 包 | 版本 | 注意 |
|---|---|---|
| `motion` | 11 → 14 | 只有 `navbar.tsx` 在用 |
| `feed` | 4 → 6 | 只有 `feed.xml/route.ts` 在用，升完对比输出的 XML |
| `@vercel/analytics`、`@vercel/speed-insights` | 1 → 2 | 改动应该不大 |
| `lucide-react` | 0.471 → 1.x | 可能有图标改名 |
| `next-themes` | 0.2 → 0.4 | 检查 `header.tsx`、`locale-toggle` |
| `eslint` | 9 → 10 | 放在阶段 3 之后 |
| `@types/node` | 20 → 22 | 跟运行时 Node 版本对齐，不追 latest |
| `typescript` | 5 → 7 | **建议暂缓**：TS 7 是原生重写版，Next 和 ESLint 工具链兼容性风险较高；先升到 5.x 最新 |
| 根目录 `turbo` | 2.5 → 2.11 | 低风险 |

## 每个阶段的验收清单

1. `pnpm build && pnpm lint && pnpm check-types` 全部通过
2. `pnpm dev` 手动冒烟：
   - 首页 `/en`、`/zh`
   - 文章列表、文章详情、分类页
   - 语言切换、明暗主题
   - Google 登录 → 发表评论
   - `/studio` 能打开并能编辑
   - `/feed.xml` 能正常输出
3. Vercel Preview 部署再过一遍第 2 步，然后合并

## 暂不做

- next-auth 换成正式版或其他方案（v5 仍然只有 beta）
- 内部组件重构、设计系统、测试框架
