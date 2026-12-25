import { test, expect } from "./fixtures";
import {
  ESSAY_SLUGS,
  ESSAY_TITLES_BY_DATE,
  NCU_LIBSEAT_PATH,
  NOTE_SLUGS,
  NOTE_TITLES_BY_DATE,
  PROJECT_PATH,
  PROJECT_SLUGS,
  PROJECT_TITLES,
  expectNotesLoaded,
  expectProjectsLoaded,
  gotoAndSettle,
} from "./helpers";

const BANNED_COPY = [
  "Marcus",
  "Benr",
  "Visual Composer",
  "Digital Crafter",
  "Obsessed by The Office",
  "A homage to Marcus Holloway",
  "视觉创作者",
  "数字工匠",
];

test.describe("路由、直接刷新与中文 SEO", () => {
  test("所有路由可直接刷新，拥有独立的中文 title、description 与 OG", async ({
    page,
  }) => {
    const routes = [
      {
        path: "/",
        h1: "唐宋元，南昌大学计算机科学与技术专业本科，全栈开发 / 算法与系统",
        title: "唐宋元｜计算机科学与技术 · 2027 届",
        robots: "index, follow",
      },
      { path: "/about", h1: "关于", title: "关于｜唐宋元", robots: "index, follow" },
      { path: "/projects", h1: "项目", title: "项目｜唐宋元", robots: "index, follow" },
      { path: "/notes", h1: "笔记", title: "笔记｜唐宋元", robots: "index, follow" },
      { path: "/essays", h1: "随笔", title: "随笔｜唐宋元", robots: "index, follow" },
      {
        path: "/404",
        h1: "这条路径还没有内容。",
        title: "页面未找到｜唐宋元",
        robots: "noindex, nofollow",
      },
      {
        path: "/this-page-does-not-exist",
        h1: "这条路径还没有内容。",
        title: "页面未找到｜唐宋元",
        robots: "noindex, nofollow",
      },
      ...PROJECT_SLUGS.map((slug, index) => ({
        path: `/projects/${slug}`,
        h1: PROJECT_TITLES[index],
        title: `${PROJECT_TITLES[index]}｜唐宋元`,
        robots: "index, follow",
      })),
      ...NOTE_SLUGS.map((slug, index) => ({
        path: `/notes/${slug}`,
        h1: NOTE_TITLES_BY_DATE[index],
        title: `${NOTE_TITLES_BY_DATE[index]}｜唐宋元`,
        robots: "index, follow",
      })),
      ...ESSAY_SLUGS.map((slug, index) => ({
        path: `/essays/${slug}`,
        h1: ESSAY_TITLES_BY_DATE[index],
        title: `${ESSAY_TITLES_BY_DATE[index]}｜唐宋元`,
        robots: "index, follow",
      })),
    ];

    const descriptions: string[] = [];
    for (const route of routes) {
      const response = await page.goto(route.path, { waitUntil: "networkidle" });
      expect(response?.status(), `${route.path} status`).toBe(200);
      await expect(page.locator("h1"), `${route.path} h1 count`).toHaveCount(1);
      expect(
        (await page.locator("h1").textContent())?.trim(),
        `${route.path} h1`,
      ).toBe(route.h1);
      expect(await page.title(), `${route.path} title`).toBe(route.title);
      expect(await page.locator("html").getAttribute("lang")).toBe("zh-CN");

      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      expect(description, `${route.path} description`).toBeTruthy();
      expect(description!.length).toBeGreaterThan(18);
      descriptions.push(description!);

      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        "content",
        route.title,
      );
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
        "content",
        description!,
      );
      const ogImage = await page
        .locator('meta[property="og:image"]')
        .getAttribute("content");
      expect(ogImage).toContain(
        route.path.startsWith("/projects/")
          ? "/images/projects/"
          : route.path.startsWith("/notes/")
            ? "/images/notes/"
            : "/og-cover.png",
      );
      const ogUrl = await page.locator('meta[property="og:url"]').getAttribute("content");
      expect(ogUrl).toContain("https://tangsongyuan-portfolio.pages.dev");
      if (route.robots === "index, follow") expect(ogUrl).toContain(route.path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        route.robots,
      );
      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(canonical).toContain("https://tangsongyuan-portfolio.pages.dev");
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("footer")).toHaveCount(1);
      await expect(page.locator("header").first()).toBeVisible();

      const text = await page.locator("body").innerText();
      for (const phrase of BANNED_COPY) {
        expect(text.toLowerCase(), `${route.path} 残留旧文案 ${phrase}`).not.toContain(
          phrase.toLowerCase(),
        );
      }
    }
    expect(new Set(descriptions).size).toBeGreaterThanOrEqual(12);

    await page.goto("/about", { waitUntil: "networkidle" });
    const footerSocials = page.getByRole("navigation", { name: "页脚社交链接" });
    await expect(
      footerSocials.getByRole("link", { name: /leetcode/i }),
    ).toHaveAttribute("href", "https://leetcode.cn/u/tribulllee/");
    await expect(
      footerSocials.getByRole("link", { name: /GitHub/i }),
    ).toHaveAttribute("href", "https://github.com/Tribull-Lee?tab=repositories");
    const footerEmail = footerSocials.getByRole("button", {
      name: "邮箱",
      exact: true,
    });
    await footerEmail.click();
    const footerEmailDialog = page.getByRole("dialog", { name: "我的邮箱" });
    await expect(footerEmailDialog).toBeVisible();
    await expect(
      footerEmailDialog.getByRole("link", {
        name: "3011261464@qq.com",
        exact: true,
      }),
    ).toHaveAttribute("href", "mailto:3011261464@qq.com");
    await page.keyboard.press("Escape");
    await expect(footerEmailDialog).toBeHidden();
    await expect(page.locator("footer")).toContainText("© 2026 唐宋元 以代码与文字记录学习");

    const primaryNav = page.getByRole("navigation", { name: "主导航" });
    await expect(primaryNav).toBeVisible();
    await primaryNav.getByRole("link", { name: "项目", exact: true }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(
      primaryNav.getByRole("link", { name: "项目", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { level: 1, name: "项目" })).toBeVisible();
  });

  test("联系页及其入口已移除，直接访问 /contact 返回 404", async ({ page }) => {
    await gotoAndSettle(page, "/contact");
    await expect(page.locator("h1")).toHaveText("这条路径还没有内容。");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    const primaryNav = page.getByRole("navigation", { name: "主导航" });
    await expect(primaryNav.locator("a")).toHaveCount(4);
    await expect(
      primaryNav.getByRole("link", { name: "联系", exact: true }),
    ).toHaveCount(0);
  });

  test("390px 下主要页面和详情页无横向溢出，代码在自身容器内滚动", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const routes = [
      "/",
      "/about",
      "/projects",
      "/notes",
      "/essays",
      NCU_LIBSEAT_PATH,
      "/projects/online-address-book",
      "/notes/react-rerender-notes",
      "/essays/library-window",
      "/404",
    ];
    for (const path of routes) {
      await gotoAndSettle(page, path);
      if (path === "/") {
        await expect(page.locator("main article")).toHaveCount(9, { timeout: 6000 });
      } else if (path === "/projects") {
        await expectProjectsLoaded(page);
      } else if (path === "/notes") {
        await expectNotesLoaded(page);
      } else if (path === "/essays") {
        await expect(page.locator("main article")).toHaveCount(3, { timeout: 6000 });
      } else if (path === "/about") {
        await expect(page.locator('[data-state="loading"]')).toHaveCount(0, {
          timeout: 6000,
        });
      }
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBe(390);
      await expect(page.locator("main")).toHaveCount(1);
    }

    await gotoAndSettle(page, PROJECT_PATH);
    const codeOverflow = await page
      .locator("pre[tabindex]")
      .evaluate((element) => element.scrollWidth > element.clientWidth);
    expect(codeOverflow).toBe(true);
  });
});

