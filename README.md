# 唐宋元 · 开发者个人网站

一个以极简工程编辑风呈现的个人网站：首屏为 100svh 海报构图，包含暖灰背景、居中透明人像、超大 `TANG SONG YUAN` 背景字与底部细线。全站包含首页、关于、项目、笔记、随笔五个板块。

全站界面为简体中文；代码、技术栈名与平台品牌名保留英文。项目基于 Vite + React + TypeScript + Tailwind CSS；笔记和随笔是带 frontmatter 的本地 Markdown 文件，站主可通过站内写作台提交新文章。

- 开发地址：<http://127.0.0.1:5173/>
- 线上地址（Cloudflare Pages，已部署）：<https://tangsongyuan-portfolio.pages.dev/>
- 技术栈：Vite 8、React 19、TypeScript 5.9、React Router 7、Tailwind CSS 3
- Markdown：react-markdown、remark-gfm、rehype-highlight、highlight.js；frontmatter 使用 `yaml`
- 字体：Fontsource 本地字体；Noto Sans SC（中文正文）、Instrument Sans（拉丁展示字）、JetBrains Mono（等宽元信息与代码）
- 测试：Playwright、`@axe-core/playwright`、Vitest、`pngjs`；Cloudflare Pages Functions 本地调试使用 Wrangler

## 快速开始

环境要求：Node.js 20.19+、npm；浏览器测试还需要本机 Google Chrome。

```bash
npm install
npm run dev
```

```bash
npm run typecheck   # TypeScript 检查
npm run build       # 类型检查、生成 dist/ 与 sitemap
npm run preview     # 预览 dist，默认 http://127.0.0.1:4173/
npm run test:unit   # 内容模型、校验、会话与新增文章接口单测
npm run test:e2e    # 构建 + 全部 Playwright / Axe 测试
npm test            # 单测 + 端到端测试
npm run dev:studio  # 构建后本地运行带 Pages Functions 的写作台（需 .dev.vars）
npm run artwork     # 可选：重新生成示例项目封面、图版与笔记示意图
```

## 路由

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 首页 | 100svh 首屏；精选项目、技术栈、最新笔记、最新随笔、关于入口 |
| `/about` | 关于 | 自述、教育背景、六组技能、7 条时间线、5 条奖项与荣誉、简历、社交链接 |
| `/projects` | 项目 | 8 个项目（6 个示例 + 2 个真实项目）、标签筛选、状态与加载 / 空 / 错误 |
| `/projects/:slug` | 项目详情 | 背景、技术选型、难点、方案、复盘、代码片段、图版、外链、上下篇 |
| `/notes` | 笔记 | 4 篇技术笔记、加载 / 空 / 错误状态、标签筛选 |
| `/notes/:slug` | 笔记详情 | Markdown、代码高亮、行内代码、图片、GFM 表格、上下篇 |
| `/essays` | 随笔 | 3 篇示例随笔、日期倒序、加载 / 空 / 错误状态 |
| `/essays/:slug` | 随笔详情 | Markdown 正文、上一篇 / 下一篇 |
| `/studio` | 写作台 | 仅站主的 GitHub 账号可登录；可新增笔记或随笔并提交到 GitHub，`noindex`，不出现在主导航或 sitemap；页脚底部有低调的「写作台」入口 |
| `/404` 与未知路径 | 404 | `404 · 页面未找到`；未知的项目 / 笔记 / 随笔 slug 使用对应类型的 404，`noindex` |

所有路径都支持直接刷新（SPA fallback 由部署环境提供；Vite dev / preview 已内置）。

## 内容维护

### 个人信息：`src/content/site.ts`

- 姓名、学校、专业、学历、2027 届、方向、所在地、邮箱、GitHub、LeetCode。
- 当前方向为「全栈开发 / 算法与系统」。若调整 `direction`，首屏文案、SEO 描述、页脚简介与关于页会同步变化。
- 导航为关于 / 项目 / 笔记 / 随笔四项。
- GitHub 指向 `https://github.com/Tribull-Lee?tab=repositories`，LeetCode 指向 `https://leetcode.cn/u/tribulllee/`，邮箱为 `3011261464@qq.com`。

### 关于页：`src/content/profile.ts`

