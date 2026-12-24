import type { Project } from "./types";

export const courseKnowledgeGraph: Project = {
  slug: "course-knowledge-graph",
  title: "课程知识图谱",
  year: "2026",
  order: 2,
  featured: true,
  status: "开发中",
  tags: ["数据", "Web 应用"],
  stack: ["Python", "FastAPI", "Neo4j", "React", "D3.js"],
  role: "课程项目 · 数据建模 / 后端",
  summary:
    "把课程大纲、讲义与习题整理成可查询的知识网络，用来查看先修关系与知识点关联。",
  cover: "/images/projects/course-knowledge-graph.svg",
  coverAlt:
    "课程知识图谱封面示意图：深墨绿底上分布着由细线连接的课程节点和一组查询语句。",
  background:
    "复习时经常遇到一种情况：知道某个概念没学懂，却说不清它依赖哪一章、会影响后面的哪些内容。这个课程项目尝试把课程大纲和讲义里的知识点、章节与先修关系建模成图，用一个简单的查询界面回答「学这个之前应该会什么」。它目前仍是开发中的原型，数据只覆盖一门示例课程。",
  choices: [
    {
      title: "Neo4j 图数据库",
      detail:
        "先修关系是多跳、方向明确的连接，用关系表拼接既难写也难读。图数据库的节点、关系与 Cypher 更贴近问题本身，查询路径也容易解释。",
    },
    {
      title: "FastAPI",
      detail:
        "数据导入与查询接口都不复杂，选用轻量的 Python 服务可以更快验证模型。Pydantic 负责校验请求和响应结构，接口文档也便于课程展示。",
    },
    {
      title: "React + D3",
      detail:
        "关系图需要自定义节点、连线和缩放行为。React 管理查询面板与选中状态，D3 负责力导向布局和 SVG 绘制，两者各做擅长的事。",
    },
  ],
  challenge:
    "第一个难点在数据，而不是代码。同一门课的不同资料里，知识点粒度不一致：「进程」和「进程调度」可能被写成两个实体，也可能混在同一个段落里。第二个难点是展示：全部节点铺开后连线密集、标签重叠，反而看不清关系。还有一个容易忽略的边界是环形先修关系，它会让查询陷入无限展开。",
  solution:
    "我先把知识点的命名与粒度固定成一张受控词表，导入时只接受词表中的实体名，并把来源章节保留为属性，方便回查。查询以单一起点逐层展开，限制最大深度，同时对访问过的节点去重；前端默认只显示两层邻居，用户点击节点后再加载下一层。数据导入脚本幂等地创建 MERGE 关系，避免重复运行产生重复边。",
  reflection:
    "图谱看起来非常「智能」，但结果是否可信完全取决于建模和原始数据。下一步不是继续加功能，而是准备一小份人工标注的查询结果，先度量答案是否召回正确，再谈可视化是否好用。如果重做，我会先画出一页纸的数据模型和三个必须回答的问题。",
  code: {
    filename: "prerequisites.cypher",
    language: "cypher",
    code: `MATCH path = (target:Topic {name: $topic})<-[:REQUIRES*1..3]-(lesson:Topic)
WITH path, nodes(path) AS route
WHERE all(i IN range(0, size(route) - 2) WHERE NOT (route[i] IN route[i + 1..]))
RETURN [node IN route | node.name] AS chain,
       [rel IN relationships(path) | rel.note] AS reasons
LIMIT 20`,
  },
  gallery: [
    {
      src: "/images/projects/course-knowledge-graph-detail.svg",
      alt: "课程知识图谱界面示意图：左侧是查询输入框，右侧由深浅不同的圆点与细线连接出知识点路径。",
      caption: "查询界面原型：从目标知识点反向查看最多三层的先修路径。",
    },
  ],
  links: [
    {
      label: "代码仓库",
      url: "https://example.com/repos/course-knowledge-graph",
    },
    {
      label: "在线演示",
      url: "https://example.com/demo/course-knowledge-graph",
    },
  ],
};
