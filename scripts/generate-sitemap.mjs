import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

const siteUrl = "https://tangsongyuan-portfolio.pages.dev";
const contentRoot = path.resolve("src/content");
const outputPath = path.resolve("dist/sitemap.xml");

const staticEntries = [
  { path: "/", changefreq: "monthly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/projects", changefreq: "monthly", priority: "0.9" },
  { path: "/projects/ncu-libseat", lastmod: "2026-12-25", changefreq: "yearly", priority: "0.8" },
  { path: "/projects/online-address-book", changefreq: "yearly", priority: "0.8" },
  { path: "/projects/campus-market", changefreq: "yearly", priority: "0.8" },
  { path: "/projects/course-knowledge-graph", changefreq: "yearly", priority: "0.8" },
  { path: "/projects/lightweight-blog", changefreq: "yearly", priority: "0.8" },
  { path: "/projects/algorithm-lab", changefreq: "yearly", priority: "0.8" },
  { path: "/projects/mini-http-server", changefreq: "yearly", priority: "0.8" },
  { path: "/projects/course-qa-assistant", changefreq: "yearly", priority: "0.8" },
  { path: "/notes", changefreq: "weekly", priority: "0.8" },
  { path: "/essays", changefreq: "monthly", priority: "0.8" },
];

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function readFrontmatterDate(source, file) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) throw new Error(`${file} is missing frontmatter`);
  const parsed = parse(match[1]);
  if (!parsed || typeof parsed.date !== "string") {
    throw new Error(`${file} is missing a date`);
  }
  return parsed.date;
}

async function readCollection(name, routePrefix) {
  const directory = path.join(contentRoot, name);
  const filenames = (await readdir(directory))
    .filter((filename) => filename.endsWith(".md"))
    .sort();
  const entries = [];

  for (const filename of filenames) {
    const source = await readFile(path.join(directory, filename), "utf8");
    entries.push({
      path: `${routePrefix}/${filename.slice(0, -3)}`,
      lastmod: readFrontmatterDate(source, filename),
      changefreq: "yearly",
      priority: "0.7",
    });
  }
  return entries;
}

const notes = await readCollection("notes", "/notes");
const essays = await readCollection("essays", "/essays");
const entries = [
  ...staticEntries.map((entry) => ({ lastmod: "2026-12-24", ...entry })),
  ...notes,
  ...essays,
];

const urls = entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(`${siteUrl}${entry.path}`)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join("\n");

await writeFile(
  outputPath,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  "utf8",
);

console.log(`Generated ${path.relative(process.cwd(), outputPath)} with ${entries.length} URLs.`);