test.describe("首页次级内容", () => {
  test("展示 3 个精选项目、六组技术栈、3 篇笔记与 3 篇随笔", async ({ page }) => {
    await gotoAndSettle(page, "/");
    await expect(page.locator("main article")).toHaveCount(9, { timeout: 6000 });

    const featured = page.locator('section[aria-labelledby="featured-title"]');
    await expect(featured.locator("article")).toHaveCount(3);
    await expect(featured).toContainText("南昌大学图书馆抢座系统");
    await expect(featured).toContainText("网上通讯录管理系统");
    await expect(featured).toContainText("校园二手交易平台");
    await expect(
      page.getByRole("link", { name: "查看全部项目", exact: true }),
    ).toHaveAttribute("href", "/projects");

    const stack = page.locator('section[aria-labelledby="stack-title"]');
    await expect(stack.locator("h3")).toHaveText([
      "语言",
      "前端",
      "后端",
      "数据库",
      "工具",
      "CS 基础",
    ]);
    await expect(stack).toContainText("Spring Boot");
    await expect(stack).toContainText("PostgreSQL");
    await expect(stack).toContainText("Docker");

    const notes = page.locator('section[aria-labelledby="notes-home-title"]');
    await expect(notes.locator("article")).toHaveCount(3);
    await expect(
      page.getByRole("heading", { name: "最近写下的技术笔记。" }),
    ).toBeVisible();

    const essays = page.locator('section[aria-labelledby="essays-home-title"]');
    await expect(essays.locator("article")).toHaveCount(3);
    await expect(
      page.getByRole("heading", { name: "写代码之外 也写一点生活" }),
    ).toBeVisible();

    await expect(page.getByRole("link", { name: "关于我" })).toBeVisible();
  });

  test("首页四组内容有加载、空、错误与重试状态", async ({ page }) => {
    await page.goto("/?state=loading", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="loading"]')).toHaveCount(4);

    await page.goto("/?state=empty", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="empty"]')).toHaveCount(4, {
      timeout: 5000,
    });

    await page.goto("/?state=error", { waitUntil: "networkidle" });
    await expect(page.getByRole("alert")).toHaveCount(4, { timeout: 5000 });
    await page.getByRole("button", { name: "重新加载", exact: true }).first().click();
    await expect(page.locator("main article")).toHaveCount(9, { timeout: 6000 });
  });
});

