import libraryWindow from "./library-window.md?raw";
import walkingThoughts from "./walking-thoughts.md?raw";
import writeItDown from "./write-it-down.md?raw";

export type Essay = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  readingMinutes: number;
  content: string;
};

export const essays: Essay[] = [
  {
    slug: "library-window",
    title: "在图书馆靠窗的位置",
    date: "2026-12-08",
    readingMinutes: 4,
    excerpt:
      "下午四点以后，光会慢慢斜进来。坐在窗边，读一些和课业没有直接关系的东西，让注意力重新有一块空白。",
    content: libraryWindow,
  },
  {
    slug: "write-it-down",
    title: "把问题写下来之后",
    date: "2026-11-16",
    readingMinutes: 4,
    excerpt:
      "写下来不等于解决，但它会让问题从一团雾变成有边界的东西。关于把想法写在纸上的一点体会。",
    content: writeItDown,
  },
  {
    slug: "walking-thoughts",
    title: "散步时想到的事",
    date: "2026-10-27",
    readingMinutes: 3,
    excerpt:
      "合上电脑，出去走一段路，不带明确的目的地。很多想不明白的问题，会在脚步之间慢慢松开。",
    content: walkingThoughts,
  },
].sort((a, b) => b.date.localeCompare(a.date));

export function getEssayBySlug(slug: string | undefined) {
  return essays.find((essay) => essay.slug === slug);
}

export function getAdjacentEssays(slug: string) {
  const index = essays.findIndex((essay) => essay.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: essays[index - 1] ?? null,
    next: essays[index + 1] ?? null,
  };
}
