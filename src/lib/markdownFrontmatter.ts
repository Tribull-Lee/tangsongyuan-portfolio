import { parse, stringify } from "yaml";

const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export type MarkdownDocument = {
  data: Record<string, unknown>;
  content: string;
};

export function parseMarkdownDocument(
  source: string,
  label = "Markdown",
): MarkdownDocument {
  const match = source.match(FRONTMATTER_PATTERN);
  if (!match) {
    throw new Error(`${label} 缺少有效的 frontmatter。`);
  }

  let data: unknown;
  try {
    data = parse(match[1]);
  } catch {
    throw new Error(`${label} 的 frontmatter 不是有效的 YAML。`);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`${label} 的 frontmatter 必须是一个字段对象。`);
  }

  return {
    data: data as Record<string, unknown>,
    content: source.slice(match[0].length).replace(/^\r?\n/, ""),
  };
}

export function serializeMarkdownDocument(
  data: Record<string, unknown>,
  content: string,
): string {
  const frontmatter = stringify(data, { lineWidth: 0 }).trimEnd();
  const body = content
    .replace(/\r\n/g, "\n")
    .replace(/^\s*\n/, "")
    .trimEnd();

  return `---\n${frontmatter}\n---\n\n${body}\n`;
}
