import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

const ORIGIN = "http://127.0.0.1:4173";

async function mockSignedOut(page: import("@playwright/test").Page) {
  await page.route("**/api/studio/session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ authenticated: false, configured: true }),
    });
  });
}

async function mockSignedIn(page: import("@playwright/test").Page) {
  await page.route("**/api/studio/session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ authenticated: true, login: "Tribull-Lee" }),
    });
  });
}

async function expectNoAxeViolations(
  page: Parameters<typeof AxeBuilder>[0]["page"],
) {
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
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

test.describe("写作台", () => {
  test("未登录时只显示 GitHub 登录入口，并且页面不被收录", async ({
    page,
    request,
  }) => {
    await page.addInitScript(() => window.sessionStorage.clear());
    await mockSignedOut(page);
    await page.goto("/studio", { waitUntil: "networkidle" });

    await expect(
      page.getByRole("heading", { level: 1, name: "写作台" }),
    ).toBeVisible();
    const login = page.getByRole("link", { name: "使用 GitHub 登录" });
    await expect(login).toBeVisible();
    await expect(login).toHaveAttribute("href", "/api/studio/login");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    await expect(page.locator('header a[href="/studio"]')).toHaveCount(0);
    const footerStudio = page
      .getByRole("contentinfo")
      .getByRole("link", { name: "写作台", exact: true });
    await expect(footerStudio).toHaveAttribute("href", "/studio");

    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("Disallow: /studio");
    await expectNoAxeViolations(page);
  });

  test("登录后可以填写 Markdown、查看预览并提交新笔记", async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.clear());
    await mockSignedIn(page);

    let posted: Record<string, unknown> | null = null;
    await page.route("**/api/studio/posts", async (route) => {
      posted = route.request().postDataJSON() as Record<string, unknown>;
      const slug = typeof posted.slug === "string" ? posted.slug : "studio-e2e-note";
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          type: "note",
          slug,
          url: `https://tangsongyuan-portfolio.pages.dev/notes/${slug}`,
          commitUrl:
            "https://github.com/Tribull-Lee/tangsongyuan-portfolio/commit/abc123",
          commitSha: "abc123",
        }),
      });
    });

    await page.goto("/studio", { waitUntil: "networkidle" });
    await expect(page.getByText("已登录")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "提交并发布" }),
    ).toBeVisible();

    await page.getByLabel("标题", { exact: true }).fill("Studio test note");
    const slugInput = page.getByLabel("链接标识（slug）");
    await expect(slugInput).toHaveValue(/^studio-test-note-[a-f0-9]{4}$/);
    await slugInput.fill("studio-e2e-note");
    await page.getByLabel("日期").fill("2026-12-24");
    await page.getByLabel("标签（可选）").fill("E2E， 测试");
    await page.getByLabel("摘要（可选）").fill("这是从写作台提交的测试摘要。");
    await page
      .getByLabel("正文 · Markdown")
      .fill("## 预览标题\n\n这是 **Markdown** 正文。");

    const preview = page.getByRole("region", { name: "Markdown 实时预览" });
    await expect(
      preview.getByRole("heading", { level: 2, name: "预览标题" }),
    ).toBeVisible();
    await expect(preview.getByText("Markdown")).toBeVisible();

    await page.getByRole("button", { name: "提交并发布" }).click();
    await expect(
      page.getByRole("heading", { name: "文章已经提交到 GitHub。" }),
    ).toBeVisible();
    expect(posted).toMatchObject({
      type: "note",
      title: "Studio test note",
      slug: "studio-e2e-note",
      date: "2026-12-24",
      tags: ["E2E", "测试"],
      excerpt: "这是从写作台提交的测试摘要。",
    });
    expect(posted?.content).toContain("## 预览标题");
    await expect(
      page.getByRole("link", { name: /查看 GitHub 提交/ }),
    ).toHaveAttribute(
      "href",
      "https://github.com/Tribull-Lee/tangsongyuan-portfolio/commit/abc123",
    );
    await expect(
      page.getByRole("link", { name: /查看线上地址/ }),
    ).toHaveAttribute(
      "href",
      "https://tangsongyuan-portfolio.pages.dev/notes/studio-e2e-note",
    );
    await expectNoAxeViolations(page);

    await page.getByRole("button", { name: "继续写下一篇" }).click();
    await page
      .locator('input[name="studio-type"][value="essay"]')
      .check({ force: true });
    await expect(page.getByLabel("标签（可选）")).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "退出登录" }).or(
        page.getByRole("button", { name: "退出登录" }),
      ),
    ).toBeVisible();
  });

  test("空表单提交时给出字段错误，且不发出提交请求", async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.clear());
    await mockSignedIn(page);
    let calls = 0;
    await page.route("**/api/studio/posts", async (route) => {
      calls += 1;
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, error: { code: "unexpected" } }),
      });
    });

    await page.goto("/studio", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "提交并发布" }).click();

    await expect(page.getByText("请填写标题。")).toBeVisible();
    await expect(page.getByText("请填写正文。")).toBeVisible();
    expect(calls).toBe(0);
  });

  test("390px 宽度下登录后的写作台没有横向溢出", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => window.sessionStorage.clear());
    await mockSignedIn(page);
    await page.goto("/studio", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("button", { name: "提交并发布" }),
    ).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });
});
