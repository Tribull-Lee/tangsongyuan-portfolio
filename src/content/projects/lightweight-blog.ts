import type { Project } from "./types";

export const lightweightBlog: Project = {
  slug: "lightweight-blog",
  title: "轻量博客系统",
  year: "2025",
  order: 3,
  featured: true,
  status: "开源",
  tags: ["全栈", "Web 应用"],
  stack: ["React", "TypeScript", "Node.js", "SQLite", "Markdown"],
  role: "自主项目 · 独立开发",
  summary:
    "把 Markdown 写作、静态生成与搜索串起来的个人博客系统，关注安全渲染和阅读体验。",
  cover: "/images/projects/lightweight-blog.svg",
  coverAlt:
    "轻量博客系统封面示意图：深绿色编辑器窗口内排着文章标题、正文线条和一枚代码块标记。",
  background:
    "我想有一个完全由自己掌控的写作空间：文章以 Markdown 文件保存在本地，目录就是文件夹，内容不受平台限制。项目包含解析文章元信息、生成列表与详情页、标签归档、RSS 以及离线搜索索引。它没有评论、用户注册或后台，刻意把范围收小。",
  choices: [
    {
      title: "Markdown 作为唯一内容源",
      detail:
        "文章可以像代码一样被 Git 管理，也可以用任何编辑器修改。构建时解析标题、日期、摘要与标签，避免在数据库和文件之间同步两份内容。",
    },
    {
      title: "构建阶段完成解析",
      detail:
        "Markdown 转换与代码高亮都在构建时完成，浏览器只加载生成后的静态文件。文章越多，构建时间会增长，但访问者不需要为渲染逻辑付出额外成本。",
    },
    {
      title: "SQLite 保存搜索索引",
      detail:
        "本地搜索使用 SQLite FTS 建立倒排索引，搜索过程不需要外部服务。它足够小、可随项目一起迁移，也让我理解了索引与原文的不同职责。",
    },
  ],
  challenge:
    "Markdown 可以直接写 HTML，这方便，也意味着一旦渲染不受控就可能引入脚本。另一个问题是渲染开销：如果在每次路由切换时都临时编译整篇文章并做高亮，打开长文会有明显停顿。还要让文章列表、标签页和 RSS 使用同一份元数据，避免日期或摘要不一致。",
  solution:
    "我把渲染边界划在构建期：Markdown 默认不解析原始 HTML，链接协议只允许 http、https、mailto 与站内地址；元信息在解析时经过同一套 schema 校验，所有列表都从这份结果获得数据。代码高亮与正文转换成静态片段，浏览器只负责路由与交互。文章内容与搜索索引版本分开缓存，新增或修改文章后只重建受影响的部分。",
  reflection:
    "这个项目最大的收获，是开始把「内容」当作需要类型和约束的数据，而不是散落的字符串。若继续迭代，我想补上构建时的链接检查，并让 RSS 与 sitemap 自动跟随文章集合生成。",
  code: {
    filename: "build-posts.ts",
    language: "ts",
    code: `const files = await readdir(notesDir);
const notes = await Promise.all(
  files
    .filter((file) => file.endsWith(".md"))
    .map(async (file) => {
      const source = await readFile(join(notesDir, file), "utf8");
      const { data, content } = parseFrontmatter(source);
      return { ...noteSchema.parse(data), slug: file.replace(/\\.md$/, ""), content };
    }),
);

await writeSearchIndex(notes);`,
  },
  gallery: [
    {
      src: "/images/projects/lightweight-blog-detail.svg",
      alt: "轻量博客系统文章页示意图：左侧为窄栏日期与标签，右侧是标题、段落和深色代码块。",
      caption: "文章页原型：正文宽度、代码块和脚注式说明共享同一套网格。",
    },
  ],
  links: [
    { label: "代码仓库", url: "https://example.com/repos/lightweight-blog" },
    { label: "在线演示", url: "https://example.com/demo/lightweight-blog" },
  ],
};
