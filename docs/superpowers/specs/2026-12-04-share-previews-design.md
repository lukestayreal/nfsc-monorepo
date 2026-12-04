# 分享预览（Threads、微信优先）

**日期：** 2026-12-04
**状态：** 待项目所有者审阅
**规模：** 小改动（短 spec）

## 意图

最近 31 天 Vercel Analytics 一共 7 个访客、17 次浏览，来源里没有任何搜索引擎或社交平台。项目所有者计划**主要靠社交平台传播**，目标平台是 **Threads** 和 **微信**。所以这一步先把“文章链接贴出去之后的预览卡片”做好：图能显示、尺寸对、标题和摘要是对应语言的。技术 SEO（sitemap、hreflang、JSON-LD）和其他性能项留到后面。

## 现状（chunk 3 分支 `apps/web`，`src/lib/seo.ts`）

- 42 篇文章（中英文各 21 篇）**都有配图和摘要**，内容层面没缺东西。
- 文章页 `og:image` 用的是 `urlFor(mainImage).url()`，也就是没处理过的原图：大多是 1280×720 的 PNG，**500KB–1.15MB**；有 3 张不是横图（616×626、902×1024、2560×1707）。
- 文章页的 `og:image:alt` 和 `twitter:image:alt` 写死成 `"Your alt text"`。Sanity schema 里 `mainImage.alt` 字段是有的，但 42 张图都没填。
- 首页、关于页、分类页用 `public/banner-{en,zh}.png`（1.07MB / 1.33MB），地址写死成 `https://whoismilesguo.info/...`，这个域名会先跳转到 www 才能取到图。
- 站点描述是 “Click to know more about Miles Guo” 和 “点击了解更多”。`messages/*.json` 里其实已经有更完整的 `metadata.description`。
- 缺少 `og:url`、`og:type`、`og:site_name`、`og:locale`、`og:image:width/height/type`、`article:published_time`。

## 目标

1. 文章链接在 Threads（以及同样读 og 标签的 Facebook、Telegram、X、WhatsApp、LINE、Discord）上稳定显示大图卡片，图片大小 ≤300KB。
2. 中文文章出中文卡片，英文文章出英文卡片。
3. 首页、关于页、分类页也有像样的卡片。
4. 微信：在不接公众号的前提下尽力而为，并通过真机测试确认实际效果（见下文“微信”）。

## 非目标

- sitemap、robots、hreflang、canonical `<link>`、JSON-LD、Search Console：下一步再做。
- 动态生成分享卡片（服务端渲染标题图）。
- 修改 Sanity schema、增加“分享专用标题/图片”字段。
- 微信 JS-SDK、公众号。

## 反目标

- 预览图在任何目标平台上变成空白或被裁坏，比现在还差。
- 改动影响页面的 URL、正文或视觉。
- 分享卡片的语言和页面语言对不上。

## 方案

| 方案 | 取舍 |
|---|---|
| **A. 补齐标签，分享图交给 Sanity 按规格出图（已选）** | 不改数据，也不需要新的服务端逻辑；图片由 Sanity 图片 CDN 按 URL 参数裁剪和转码。所有文章都有配图，所以覆盖全部页面。 |
| B. 动态生成分享卡片 | 只有很多文章没配图时才有意义；渲染中文要把几 MB 的中文字体打进函数。现在不划算。 |
| C. Sanity 增加分享专用字段 | 要改 schema，编辑也要多填东西。现在摘要和配图已经够用。 |

项目所有者在对话里选了 A，目标平台定为 Threads + 微信。

## 设计

### 分享图

- **文章页：** `og:image` 改用 Sanity 图片 URL，按 **1200×630、`fit=crop`、JPG、quality≈80** 输出。schema 已开启 `hotspot`，所以按编辑设的焦点裁剪。这样也能处理那 3 张非横图。同时输出 `og:image:width=1200`、`og:image:height=630`、`og:image:type=image/jpeg`。
- **首页、关于页、分类页：** 由现有 banner 导出两张 1200×630 的 JPG（`og-en.jpg`、`og-zh.jpg`），每张 ≤200KB，放在 `public/`。旧的 PNG 不再作为分享图使用。
- **alt 文字：** 优先用 `mainImage.alt`，没填就用文章标题。站点级的分享图用 “Who is Miles Guo?” 和 “郭文贵是谁？”。（我的决定）
- **微信的方形缩略图：** 微信卡片显示的是方形小图，会从中间裁。导出 banner 时要把主体（人像和文字）放在中间约 630×630 的区域里。文章配图靠 hotspot 和编辑自己把握。（我的决定）

