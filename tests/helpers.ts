import { expect, type Page } from "@playwright/test";

export const PROJECT_SLUGS = [
  "ncu-libseat",
  "online-address-book",
  "campus-market",
  "course-knowledge-graph",
  "lightweight-blog",
  "algorithm-lab",
  "mini-http-server",
  "course-qa-assistant",
];

export const PROJECT_TITLES = [
  "南昌大学图书馆抢座系统",
  "网上通讯录管理系统",
  "校园二手交易平台",
  "课程知识图谱",
  "轻量博客系统",
  "算法可视化实验室",
  "迷你 HTTP 服务器",
  "课程资料问答助手",
];

export const PROJECT_PATH = "/projects/online-address-book";
export const NCU_LIBSEAT_PATH = "/projects/ncu-libseat";

export const NOTE_SLUGS = [
  "react-rerender-notes",
  "git-workflow-notes",
  "http-caching-notes",
  "data-structures-notes",
];

export const NOTE_TITLES_BY_DATE = [
  "React 性能笔记：先定位，再优化重渲染",
  "Git 工作流：让提交记录说清楚发生了什么",
  "HTTP 缓存：从 Cache-Control 到条件请求",
  "数据结构笔记：什么时候用堆，什么时候用有序映射",
];

export const ESSAY_SLUGS = [
  "library-window",
  "write-it-down",
  "walking-thoughts",
];

export const ESSAY_TITLES_BY_DATE = [
  "在图书馆靠窗的位置",
  "把问题写下来之后",
  "散步时想到的事",
];

export async function gotoAndSettle(page: Page, url: string) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
}

export async function expectProjectCard(page: Page, count = 8) {
  await expect(page.locator("main article")).toHaveCount(count, {
    timeout: 6_000,
  });
}

export async function expectProjectsLoaded(page: Page, count = 8) {
  await expect(page.locator("main article")).toHaveCount(count, {
    timeout: 6_000,
  });
}

export async function expectNotesLoaded(page: Page, count = 4) {
  await expect(page.locator("main article")).toHaveCount(count, {
    timeout: 6_000,
  });
}