- `headline` / `bio`：标题、导语与段落。
- `education`：1 条在读教育经历，含录取年份 / 预计毕业时间、学校、专业、学历、所在地、核心课程与说明。
- `skills`：语言、前端、后端、数据库、工具、CS 基础六组；与首页共用。
- `timeline`：7 条，包括 5 条课程 / 自主项目示例、已按用户提供信息补充的「贵州德江暑期支教」和教育经历。
- `awards`：已按用户提供的信息补齐为 5 条——蓝桥杯 Python 程序设计全国三等奖、优秀学生干部（连续四年）、优秀班级、优秀寝室（连续多年）、校级优秀实践队员（含团队省级表彰）。没有提供奖学金，因此未写奖学金。旧占位奖项已移除。

### 项目：`src/content/projects/`

- 当前共 8 个项目，按 `order` 排序：
  - `ncu-libseat.ts`：**真实项目「南昌大学图书馆抢座系统」（NCU LibSeat）**，排在项目列表第一位，同时在首页作为精选项目出现。内容依据公开仓库 [Tribull-Lee/ncu-libseat](https://github.com/Tribull-Lee/ncu-libseat) 的 README、源码与 `v1.0.0` 发行版；封面 `public/images/projects/ncu-libseat.png` 由排版与仓库里的真实主界面截图合成，图版 `public/images/projects/ncu-libseat-live.png` 是该截图（账号姓名、学号与日志身份信息已由仓库作者打码）。
  - `online-address-book.ts`：**真实项目「网上通讯录管理系统」**，同时在首页作为精选项目出现。内容依据公开仓库 [tigerordragon/WangShangTongXunLu](https://github.com/tigerordragon/WangShangTongXunLu) 与本人 PR [#10](https://github.com/tigerordragon/WangShangTongXunLu/pull/10)，只写入能核实的「学生本人资料模块」职责、代码、仓库与 PR 链接；封面 `public/images/projects/online-address-book.svg` 是依据实际 JSP 字段与接口绘制的示意图。
  - 其余 6 个仍为课程 / 自主示例项目：校园二手交易平台、课程知识图谱、轻量博客系统、算法可视化实验室、迷你 HTTP 服务器、课程资料问答助手。示例项目的代码、数据和 `example.com` 外链不是真实成果，发布前需替换或删除。
- 每个项目一个 `*.ts` 文件；新增后需在 `index.ts` 引入并加入数组，再用 `order`、`featured` 控制顺序和首页展示。
- 当前 `projectTags` 由 8 个项目自动汇总；`ProjectsPage` 有「全部」「桌面工具」「自动化」「Java Web」「团队项目」等筛选项。
- 封面与图版位于 `public/images/projects/`；6 个示例项目的封面 / 图版由 `scripts/generate-artwork.py` 生成，是界面示意图而不是真实截图。

### 技术笔记：`src/content/notes/`

- 4 篇示例笔记：React 性能、Git 工作流、HTTP 缓存、数据结构。每篇文件的名称就是 slug，元信息在 Markdown 顶部的 YAML frontmatter 中（`title`、`date`、`excerpt`、`tags`、`readingMinutes`、可选 `image` / `imageAlt`），正文位于 frontmatter 后。`index.ts` 用 `import.meta.glob` 自动读取并排序，不再需要手工维护数组。
- 支持 Markdown 标题、引用、行内代码、带语言名的 fenced code block（highlight.js 高亮）、GFM 表格、图片与链接；原始 HTML 不解析。
- 宽表格、代码块和图片在窄屏中自身滚动，不撑开页面。图片在 `public/images/notes/`。
- 站主可以登录 `/studio` 新增笔记；也可手工新建 `src/content/notes/<slug>.md`。保存后 Cloudflare Pages 自动构建，`scripts/generate-sitemap.mjs` 会从内容生成 `dist/sitemap.xml`。

### 随笔：`src/content/essays/`

- 3 篇示例随笔（在图书馆靠窗的位置 / 把问题写下来之后 / 散步时想到的事），是演示文稿，不代表本人真实经历；发布前请替换或删除。
- 正文为 Markdown，元信息在 frontmatter 中（`title`、`date`、`excerpt`、`readingMinutes`）。新增方式与笔记相同。

### 写作台：`/studio`

- 只允许 GitHub 账号 `Tribull-Lee` 登录；未登录用户只能看到登录入口，不能读取或调用写入接口。页面不加入主导航与 sitemap，并设为 `noindex`；页脚底部保留一个低调的「写作台」入口。
- 登录后可选择新增笔记或随笔，填写标题、日期、slug、摘要和正文（笔记另有标签）。摘要留空时自动取正文开头；阅读时间自动估算；slug 默认随机建议，可手动修改。
- 提交后通过 GitHub Contents API 在 `main` 创建 `src/content/{notes|essays}/<slug>.md`。一次提交只创建一篇；已有 slug 不会被覆盖。Cloudflare Pages 随后自动构建。
- 第一版只支持新增，不支持在后台编辑、删除、草稿、图片上传或定时发布。
- 实现入口为 `functions/api/studio/[[path]].ts`；共享字段校验在 `src/lib/studio.ts`。GitHub access token 只保存在加密的 HttpOnly Cookie 中，浏览器脚本读不到。

### 简历：`public/resume.pdf` 与 `resume/`

- 当前 `public/resume.pdf` 已恢复，为 Word 草稿「唐宋元-AI算法简历（示例占位）」导出的单页 A4 PDF；关于页显示「下载简历」。PDF 含 4 个可点击链接与姓名 / 标题元数据。
- 草稿中的两个 AI 项目「基于 RAG 的课程资料问答助手」「CIFAR-10 图像分类实验」带有醒目的「示例占位 · 待替换」标记；页脚为「示例占位草稿 · 2026.12」。**不能直接用于投递。**
- 可编辑源文件与替换步骤见 [resume/README.md](resume/README.md)。修改 DOCX 后需重新导出并覆盖 `public/resume.pdf`，再重新构建部署。
- 如果暂时不想公开草稿，可删除 `public/resume.pdf`；页面会自动回退为禁用的「简历准备中」。

### 联系方式

- 联系页 `/contact` 和留言表单已删除，直接访问 `/contact` 会进入 404。
- 邮箱入口仍保留在首屏、页脚和关于页：点击后打开邮箱弹窗，显示 `3011261464@qq.com`，可复制或调用系统邮件应用。
- `ContactPage`、`ContactForm`、表单校验逻辑、联系测试、`.env.example` 与 `VITE_CONTACT_ENDPOINT` 配置已移除，`zod` 依赖也已卸载。

## 视觉与无障碍

- 首页 `.hero-poster` 使用 `100svh` 与 `overflow-hidden`；图层顺序为背景 → 渐变 → 背景字 → 白线 → 透明人像 → 顶栏与底部文案。人像始终覆盖背景字。
- 首屏与站内页沿用暖灰 / 纸白 / 深墨绿、细线、大留白、大标题、小号等宽元信息与 12 栏编辑排版。
- 640px 断点下导航收进移动抽屉；支持焦点陷阱、焦点归还、滚动锁定、背景点击、Escape、关闭按钮和缩放自动关闭。
- `prefers-reduced-motion` 下直接显示最终布局；首屏实际像素对比度 ≥ 4.5:1。
- 页面有语义地标、唯一 h1、键盘跳转、图片 alt 与原生 dialog 邮箱弹窗。
- 当前分享图 `public/og-cover.png` 为 1200×630，已按当前的 4 项导航与首屏文案重新生成。

## 测试

```bash
npm run test:unit
npm run test:e2e
```

- 当前 **33 项** Playwright 测试，分为无障碍 / SEO（6）、首屏与导航（8）、页面与内容（15）、写作台（4）；另有 **16 项** Vitest 单测。
- Playwright 覆盖：全部保留路由直接刷新与中文 SEO、8 个项目详情、4 篇笔记详情、3 篇随笔详情、390px 无横向溢出、列表加载 / 空 / 错误 / 重试、项目筛选、Markdown / 高亮 / 表格 / 图片、关于页奖项与时间线、简历下载与回退、首屏构图 / 动画 / 减少动画、移动抽屉与焦点、邮箱弹窗，以及 `/contact` 已移除并返回 404 的回归检查；写作台部分覆盖登录入口、`noindex`、Markdown 预览、新增请求体、字段校验、提交成功状态与移动端布局。
- Vitest 覆盖：frontmatter 往返、slug / 日期 / 字段校验、摘要与阅读时间、Cookie 加密、GitHub OAuth state、新增笔记 / 随笔的 GitHub 提交、slug 冲突、未登录与跨站请求拒绝。
- Axe WCAG A/AA 全流程 0 违规，console error / 未处理 Promise rejection 0。
- 最近一次执行（2026-12-25）：`npm run typecheck` 通过，`npm run build` 通过，`npm test` 全部通过（16 项 Vitest、33 项 Playwright）；新增的 ncu-libseat 详情页也通过 Axe A/AA、中文 SEO 与 390px 无横向溢出检查。

## 部署（Cloudflare Pages）

- GitHub 仓库：`Tribull-Lee/tangsongyuan-portfolio`；站点已由 Cloudflare Pages 连接该仓库的 `main` 分支，之后每次 push 都会自动触发生产部署，其他分支会得到预览地址。
- 构建设置：根目录 `/`，构建命令 `npm run build`，输出目录 `dist`；Node 版本由 `.nvmrc`（24）声明，并在 Pages 项目环境变量中设置 `NODE_VERSION=24`。
- `public/_headers` 提供安全响应头，并为带内容哈希的 `/assets/*` 设置长期缓存。
- 这是纯前端 SPA。Cloudflare Pages 在项目没有顶层 `404.html` 时会自动把未知路径回退到 `index.html`，因此不添加 `_redirects`，避免重写循环；上线后需要实际验证深链直接打开和刷新。
- 当前线上地址是 `https://tangsongyuan-portfolio.pages.dev`。以后接入自定义域名时，在 Pages 项目的 Custom domains 中添加域名，并同步替换 `site.url`、`index.html`、`scripts/generate-sitemap.mjs`、`public/robots.txt`、`STUDIO_ORIGIN`、GitHub OAuth App 的回调地址与测试中的地址。
- `functions/` 是 Cloudflare Pages Functions：`/api/studio/login`、`/callback`、`/session`、`/logout`、`/posts`。项目没有数据库或一般用户系统；只有站主的写作台登录会话和 GitHub API 写入。
- 生产环境变量：`GITHUB_CLIENT_ID`、`GITHUB_CLIENT_SECRET`（Secret）、`SESSION_SECRET`（Secret，至少 32 字节随机值）、`STUDIO_ALLOWED_GITHUB_LOGIN=Tribull-Lee`、`STUDIO_ORIGIN=https://tangsongyuan-portfolio.pages.dev`。
- GitHub OAuth App（不是 GitHub App）的 Homepage URL 填 `https://tangsongyuan-portfolio.pages.dev/studio`，Authorization callback URL 填 `https://tangsongyuan-portfolio.pages.dev/api/studio/callback`；登录时申请 `public_repo read:user`。创建时关闭 `Expire user access tokens`，因为当前实现没有使用 refresh token，开启后会话会在 token 到期后失效。修改这些环境变量后需要触发一次新的 Pages 部署。
- 本地运行 `npm run dev:studio` 前，复制 `.dev.vars.example` 为 `.dev.vars` 并填写测试用值；`.dev.vars` 已被忽略，不要提交真实密钥。普通 `npm run dev` 只启动纯前端，不会提供写作台接口。

上线验证（2026-12-24）：Cloudflare Pages 构建成功；真实浏览器检查了 `/`、`/about`、`/projects`、`/projects/online-address-book`、`/notes/react-rerender-notes`、`/essays/library-window` 直接访问，标题、h1、canonical、OG 与资源均正常；`/contact` 在站内显示 404；`/resume.pdf`、`/sitemap.xml`、`/robots.txt`、`/og-cover.png` 可访问；console error 0；`_headers` 中的安全头和 `/assets/*` 的长期缓存已生效。

写作台上线验证（2026-12-24）：用 `Tribull-Lee` 的 GitHub 账号通过 OAuth 登录生产环境的 `/studio`，分别创建并自动发布了一篇临时笔记 `studio-verification-note`（提交 `6d133ad`）和一篇临时随笔 `studio-verification-essay`（提交 `70fd9f7`）。Cloudflare Pages 自动构建后，两篇都出现在对应列表、详情、首页最新内容与 sitemap（当时 21 条 URL）；确认后已通过 `d46db1d` 删除，站点恢复为 4 篇笔记、3 篇随笔、sitemap 19 条 URL。未登录的写请求返回 401，跨站 `Origin` 的请求返回 403。

## 内容状态

- 按当前决定，6 个示例项目（另有 2 个真实项目：网上通讯录管理系统、南昌大学图书馆抢座系统）、4 篇示例笔记、3 篇示例随笔和关于页的示例时间线仍会公开；`public/resume.pdf` 仍是带占位的草稿。
- 首屏背景 `public/images/hero-background.webp` 仍是参考素材，头像为用户提供的卡通插画。
