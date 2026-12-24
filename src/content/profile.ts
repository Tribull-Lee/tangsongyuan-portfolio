import { site } from "./site";

export type EducationItem = {
  period: string;
  school: string;
  major: string;
  degree: string;
  graduation: string;
  location: string;
  courses: string[];
  note: string;
};

export type SkillGroup = {
  label: string;
  note: string;
  items: string[];
};

export type TimelineItem = {
  period: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
};

export type AwardItem = {
  title: string;
  period: string;
  description: string;
};

export const profile = {
  headline: "把原理放进作品 把过程写进笔记",
  bio: {
    lead: `我是${site.name}，${site.school}${site.major}专业${site.degree}，预计 ${site.graduationYear} 年毕业。`,
    paragraphs: [
      `我的方向是${site.direction}。比起追逐新框架，我更在意数据如何流动、状态在哪里变化，以及一段代码为什么值得信任。`,
      "这个站点既是作品集，也是公开的学习档案。项目来自课程设计与自主实践，笔记记录踩过的坑和还没有想清楚的问题；它们都会继续修改，而不是一次定稿。",
    ],
  },
  education: [
    {
      period: `${site.graduationYear - 4}.09 — ${site.graduationYear}.06（预计）`,
      school: site.school,
      major: site.major,
      degree: `${site.degree} · ${site.cohort}`,
      graduation: `预计 ${site.graduationYear} 年 6 月毕业`,
      location: site.location,
      courses: [
        "数据结构与算法",
        "操作系统",
        "计算机网络",
        "数据库系统",
        "软件工程",
      ],
      note: "在读。课程与项目记录会随学习进度更新。",
    },
  ] satisfies EducationItem[],
  skills: [
    {
      label: "语言",
      note: "日常使用",
      items: ["Java", "TypeScript", "JavaScript", "Python", "SQL"],
    },
    {
      label: "前端",
      note: "界面与交互",
      items: ["React", "React Router", "Tailwind CSS", "Vite", "HTML / CSS"],
    },
    {
      label: "后端",
      note: "接口与服务",
      items: ["Spring Boot", "Node.js", "FastAPI", "RESTful API"],
    },
    {
      label: "数据库",
      note: "建模与查询",
      items: ["MySQL", "PostgreSQL", "SQLite", "Redis"],
    },
    {
      label: "工具",
      note: "开发环境",
      items: ["Git", "GitHub", "Linux", "VS Code", "Postman", "Docker"],
    },
    {
      label: "CS 基础",
      note: "课程与练习",
      items: ["数据结构", "算法设计", "操作系统", "计算机网络", "数据库系统"],
    },
  ] satisfies SkillGroup[],
  timeline: [
    {
      period: "2026.09 — 至今",
      title: "课程资料问答助手",
      category: "自主项目 · 开发中",
      description:
        "围绕单门课程资料练习检索增强问答，重点验证回答是否有依据，以及不知道时能否明确拒答。",
      tags: ["Python", "检索", "引用"],
    },
    {
      period: "2026.03 — 2026.06",
      title: "校园二手交易平台",
      category: "课程设计 · 全栈开发",
      description:
        "参与需求拆解、接口设计与前后端实现，处理商品预订时的状态一致性和列表查询。",
      tags: ["React", "Spring Boot", "MySQL"],
    },
    {
      period: "2025.09 — 2026.01",
      title: "课程知识图谱",
      category: "课程项目 · 数据建模",
      description:
        "把课程大纲与先修关系整理为图数据，练习 Cypher 查询与关系可视化。",
      tags: ["Python", "Neo4j", "数据建模"],
    },
    {
      period: "2025.03 — 2025.08",
      title: "轻量博客系统",
      category: "自主项目 · 独立开发",
      description:
        "从零搭建 Markdown 写作与静态生成流程，关注安全渲染、代码高亮与阅读体验。",
      tags: ["React", "Node.js", "Markdown"],
    },
    {
      period: "2025.03 — 2025.06",
      title: "迷你 HTTP 服务器",
      category: "系统编程课程设计",
      description:
        "用 C++ 和 Linux 系统调用实现静态文件服务，理解阻塞、事件循环与 HTTP 报文边界。",
      tags: ["C++", "Linux", "epoll"],
    },
    {
      period: "2024.07 — 2024.08",
      title: "贵州德江暑期支教",
      category: "社会实践 · 金盆小学",
      description:
        "赴贵州省铜仁市德江县楠杆乡金盆小学执教一个月；团队获省级表彰，个人获评校级优秀实践队员。",
      tags: ["支教", "志愿服务"],
    },
    {
      period: "2023.09 — 至今",
      title: `${site.school} · ${site.major}`,
      category: "教育经历",
      description: `本科在读，${site.cohort}。系统学习数据结构、操作系统、网络与数据库等核心课程。`,
      tags: [site.school, site.cohort],
    },
  ] satisfies TimelineItem[],
  awards: [
    {
      title: "蓝桥杯 Python 程序设计全国三等奖",
      period: "2026.06",
      description:
        "第十七届蓝桥杯全国大学生软件和信息技术大赛 · Python 程序设计（大学 A 组）。",
    },
    {
      title: "优秀学生干部",
      period: "连续四年",
      description: "担任班长期间，连续四年获评优秀学生干部。",
    },
    {
      title: "优秀班级",
      period: "在校期间",
      description: "担任班长，带领班级获评优秀班级。",
    },
    {
      title: "优秀寝室",
      period: "连续多年",
      description: "担任寝室长，寝室连续多年获评优秀寝室。",
    },
    {
      title: "校级优秀实践队员",
      period: "2024 暑期",
      description:
        "赴贵州省铜仁市德江县楠杆乡金盆小学开展暑期支教；所在团队获省级表彰，个人获评校级优秀实践队员。",
    },
  ] satisfies AwardItem[],
};
