import type { Project } from "./types";

export const courseQaAssistant: Project = {
  slug: "course-qa-assistant",
  title: "课程资料问答助手",
  year: "2026",
  order: 6,
  featured: false,
  status: "开发中",
  tags: ["AI 应用", "全栈"],
  stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "React"],
  role: "AI 应用实践 · 检索 / 后端",
  summary:
    "面向单门课程资料的检索增强问答实验：先给依据，再给答案，并尽量在不确定时明确拒答。",
  cover: "/images/projects/course-qa-assistant.svg",
  coverAlt:
    "课程资料问答助手封面示意图：左侧是分块的课程笔记与检索结果，右侧是带引用编号的回答。",
  background:
    "期末复习时，一个问题可能散落在讲义、实验说明和往年习题里。这个自主项目尝试把单门课程的资料整理成可检索的知识片段，再让模型基于检索到的内容回答问题，并附上出处。它是学习 RAG 流程的实验，不是已经交付的产品，也不准备代替课程材料本身。",
  choices: [
    {
      title: "按标题分块",
      detail:
        "固定长度切分很容易把一条规则和它的例外拆到两个块里。我优先按标题层级切分，过长的小节再按段落细分并保留少量重叠，同时记录课程、章节和页码等来源信息。",
    },
    {
      title: "PostgreSQL + pgvector",
      detail:
        "课程资料规模不大，不需要为向量检索单独维护一套数据库。原文、元信息和向量放在同一个 PostgreSQL 里，事务与备份更简单，也方便用 SQL 检查数据。",
    },
    {
      title: "FastAPI 代理模型调用",
      detail:
        "浏览器只与本机后端通信，模型 API 密钥保存在服务端环境变量中。检索、拼接上下文、拒答规则与引用编号都由后端控制，前端只负责提交问题和展示来源。",
    },
  ],
  challenge:
    "检索到相似段落，并不代表其中就有答案。最初的版本在资料没有覆盖某个概念时，仍然会拼出一个听起来合理的回答。另一个问题是引用：如果模型在生成后自由编造编号，用户就无法核对答案来自哪里。此外，如何评价改动是否真的有效，比单看几条演示问答更难。",
  solution:
    "我把流程拆成检索、判定与生成三段：先做向量召回，再用关键词分数合并排序；如果最高相似度低于阈值，或上下文没有覆盖问题中的关键实体，就直接说明找不到依据。送入模型的每个片段都预先编号，提示词要求只引用给定编号，回答后在后端检查引用是否存在，并展示对应原文。评价集记录问题、应召回片段与期望拒答的案例，每次修改分块或排序都重新跑一遍。",
  reflection:
    "目前最值得投入的不是更换模型，而是整理资料和改进检索评价。大模型很容易让演示看起来完整，但只有能指出依据、也知道何时不知道，答案才值得信任。我会在页面里持续标出失败案例，而不是只展示挑出来的成功例子。",
  code: {
    filename: "chunking.py",
    language: "python",
    code: `def split_section(markdown: str, max_chars: int = 900, overlap: int = 120) -> list[str]:
    """Split long sections by paragraph while keeping a small overlap."""
    paragraphs = [p.strip() for p in markdown.split("\\n\\n") if p.strip()]
    chunks: list[str] = []
    current = ""
    for paragraph in paragraphs:
        candidate = f"{current}\\n\\n{paragraph}".strip()
        if current and len(candidate) > max_chars:
            chunks.append(current)
            current = current[-overlap:] + "\\n\\n" + paragraph
        else:
            current = candidate
    if current:
        chunks.append(current)
    return chunks`,
  },
  gallery: [
    {
      src: "/images/projects/course-qa-assistant-detail.svg",
      alt: "课程资料问答助手界面示意图：左侧显示回答与引用编号，右侧展开对应的课程资料原文片段。",
      caption: "问答界面原型：答案与引用并列，点击编号可以回看原文。",
    },
  ],
  links: [
    {
      label: "代码仓库",
      url: "https://example.com/repos/course-qa-assistant",
    },
    {
      label: "在线演示",
      url: "https://example.com/demo/course-qa-assistant",
    },
  ],
};
