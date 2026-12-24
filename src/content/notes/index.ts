import dataStructures from "./data-structures.md?raw";
import gitWorkflow from "./git-workflow.md?raw";
import httpCaching from "./http-caching.md?raw";
import reactRerender from "./react-rerender.md?raw";

export type Note = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  readingMinutes: number;
  image: string;
  imageAlt: string;
  content: string;
};

export const notes: Note[] = [
  {
    slug: "react-rerender-notes",
    title: "React 性能笔记：先定位，再优化重渲染",
    date: "2026-12-06",
    tags: ["React", "性能"],
    readingMinutes: 6,
    excerpt:
      "重渲染不等于 DOM 更新。与其给每个函数包一层 memo，不如先找到真正昂贵的提交，再决定把状态放低还是做记忆化。",
    image: "/images/notes/react-rerender.svg",
    imageAlt:
      "React 更新流程示意图：状态变化触发重渲染、差异比较和 DOM 提交三个阶段。",
    content: reactRerender,
  },
  {
    slug: "git-workflow-notes",
    title: "Git 工作流：让提交记录说清楚发生了什么",
    date: "2026-11-14",
    tags: ["Git", "工程实践"],
    readingMinutes: 5,
    excerpt:
      "从一条可运行的主线、短生命周期分支和可重放的提交开始，整理一套个人项目与课程协作都用得上的 Git 工作流。",
    image: "/images/notes/git-workflow.svg",
    imageAlt:
      "Git 分支示意图：主线向前推进，功能分支从主线分出，经过提交和合并回到主线。",
    content: gitWorkflow,
  },
  {
    slug: "http-caching-notes",
    title: "HTTP 缓存：从 Cache-Control 到条件请求",
    date: "2026-10-21",
    tags: ["HTTP", "网络"],
    readingMinutes: 7,
    excerpt:
      "强缓存与协商缓存分别解决什么问题？用 ETag、304 和不同资源的缓存寿命，把浏览器为什么快说清楚。",
    image: "/images/notes/http-caching.svg",
    imageAlt:
      "HTTP 缓存路径示意图：浏览器与共享缓存先检查新鲜度，过期后带 ETag 向源站发起条件请求。",
    content: httpCaching,
  },
  {
    slug: "data-structures-notes",
    title: "数据结构笔记：什么时候用堆，什么时候用有序映射",
    date: "2026-09-27",
    tags: ["数据结构", "算法"],
    readingMinutes: 6,
    excerpt:
      "堆、哈希表与有序映射各有所长。先写清楚最频繁的操作，再讨论时间复杂度，往往能得到更简单的答案。",
    image: "/images/notes/data-structures.svg",
    imageAlt:
      "数据结构比较示意图：动态数组、二叉堆和有序映射的排列方式与操作特点。",
    content: dataStructures,
  },
].sort((a, b) => b.date.localeCompare(a.date));

export const noteTags = Array.from(new Set(notes.flatMap((note) => note.tags)));

export function getNoteBySlug(slug: string | undefined) {
  return notes.find((note) => note.slug === slug);
}

export function getAdjacentNotes(slug: string) {
  const index = notes.findIndex((note) => note.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: notes[index - 1] ?? null,
    next: notes[index + 1] ?? null,
  };
}
