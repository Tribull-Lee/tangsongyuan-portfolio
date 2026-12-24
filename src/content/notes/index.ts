import { parseMarkdownDocument } from "../../lib/markdownFrontmatter";

export type Note = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  readingMinutes: number;
  image?: string;
  imageAlt?: string;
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

function readOptionalString(
  data: Record<string, unknown>,
  key: string,
  file: string,
) {
  const value = data[key];
  if (value === undefined) return undefined;
  if (typeof value !== "string") {
    throw new Error(`${file} 的 ${key} 字段必须是字符串。`);
  }
  return value.trim() || undefined;
}

function readNote(file: string, raw: string): Note {
  const slug = file.replace(/\.md$/, "");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${file} 的文件名必须是小写字母、数字和连字符组成的 slug。`);
  }

  const { data, content } = parseMarkdownDocument(raw, file);
  const tags = data.tags;
  if (
    !Array.isArray(tags) ||
    tags.some((tag) => typeof tag !== "string" || !tag.trim())
  ) {
    throw new Error(`${file} 的 tags 必须是非空字符串数组。`);
  }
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
    tags: tags.map((tag) => tag.trim()),
    readingMinutes: Math.round(data.readingMinutes),
    image: readOptionalString(data, "image", file),
    imageAlt: readOptionalString(data, "imageAlt", file),
    content,
  };
}

export const notes: Note[] = Object.entries(markdownFiles)
  .map(([file, raw]) => readNote(file.replace(/^\.\//, ""), raw))
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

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
