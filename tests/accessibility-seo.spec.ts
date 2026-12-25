import AxeBuilder from "@axe-core/playwright";
import { PNG } from "pngjs";
import { test, expect } from "./fixtures";
import {
  ESSAY_SLUGS,
  NOTE_SLUGS,
  PROJECT_SLUGS,
  expectNotesLoaded,
  expectProjectsLoaded,
  gotoAndSettle,
} from "./helpers";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function expectNoAxeViolations(
  page: Parameters<typeof AxeBuilder>[0]["page"],
) {
  const report = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(
    report.violations,
    JSON.stringify(
      report.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => ({
          target: node.target,
          summary: node.failureSummary,
        })),
      })),
      null,
      2,
    ),
  ).toEqual([]);
}

test.describe("无障碍", () => {
  test("所有主要页面与详情页 Axe WCAG A/AA 零违规", async ({ page }) => {
    const routes = [
      "/",
      "/about",
      "/projects",
      "/notes",
      "/essays",
      "/404",
      ...PROJECT_SLUGS.map((slug) => `/projects/${slug}`),
      ...NOTE_SLUGS.map((slug) => `/notes/${slug}`),
      ...ESSAY_SLUGS.map((slug) => `/essays/${slug}`),
    ];

    for (const route of routes) {
      await page.goto(route, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      if (route === "/") {
        await expect(page.locator("main article")).toHaveCount(9, {
          timeout: 6_000,
        });
      } else if (route === "/about") {
        await expect(page.locator('[data-state="loading"]')).toHaveCount(0, {
          timeout: 6_000,
        });
        await expect(
          page.getByRole("link", { name: "下载简历" }),
        ).toBeVisible({ timeout: 5_000 });
      } else if (route === "/projects") {
        await expectProjectsLoaded(page);
      } else if (route === "/notes") {
        await expectNotesLoaded(page);
      } else if (route === "/essays") {
        await expect(page.locator("main article")).toHaveCount(3, {
          timeout: 6_000,
        });
      }
      await expectNoAxeViolations(page);
    }

    await gotoAndSettle(page, "/");
    await page.waitForTimeout(2500);
    await page
      .locator('header.theme-dark nav[aria-label="社交链接"]')
      .getByRole("button", { name: "邮箱", exact: true })
      .click();
    const emailDialog = page.getByRole("dialog", { name: "我的邮箱" });
    await expect(emailDialog).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press("Escape");
    await expect(emailDialog).toBeHidden();
  });

  test("列表加载、空、错误状态 Axe 仍为零违规", async ({ page }) => {
    const stateCases = [
      { url: "/?state=loading", selector: '[data-state="loading"]', count: 4 },
      { url: "/?state=empty", selector: '[data-state="empty"]', count: 4 },
      { url: "/?state=error", selector: '[role="alert"]', count: 4 },
      {
        url: "/projects?state=loading",
        selector: '[data-state="loading"]',
        count: 1,
      },
      {
        url: "/projects?state=empty",
        selector: '[data-state="empty"]',
        count: 1,
      },
      { url: "/projects?state=error", selector: '[role="alert"]', count: 1 },
      { url: "/notes?state=loading", selector: '[data-state="loading"]', count: 1 },
      { url: "/notes?state=empty", selector: '[data-state="empty"]', count: 1 },
      { url: "/notes?state=error", selector: '[role="alert"]', count: 1 },
      { url: "/essays?state=loading", selector: '[data-state="loading"]', count: 1 },
      { url: "/essays?state=empty", selector: '[data-state="empty"]', count: 1 },
      { url: "/essays?state=error", selector: '[role="alert"]', count: 1 },
      { url: "/about?state=loading", selector: '[data-state="loading"]', count: 4 },
      { url: "/about?state=empty", selector: '[data-state="empty"]', count: 4 },
      { url: "/about?state=error", selector: '[role="alert"]', count: 4 },
    ];

    for (const stateCase of stateCases) {
      await page.goto(stateCase.url, { waitUntil: "networkidle" });
      await expect(page.locator(stateCase.selector)).toHaveCount(stateCase.count, {
        timeout: 5_000,
      });
      await expectNoAxeViolations(page);
    }

  });

  test("移动端首屏与打开的抽屉 Axe WCAG A/AA 零违规", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoAndSettle(page, "/");
    await page.waitForTimeout(2900);
    await expectNoAxeViolations(page);

    await page.locator('button[aria-controls="mobile-menu"]').click();
    await page.waitForTimeout(1300);
    await expectNoAxeViolations(page);

    await page.goto("/about", { waitUntil: "networkidle" });
    await page.locator('button[aria-controls="mobile-menu"]').click();
    await page.waitForTimeout(1300);
    await expectNoAxeViolations(page);
  });

  test("键盘跳转链接可见、可聚焦并能把焦点送到主内容", async ({ page }) => {
    await gotoAndSettle(page, "/about");
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "跳到主要内容" });
    await expect(skipLink).toBeFocused();
    await page.waitForTimeout(280);
    const box = await skipLink.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.height).toBeGreaterThan(24);
    const outline = await skipLink.evaluate((element) => {
      const style = getComputedStyle(element);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(outline.style).not.toBe("none");
    expect(parseFloat(outline.width)).toBeGreaterThanOrEqual(2);

    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("首屏白色文案与照片背景的实际对比度达到 4.5:1", async ({ page }) => {
    for (const viewport of [
      { width: 1440, height: 1000 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await gotoAndSettle(page, "/");
      await page.waitForTimeout(2900);

      const boxes = await page.evaluate(() => {
        const selectors = [
          "header.theme-dark a",
          "header.theme-dark p",
          ".hero-poster .anim-fade-up.whitespace-nowrap p",
        ].join(",");
        const elements = [
          ...new Set(document.querySelectorAll<HTMLElement>(selectors)),
        ];
        return elements
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              label: (element.textContent ?? "").trim().slice(0, 28),
              x: rect.x,
              y: rect.y,
              width: rect.width,
              height: rect.height,
              color: getComputedStyle(element).color,
            };
          })
          .filter(
            (box) =>
              box.width > 4 &&
              box.height > 4 &&
              box.label.length > 0 &&
              box.x + box.width > 0 &&
              box.x < innerWidth,
          );
      });
      expect(boxes.length).toBeGreaterThanOrEqual(6);
      expect(boxes.every((box) => box.color === "rgb(255, 255, 255)")).toBe(true);

      await page.addStyleTag({
        content:
          "header.theme-dark, .hero-poster .anim-fade-up.whitespace-nowrap { visibility: hidden !important; }",
      });
      const screenshot = await page.screenshot({ type: "png" });
      const image = PNG.sync.read(screenshot);

      for (const box of boxes) {
        const x0 = Math.max(0, Math.floor(box.x + 1));
        const y0 = Math.max(0, Math.floor(box.y + 1));
        const x1 = Math.min(image.width, Math.ceil(box.x + box.width - 1));
        const y1 = Math.min(image.height, Math.ceil(box.y + box.height - 1));
        let maxLuminance = 0;
        for (let y = y0; y < y1; y += 2) {
          for (let x = x0; x < x1; x += 2) {
            const index = (image.width * y + x) * 4;
            const channels = [
              image.data[index],
              image.data[index + 1],
              image.data[index + 2],
            ].map((value) => {
              const channel = value / 255;
              return channel <= 0.04045
                ? channel / 12.92
                : ((channel + 0.055) / 1.055) ** 2.4;
            });
            const luminance =
              0.2126 * channels[0] +
              0.7152 * channels[1] +
              0.0722 * channels[2];
            if (luminance > maxLuminance) maxLuminance = luminance;
          }
        }
        const ratio = 1.05 / (maxLuminance + 0.05);
        expect(
          ratio,
          `${viewport.width}px 下「${box.label}」的最低对比度约为 ${ratio.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

test.describe("SEO 静态文件与素材", () => {
  test("sitemap、robots、OG 图与 portrait.webp 可访问且覆盖全部路由", async ({
    request,
  }) => {
    const sitemapResponse = await request.get("/sitemap.xml");
    expect(sitemapResponse.ok()).toBe(true);
    const sitemap = await sitemapResponse.text();
    expect(sitemap).toContain("<urlset");
    for (const path of [
      "/",
      "/about",
      "/projects",
      "/notes",
      "/essays",
      ...PROJECT_SLUGS.map((slug) => `/projects/${slug}`),
      ...NOTE_SLUGS.map((slug) => `/notes/${slug}`),
      ...ESSAY_SLUGS.map((slug) => `/essays/${slug}`),
    ]) {
      expect(sitemap).toContain(
        `https://tangsongyuan-portfolio.pages.dev${path === "/" ? "/" : path}`,
      );
    }
    expect(sitemap).not.toContain("/404");
    expect(sitemap).not.toContain("/works");
    expect(sitemap).not.toContain("/journal");
    expect(sitemap).not.toContain("/studio");
    const { readdir } = await import("node:fs/promises");
    const noteCount = (await readdir("src/content/notes")).filter((name) =>
      name.endsWith(".md"),
    ).length;
    const essayCount = (await readdir("src/content/essays")).filter((name) =>
      name.endsWith(".md"),
    ).length;
    expect((sitemap.match(/<loc>/g) ?? []).length).toBe(
      5 + PROJECT_SLUGS.length + noteCount + essayCount,
    );

    const robotsResponse = await request.get("/robots.txt");
    expect(robotsResponse.ok()).toBe(true);
    const robots = await robotsResponse.text();
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Disallow: /studio");
    expect(robots).toContain("Sitemap: https://tangsongyuan-portfolio.pages.dev/sitemap.xml");

    const ogResponse = await request.get("/og-cover.png");
    expect(ogResponse.ok()).toBe(true);
    expect(ogResponse.headers()["content-type"]).toContain("image/png");
    const ogBuffer = await ogResponse.body();
    expect(ogBuffer.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(ogBuffer.readUInt32BE(16)).toBe(1200);
    expect(ogBuffer.readUInt32BE(20)).toBe(630);
    expect(ogBuffer.length).toBeGreaterThan(10_000);

    const portraitResponse = await request.get("/portrait.webp");
    expect(portraitResponse.ok()).toBe(true);
    expect(portraitResponse.headers()["content-type"]).toContain("image/webp");
    const portraitBuffer = await portraitResponse.body();
    expect(portraitBuffer.subarray(0, 4).toString()).toBe("RIFF");
    expect(portraitBuffer.subarray(8, 12).toString()).toBe("WEBP");
    expect(portraitBuffer.length).toBeGreaterThan(100_000);
  });
});
