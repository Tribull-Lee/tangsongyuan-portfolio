export type NavItem = {
  label: string;
  to: string;
};

export type SocialLink = {
  label: string;
  href: string;
  action?: "email";
};

const identity = {
  name: "唐宋元",
  nameLatin: "TANG SONGYUAN",
  school: "南昌大学",
  major: "计算机科学与技术",
  degree: "本科",
  graduationYear: 2027,
  direction: "全栈开发 / 算法与系统",
  location: "江西 · 南昌",
  email: "3011261464@qq.com",
} as const;

const cohort = `${identity.graduationYear} 届`;

export const site = {
  ...identity,
  cohort,
  year: "2026",
  role: "计算机科学与技术本科生",
  shortBio: `${identity.school}${identity.major}专业 ${cohort}本科生，关注${identity.direction}。`,
  description: `${identity.name}的开发者主页：${identity.school}${identity.major}专业 ${cohort}本科生，记录全栈项目、技术笔记、随笔与学习过程。`,
  url: "https://tangsongyuan-portfolio.pages.dev",
  ogImage: "/og-cover.png",
  availability: "开放实习与校招机会",
  hero: {
    background: "/images/hero-background.webp",
    portrait: "/portrait.webp",
    portraitAlt: `${identity.name}的透明底人像插画：短黑发、戴眼镜，身穿黑色连帽外套与黑色 T 恤，正面面向镜头。`,
    words: ["TANG", "SONG", "YUAN"],
    meta: {
      path: "~/home",
      prompt: "$ whoami",
      status: "status: open to work",
    },
    copy: {
      left: [
        identity.major,
        `${identity.school} · ${identity.degree}`,
        identity.direction,
      ],
      right: ["Code is craft.", `${identity.name}的开发者主页`],
    },
  },
  navigation: [
    { label: "关于", to: "/about" },
    { label: "项目", to: "/projects" },
    { label: "笔记", to: "/notes" },
    { label: "随笔", to: "/essays" },
  ] satisfies NavItem[],
  socials: [
    { label: "GitHub", href: "https://github.com/Tribull-Lee?tab=repositories" },
    { label: "邮箱", href: `mailto:${identity.email}`, action: "email" },
    { label: "leetcode", href: "https://leetcode.cn/u/tribulllee/" },
  ] satisfies SocialLink[],
} as const;