### 标签（`seo.ts` 的 `siteHead` / `postHead`）

所有页面都输出：
- `og:url`：当前页面的绝对地址，域名统一用 `SITE_URL`（生产环境是 `https://www.whoismilesguo.info`，也就是跳转后的最终地址，所有图片和 `og:url` 都不再经过跳转）。
- `og:site_name`：`WiMG`
- `og:locale`：`en_US` 或 `zh_CN`；另一种语言用 `og:locale:alternate` 输出。
- `og:type`：文章页为 `article`，其余为 `website`。
- `twitter:card=summary_large_image`（保留）。

文章页额外输出 `article:published_time`（`publishedAt`，ISO 格式）。

站点描述改用 `messages/{en,zh}.json` 的 `metadata.description`，替换掉 “Click to know more” 和 “点击了解更多”。站点标题保持现在的写法。

### 爬虫访问

Threads 和 Facebook 用 `facebookexternalhit` 抓取页面，微信、Telegram、X 也各有自己的抓取 UA。现在没有任何拦截，**以后如果开 Vercel Firewall 或 Bot 防护，要把这些抓取 UA 加进白名单**。这条写进 cutover runbook 的备注，本次不改配置。

### 微信

- 能做的：上面这套 og 标签和方形构图。网上资料对“不接公众号的网页在微信里会不会读 og 标签”说法不一致，必须真机验证。
- 做不到的：可靠的自定义卡片要接微信 JS-SDK，前提是网站域名登记为一个**已认证公众号**的 JS 安全域名。以本站的内容，注册和认证公众号都不现实，所以不做。
- **风险：** 本站内容涉及郭文贵和新中国联邦，微信很可能直接拦截这个域名（卡片无法生成，或者打开时提示“已停止访问该网页”）。这不是技术问题，本 spec 解决不了。
- **验证（项目所有者做）：** 在真机微信里给自己（文件传输助手）发一篇中文文章链接和首页链接，截图记录：有没有卡片、标题和图片对不对、能不能打开。如果被拦截，微信这一项在本 spec 里关闭，后续传播策略另外讨论（例如分享截图加短链接、二维码海报）。

## 改动范围

- `apps/web/src/lib/seo.ts`（及其测试）：标签生成。
- `apps/web/src/lib/image.ts`：增加一个生成分享图 URL 的函数。
- `apps/web/src/routes/`：各路由的 `head()` 传入当前路径，用来生成 `og:url`；分类页和关于页如果目前只继承站点级标签，保持不变即可。
- `apps/web/public/`：新增 `og-en.jpg`、`og-zh.jpg`。
- `POST_QUERY`：确认返回 `mainImage` 的 `hotspot`、`crop`、`alt`（目前取的是整个对象，应该已经包含）。

## 时间安排（我的决定）

在 chunk 3 分支上、**域名切换之前**完成。理由是：各平台会缓存链接预览，切换后第一批被分享出去的链接就应该是正确的卡片，否则还得逐个刷新缓存。这会让 chunk 3 的新旧站对比脚本在 `og:*` 上出现有意的差异，需要把这些字段加进对比脚本的“有意改动”清单。

## 验证

- 单元测试：`siteHead` 和 `postHead` 在两种语言下输出上面列出的全部标签；图片 URL 带 1200×630、crop、jpg 参数；alt 的回退逻辑正确。
- preview 部署上对几个页面 `curl` 取 HTML，检查标签和绝对地址。分享图实际下载后检查大小 ≤300KB、尺寸为 1200×630。
- 平台检查：
  - Meta Sharing Debugger 抓一次文章页和首页（Threads 和 Facebook 用同一个抓取器）；
  - 在 Threads 发帖草稿里粘贴链接看预览；
  - Telegram 发给自己看预览；
  - 微信真机测试（见上文）。
- 已知问题：Threads 和 Facebook 会缓存预览。上线后发现旧卡片，用 Sharing Debugger 的 “Scrape Again” 刷新。

## 留给实现者

- banner 导出成 JPG 的具体裁剪方式（只要满足 1200×630、≤200KB、主体在中间方形区域内）。
- `og:url` 的路径从 router 的哪里取。
- 测试的具体写法。

## 编辑侧（可选，不阻塞）

在 Studio 里给 42 张配图补上 alt 文字。补了以后分享卡片和可访问性都会更好，但代码不依赖它。