test.describe("项目", () => {
  test("项目列表包含 8 个项目，并可筛选到网上通讯录项目", async ({ page }) => {
    await gotoAndSettle(page, "/projects");
    await expectProjectsLoaded(page);
    const main = page.locator("main");
    await expect(main).toContainText("8 个项目 / 共 8 个");
    const cards = main.locator("article");
    await expect(cards.first().locator("h2")).toHaveText("南昌大学图书馆抢座系统");
    await expect(cards.first()).toContainText("本地 Windows 桌面工具");
    await expect(cards.nth(1).locator("h2")).toHaveText("网上通讯录管理系统");
    await expect(cards.nth(1)).toContainText("Java Web 课程的团队项目");

    const filters = main.getByRole("group", { name: "按标签筛选项目" });
    await filters.getByRole("button", { name: "Java Web", exact: true }).click();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText("网上通讯录管理系统");
    await expect(main).toContainText("1 个项目 / 共 8 个");
    await filters.getByRole("button", { name: "全部", exact: true }).click();
    await expect(cards).toHaveCount(8);
    await expect(cards.nth(2)).toContainText("校园二手交易平台");
  });

  test("项目列表支持加载、空、错误与重试状态", async ({ page }) => {
    await page.goto("/projects?state=loading", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="loading"]')).toHaveCount(1);
    await page.goto("/projects?state=empty", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="empty"]')).toHaveCount(1, {
      timeout: 5000,
    });
    await page.goto("/projects?state=error", { waitUntil: "networkidle" });
    await expect(page.getByRole("alert")).toHaveCount(1, { timeout: 5000 });
    await page.getByRole("button", { name: "重新加载", exact: true }).click();
    await expect(page.locator("main article")).toHaveCount(8, { timeout: 6000 });
  });

  test("真实项目详情页包含本人职责、代码、仓库与 PR 链接", async ({ page }) => {
    await gotoAndSettle(page, PROJECT_PATH);
    await expect(
      page.getByRole("heading", { level: 1, name: "网上通讯录管理系统" }),
    ).toBeVisible();
    const main = page.locator("main");
    await expect(main).toContainText("学生本人资料模块");
    await expect(main).toContainText("Java Web 课程大作业");
    await expect(main).toContainText("GET/PUT /students/me/contact");
    await expect(main).toContainText("MockMvc");
    await expect(main).toContainText("StudentController.java");
    await expect(main).toContainText('@GetMapping("/me/contact")');
    await expect(main.getByRole("link", { name: /GitHub 仓库/ })).toHaveAttribute(
      "href",
      "https://github.com/tigerordragon/WangShangTongXunLu",
    );
    await expect(main.getByRole("link", { name: /我的 PR/ })).toHaveAttribute(
      "href",
      "https://github.com/tigerordragon/WangShangTongXunLu/pull/10",
    );
    for (const name of ["GitHub 仓库", "我的 PR"]) {
      const link = main.getByRole("link", { name: new RegExp(name) });
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noreferrer");
    }

    const cover = main.locator('img[src="/images/projects/online-address-book.svg"]');
    await expect(cover).toHaveCount(1);
    await expect(cover).toHaveAttribute("alt", /网上通讯录管理系统封面示意图/);
    await expect(main).not.toContainText("在线演示");
    await expect(main).not.toContainText("example.com");
    await expect(main.getByRole("link", { name: /返回项目列表/ })).toHaveAttribute(
      "href",
      "/projects",
    );
    await expect(main.getByText("上一个项目", { exact: true })).toHaveCount(1);
    await expect(main.getByText("下一个项目", { exact: true })).toHaveCount(1);
    await expect(main).toContainText("南昌大学图书馆抢座系统");
    await expect(main).toContainText("校园二手交易平台");
  });

  test("ncu-libseat 项目详情展示真实开源信息、截图与发行版链接", async ({
    page,
  }) => {
    await gotoAndSettle(page, NCU_LIBSEAT_PATH);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /^南昌大学\s*图书馆抢座系统$/,
      }),
    ).toBeVisible();
    const main = page.locator("main");
    await expect(main).toContainText("本地 Windows 桌面工具");
    await expect(main).toContainText("prereserve.save");
    await expect(main).toContainText("40006");
    await expect(main).toContainText("WebSocket");
    await expect(main).toContainText("Windows UI Automation");
    await expect(main).toContainText("bot.py");

    const cover = main.locator('img[src="/images/projects/ncu-libseat.png"]');
    await expect(cover).toHaveCount(1);
    await expect(cover).toHaveAttribute("alt", /南昌大学图书馆抢座系统/);
    await expect(main).toContainText("真实主界面截图");

    await expect(main.getByRole("link", { name: /GitHub 仓库/ })).toHaveAttribute(
      "href",
      "https://github.com/Tribull-Lee/ncu-libseat",
    );
    await expect(
      main.getByRole("link", { name: /下载 Windows 版/ }),
    ).toHaveAttribute(
      "href",
      "https://github.com/Tribull-Lee/ncu-libseat/releases/latest",
    );
    for (const name of ["GitHub 仓库", "下载 Windows 版"]) {
      const link = main.getByRole("link", { name: new RegExp(name) });
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noreferrer");
    }

    await expect(main.getByText("上一个项目", { exact: true })).toHaveCount(0);
    await expect(main.getByText("下一个项目", { exact: true })).toHaveCount(1);
    await expect(main).toContainText("网上通讯录管理系统");
  });
});

