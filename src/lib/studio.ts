import { serializeMarkdownDocument } from "./markdownFrontmatter";

export const STUDIO_CONTENT_TYPES = ["note", "essay"] as const;
export type StudioContentType = (typeof STUDIO_CONTENT_TYPES)[number];

export const studioContentConfig = {
  note: {
    label: "笔记",
    directory: "notes",
    publicPrefix: "/notes/",
  },
  essay: {
    label: "随笔",
    directory: "essays",
    publicPrefix: "/essays/",
  },
} as const satisfies Record<
  StudioContentType,
  { label: string; directory: string; publicPrefix: string }
>;

export type StudioPostInput = {
  type: StudioContentType;
  title: string;
  slug: string;
  date: string;
  excerpt?: string;
  tags?: string[];
  content: string;
};

export type NormalizedStudioPost = {
  type: StudioContentType;
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  tags: string[];
  content: string;
  readingMinutes: number;
};

export type StudioField =
  | "type"
  | "title"
  | "slug"
  | "date"
  | "excerpt"
  | "tags"
  | "content";

export type StudioFieldErrors = Partial<Record<StudioField, string>>;

export type StudioValidationResult =
  | { ok: true; value: NormalizedStudioPost }
  | { ok: false; errors: StudioFieldErrors };

export type StudioCreateResponse = {
  ok: true;
  type: StudioContentType;
  slug: string;
  url: string;
  commitUrl: string;
  commitSha: string;
};

export type StudioApiError = {
  ok: false;
  error: {
    code: string;
    message: string;
    fields?: StudioFieldErrors;
  };
};

const MAX_TITLE_LENGTH = 120;
const MAX_SLUG_LENGTH = 80;
const MAX_EXCERPT_LENGTH = 240;
const MAX_TAGS = 8;
const MAX_TAG_LENGTH = 24;
const MAX_CONTENT_LENGTH = 50_000;

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidStudioSlug(value: string) {
  return (
    value.length >= 2 && value.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(value)
  );
}

export function isValidStudioDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function markdownToPlainText(value: string) {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s{0,3}(?:#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[|*_~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function deriveStudioExcerpt(content: string, maxLength = 120) {
  const plain = markdownToPlainText(content);
  if (!plain) return "";
  return plain.length > maxLength
    ? `${plain.slice(0, maxLength).trimEnd()}…`
    : plain;
}

export function estimateReadingMinutes(content: string) {
  const plain = markdownToPlainText(content);
  const cjkCount = (plain.match(/[\u3400-\u9fff]/g) ?? []).length;
  const latinWords = (
    plain
      .replace(/[\u3400-\u9fff]/g, " ")
      .match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g) ?? []
  ).length;
  return Math.max(1, Math.ceil(cjkCount / 350 + latinWords / 220));
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function validateStudioPost(payload: unknown): StudioValidationResult {
  const data = asRecord(payload);
  if (!data) {
    return { ok: false, errors: { content: "请求内容格式不正确。" } };
  }

  const errors: StudioFieldErrors = {};
  const rawType = data.type;
  const type: StudioContentType | null =
    rawType === "note" || rawType === "essay" ? rawType : null;
  if (!type) {
    errors.type = "请选择笔记或随笔。";
  }

  const rawTitle = typeof data.title === "string" ? data.title : "";
  const title = rawTitle.replace(/\s+/g, " ").trim();
  if (!title) errors.title = "请填写标题。";
  else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `标题请控制在 ${MAX_TITLE_LENGTH} 个字符以内。`;
  }

  const rawSlug = typeof data.slug === "string" ? data.slug.trim() : "";
  if (!rawSlug) errors.slug = "请填写链接中的 slug。";
  else if (!isValidStudioSlug(rawSlug)) {
    errors.slug = "slug 只能使用小写字母、数字和单个连字符，长度 2–80。";
  }

  const date = typeof data.date === "string" ? data.date.trim() : "";
  if (!date) errors.date = "请选择日期。";
  else if (!isValidStudioDate(date)) {
    errors.date = "请使用有效的日期，格式为 YYYY-MM-DD。";
  }

  const rawContent = typeof data.content === "string" ? data.content : "";
  const content = rawContent.replace(/\r\n/g, "\n").trimEnd();
  if (!content.trim()) errors.content = "请填写正文。";
  else if (content.length > MAX_CONTENT_LENGTH) {
    errors.content = `正文请控制在 ${MAX_CONTENT_LENGTH} 个字符以内。`;
  }

  let excerpt = typeof data.excerpt === "string" ? data.excerpt.trim() : "";
  excerpt = excerpt.replace(/\s+/g, " ");
  if (!excerpt) excerpt = deriveStudioExcerpt(content);
  if (!excerpt) errors.excerpt = "正文提取不到摘要，请手动填写摘要。";
  else if (excerpt.length > MAX_EXCERPT_LENGTH) {
    errors.excerpt = `摘要请控制在 ${MAX_EXCERPT_LENGTH} 个字符以内。`;
  }

  let tags: string[] = [];
  if (type === "note") {
    if (data.tags !== undefined && !Array.isArray(data.tags)) {
      errors.tags = "标签格式不正确。";
    } else if (Array.isArray(data.tags)) {
      const rawTags = data.tags;
      if (rawTags.some((tag) => typeof tag !== "string")) {
        errors.tags = "标签格式不正确。";
      } else {
        tags = Array.from(
          new Set(
            (rawTags as string[])
              .map((tag) => tag.trim())
              .filter(Boolean),
          ),
        );
        if (tags.length > MAX_TAGS) errors.tags = `标签最多 ${MAX_TAGS} 个。`;
        else if (tags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
          errors.tags = `每个标签请控制在 ${MAX_TAG_LENGTH} 个字符以内。`;
        }
      }
    }
  }

  if (Object.keys(errors).length > 0 || !type) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      type,
      title,
      slug: rawSlug,
      date,
      excerpt,
      tags,
      content,
      readingMinutes: estimateReadingMinutes(content),
    },
  };
}

export function studioPostPath(type: StudioContentType, slug: string) {
  return `src/content/${studioContentConfig[type].directory}/${slug}.md`;
}

export function studioPublicPath(type: StudioContentType, slug: string) {
  return `${studioContentConfig[type].publicPrefix}${slug}`;
}

export function serializeStudioPost(post: NormalizedStudioPost) {
  const data: Record<string, unknown> = {
    title: post.title,
    date: post.date,
    excerpt: post.excerpt,
    readingMinutes: post.readingMinutes,
  };
  if (post.type === "note") data.tags = post.tags;

  return serializeMarkdownDocument(data, post.content);
}

export function studioCommitMessage(post: NormalizedStudioPost) {
  return `content: add ${post.type} ${post.slug}`;
}

export function suggestedStudioSlug(
  type: StudioContentType,
  title: string,
  date: string,
) {
  const latin = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42)
    .replace(/-+$/g, "");
  const random = Array.from(crypto.getRandomValues(new Uint8Array(2)))
    .map((part) => part.toString(16).padStart(2, "0"))
    .join("");
  const base = latin.length >= 3 ? latin : `${type}-${date}`;
  return `${base}-${random}`.slice(0, MAX_SLUG_LENGTH).replace(/-+$/g, "");
}
