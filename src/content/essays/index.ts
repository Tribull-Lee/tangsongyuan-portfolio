import { parseMarkdownDocument } from "../../lib/markdownFrontmatter";

export type Essay = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  readingMinutes: number;
  content: string;
};

const markdownFiles = import.meta.glob("./*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

function readString(data: Record<string, unknown>, key: string, file: string) {
  const value = data[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${file} 缺少有效的 ${key} 字段。`);
  }
  return value.trim();
}

function readEssay(file: string, raw: string): Essay {
  const slug = file.replace(/\.md$/, "");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${file} 的文件名必须是小写字母、数字和连字符组成的 slug。`);
  }

  const { data, content } = parseMarkdownDocument(raw, file);
  if (
    typeof data.readingMinutes !== "number" ||
    !Number.isFinite(data.readingMinutes) ||
    data.readingMinutes < 1
  ) {
    throw new Error(`${file} 的 readingMinutes 必须是正数。`);
  }

  return {
    slug,
    title: readString(data, "title", file),
    date: readString(data, "date", file),
    excerpt: readString(data, "excerpt", file),
    readingMinutes: Math.round(data.readingMinutes),
    content,
  };
}

export const essays: Essay[] = Object.entries(markdownFiles)
  .map(([file, raw]) => readEssay(file.replace(/^\.\//, ""), raw))
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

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