test.describe("技术笔记与随笔", () => {
  test("技术笔记按日期倒序，具备列表状态与 Markdown 详情", async ({ page }) => {
    await gotoAndSettle(page, "/notes");
    await expectNotesLoaded(page);
    await expect(page.locator("main article h2")).toHaveText(NOTE_TITLES_BY_DATE);

    await gotoAndSettle(page, "/notes/react-rerender-notes");
    await expect(page.locator("h1")).toHaveText(NOTE_TITLES_BY_DATE[0]);
    const article = page.locator("article");
    await expect(article.locator("blockquote")).toHaveCount(1);
    await expect(article.locator("pre code")).not.toHaveCount(0);
    await expect(article.locator("table")).toHaveCount(1);
    await expect(article.locator("img").first()).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "笔记导航" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /返回笔记列表/ })).toHaveAttribute(
      "href",
      "/notes",
    );

    await page.goto("/notes/does-not-exist", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("这篇笔记暂时没有找到。");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
  });

  test("技术笔记列表支持加载、空、错误与重试状态", async ({ page }) => {
    await page.goto("/notes?state=loading", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="loading"]')).toHaveCount(1);
    await page.goto("/notes?state=empty", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="empty"]')).toHaveCount(1, {
      timeout: 5000,
    });
    await page.goto("/notes?state=error", { waitUntil: "networkidle" });
    await expect(page.getByRole("alert")).toHaveCount(1, { timeout: 5000 });
    await page.getByRole("button", { name: "重新加载", exact: true }).click();
    await expect(page.locator("main article")).toHaveCount(4, { timeout: 6000 });
  });

  test("随笔按日期倒序，详情与无效地址可正常到达", async ({ page }) => {
    await gotoAndSettle(page, "/essays");
    await expect(page.locator("main article")).toHaveCount(3, { timeout: 6000 });
    await expect(page.locator("main article h2")).toHaveText(ESSAY_TITLES_BY_DATE);

    await gotoAndSettle(page, "/essays/library-window");
    await expect(page.locator("h1")).toHaveText(ESSAY_TITLES_BY_DATE[0]);
    await expect(
      page.getByRole("navigation", { name: "随笔导航" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /返回随笔列表/ })).toHaveAttribute(
      "href",
      "/essays",
    );

    await page.goto("/essays/does-not-exist", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText("这篇随笔暂时没有找到。");
  });
});

test.describe("关于与简历", () => {
  test("关于页包含六组技能、7 条时间线、5 条真实奖项与简历下载入口", async ({
    page,
  }) => {
    await gotoAndSettle(page, "/about");
    await expect(page.locator('[data-state="loading"]')).toHaveCount(0, {
      timeout: 6000,
    });
    const main = page.locator("main");
    await expect(main.getByRole("heading", { level: 2 })).toHaveText([
      "把原理放进作品 把过程写进笔记",
      "教育背景。",
      "正在使用的技能栈。",
      "一路提交，持续更新。",
      "奖项与荣誉。",
    ]);
    await expect(main).toContainText("核心课程");
    await expect(main).toContainText("数据结构与算法");

    const skills = main.locator('section[aria-labelledby="skills-title"]');
    await expect(skills.locator("h3")).toHaveText([
      "语言",
      "前端",
      "后端",
      "数据库",
      "工具",
      "CS 基础",
    ]);
    await expect(skills).toContainText("Spring Boot");
    await expect(skills).toContainText("MySQL");

    const timeline = main.locator('ol[aria-label="经历时间线列表"]');
    await expect(timeline.locator(":scope > li")).toHaveCount(7);
    await expect(timeline.locator("h3")).toHaveText([
      "课程资料问答助手",
      "校园二手交易平台",
      "课程知识图谱",
      "轻量博客系统",
      "迷你 HTTP 服务器",
      "贵州德江暑期支教",
      "南昌大学 · 计算机科学与技术",
    ]);

    const awards = main.locator('section[aria-labelledby="awards-title"]');
    await expect(awards.locator("h3")).toHaveText([
      "蓝桥杯 Python 程序设计全国三等奖",
      "优秀学生干部",
      "优秀班级",
      "优秀寝室",
      "校级优秀实践队员",
    ]);
    await expect(awards).toContainText("2026.06");
    await expect(awards).toContainText("连续四年");
    await expect(awards).toContainText("连续多年");
    await expect(main.getByText("占位", { exact: true })).toHaveCount(0);

    const resumeLink = page.getByRole("link", { name: "下载简历" });
    await expect(resumeLink).toBeVisible({ timeout: 5000 });
    await expect(resumeLink).toHaveAttribute("href", "/resume.pdf");
    await expect(resumeLink).toHaveAttribute("download", "");
  });

  test("关于页四组内容列表有加载、空、错误与重试状态", async ({ page }) => {
    await page.goto("/about?state=loading", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="loading"]')).toHaveCount(4);
    await page.goto("/about?state=empty", { waitUntil: "networkidle" });
    await expect(page.locator('[data-state="empty"]')).toHaveCount(4, {
      timeout: 5000,
    });
    await page.goto("/about?state=error", { waitUntil: "networkidle" });
    await expect(page.getByRole("alert")).toHaveCount(4, { timeout: 5000 });
    await page.getByRole("button", { name: "重新加载", exact: true }).first().click();
    await expect(page.getByText("Java", { exact: true }).first()).toBeVisible({
      timeout: 6000,
    });
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator('[data-state="loading"]')).toHaveCount(0);
  });

  test("public/resume.pdf 可下载，非 PDF 响应时回退为准备中", async ({ page }) => {
    await gotoAndSettle(page, "/about");
    const resumeLink = page.getByRole("link", { name: "下载简历" });
    await expect(resumeLink).toBeVisible({ timeout: 5000 });

    const downloadPromise = page.waitForEvent("download");
    await resumeLink.click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("resume.pdf");

    await page.route("**/resume.pdf", async (route) => {
      await route.fulfill({
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
        body: "<!doctype html><title>SPA fallback</title>",
      });
    });
    await gotoAndSettle(page, "/about");
    const resumeButton = page.getByRole("button", {
      name: "简历准备中",
      exact: true,
    });
    await expect(resumeButton).toBeVisible({ timeout: 5000 });
    await expect(resumeButton).toBeDisabled();
    await expect(page.locator("main")).toContainText("PDF 简历尚未提供");
  });
});
