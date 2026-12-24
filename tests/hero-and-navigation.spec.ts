import { test, expect } from "./fixtures";
import { gotoAndSettle } from "./helpers";

const normalizeTiming = (value: string) => value.replace(/\s+/g, "");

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

test.describe("首屏海报", () => {
  test("桌面端保持海报构图、TANG SONG YUAN 层次与新的中文文案", async ({ page }) => {
    await gotoAndSettle(page, "/");
    await page.waitForTimeout(3000);

    const hero = page.locator("section.hero-poster");
    await expect(hero).toBeVisible();
    const heroBox = await hero.boundingBox();
    expect(heroBox).not.toBeNull();
    expect(heroBox!.x).toBeCloseTo(0, 0);
    expect(heroBox!.y).toBeCloseTo(0, 0);
    expect(heroBox!.width).toBeCloseTo(1440, 0);
    expect(heroBox!.height).toBeCloseTo(1000, 0);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(
      "唐宋元，南昌大学计算机科学与技术专业本科，全栈开发 / 算法与系统",
    );
    expect(await page.title()).toBe("唐宋元｜计算机科学与技术 · 2027 届");
    expect(await page.locator("html").getAttribute("lang")).toBe("zh-CN");

    const bodyText = await page.locator("body").innerText();
    for (const phrase of BANNED_COPY) {
      expect(bodyText.toLowerCase()).not.toContain(phrase.toLowerCase());
    }
    expect(bodyText).not.toMatch(/\bMa\b/);

    const layers = await page.evaluate(() => {
      const heroElement = document.querySelector<HTMLElement>(".hero-poster")!;
      const bg = heroElement.querySelector<HTMLImageElement>('img[alt=""]')!;
      const portrait = heroElement.querySelector<HTMLImageElement>(
        'img[alt^="唐宋元"]',
      )!;
      const wordLine = heroElement.querySelector<HTMLElement>(
        ".hero-word-line.anim-word-line",
      )!;
      const rule = heroElement.querySelector<HTMLElement>(".anim-line")!;
      const caption = heroElement.querySelector<HTMLElement>(
        ".anim-fade-up.whitespace-nowrap",
      )!.parentElement!;
      const header = document.querySelector<HTMLElement>("header.theme-dark")!;
      const ruleStyle = getComputedStyle(rule);
      const heroStyle = getComputedStyle(heroElement);
      return {
        overflow: heroStyle.overflow,
        heroBackground: heroStyle.backgroundColor,
        bgZ: getComputedStyle(bg).zIndex,
        wordZ: getComputedStyle(wordLine.parentElement!).zIndex,
        ruleZ: getComputedStyle(rule).zIndex,
        portraitZ: getComputedStyle(portrait).zIndex,
        headerZ: getComputedStyle(header).zIndex,
        captionZ: getComputedStyle(caption).zIndex,
        bgFit: getComputedStyle(bg).objectFit,
        portraitFit: getComputedStyle(portrait).objectFit,
        portraitPointerEvents: getComputedStyle(portrait).pointerEvents,
        ruleHeight: rule.getBoundingClientRect().height,
        ruleBackground: ruleStyle.backgroundColor,
        headerColor: getComputedStyle(header).color,
        bgSrc: bg.getAttribute("src"),
        bgAlt: bg.alt,
        bgNaturalWidth: bg.naturalWidth,
        portraitSrc: portrait.getAttribute("src"),
        portraitAlt: portrait.alt,
        portraitNaturalWidth: portrait.naturalWidth,
        portraitNaturalHeight: portrait.naturalHeight,
        wordText: wordLine.textContent,
        wordFontSize: parseFloat(getComputedStyle(wordLine).fontSize),
      };
    });

    expect(layers.overflow).toBe("hidden");
    expect(layers.heroBackground).toBe("rgb(152, 152, 156)");
    expect(layers.bgZ).toBe("auto");
    expect(layers.wordZ).toBe("10");
    expect(layers.ruleZ).toBe("10");
    expect(layers.portraitZ).toBe("20");
    expect(layers.headerZ).toBe("30");
    expect(layers.captionZ).toBe("30");
    expect(layers.bgFit).toBe("cover");
    expect(layers.portraitFit).toBe("cover");
    expect(layers.portraitPointerEvents).toBe("none");
    expect(layers.bgSrc).toBe("/images/hero-background.webp");
    expect(layers.bgAlt).toBe("");
    expect(layers.bgNaturalWidth).toBeGreaterThan(0);
    expect(layers.portraitSrc).toBe("/portrait.webp");
    expect(layers.portraitAlt).toContain("唐宋元的透明底人像");
    expect(layers.portraitNaturalWidth).toBe(3840);
    expect(layers.portraitNaturalHeight).toBe(2160);
    expect(layers.ruleHeight).toBe(1);
    expect(layers.ruleBackground).toBe("rgb(255, 255, 255)");
    expect(layers.headerColor).toBe("rgb(255, 255, 255)");
    expect(layers.wordText).toBe("TANG SONG YUAN");
    expect(layers.wordFontSize).toBeGreaterThan(160);
    expect(layers.wordFontSize).toBeLessThan(190);

    // TANG SONG YUAN 居中铺开，中间被人像覆盖，左右两端仍露出。
    const wordLine = await hero.locator(".hero-word-line").evaluate((element) => {
      const box = element.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(element);
      const rect = range.getBoundingClientRect();
      return { x: rect.x, y: box.y, width: rect.width, height: box.height };
    });
    expect(wordLine.x).toBeGreaterThan(8);
    expect(wordLine.x).toBeLessThan(25);
    expect(wordLine.x + wordLine.width).toBeGreaterThan(1415);
    expect(wordLine.x + wordLine.width).toBeLessThan(1432);
    expect(Math.abs(wordLine.x + wordLine.width / 2 - 720)).toBeLessThan(2);
    expect(wordLine.y).toBeGreaterThan(150);
    expect(wordLine.y).toBeLessThan(200);
    expect(wordLine.height).toBeGreaterThan(120);

    // 左上品牌与等宽元信息、右上年份 / 导航 / 社交两组竖排链接。
    const header = page.locator("header.theme-dark");
    await expect(header.getByRole("link", { name: /唐宋元/ }).first()).toBeVisible();
    await expect(header.getByText("TANG SONGYUAN", { exact: true })).toBeVisible();
    await expect(header.getByText("~/home", { exact: false })).toBeVisible();
    await expect(header.getByText("status: open to work", { exact: true })).toBeVisible();
    await expect(header.getByText("2026", { exact: true })).toBeVisible();

    const nav = header.locator('nav[aria-label="首屏导航"]');
    const socialNav = header.locator('nav[aria-label="社交链接"]');
    expect(await nav.locator("a").allTextContents()).toEqual([
      "关于",
      "项目",
      "笔记",
      "随笔",
    ]);
    expect(
      await nav.locator("a").evaluateAll((links) =>
        links.map((link) => link.getAttribute("href")),
      ),
    ).toEqual(["/about", "/projects", "/notes", "/essays"]);
    const socials = await socialNav.locator("li > a").evaluateAll((links) =>
      links.map((link) => ({
        text: link.textContent ?? "",
        href: link.getAttribute("href"),
        target: link.getAttribute("target"),
        rel: link.getAttribute("rel"),
      })),
    );
    expect(socials.map((social) => social.href)).toEqual([
      "https://github.com/Tribull-Lee?tab=repositories",
      "https://leetcode.cn/u/tribulllee/",
    ]);
    expect(socials[0].text).toContain("GitHub");
    expect(socials[1].text).toContain("leetcode");
    expect(socials[0].target).toBe("_blank");
    expect(socials[1].target).toBe("_blank");
    expect(socials[0].rel).toContain("noreferrer");
    const socialOrder = await socialNav
      .locator("li > a, li > button")
      .evaluateAll((elements) =>
        elements.map((element) => ({
          tag: element.tagName,
          text: element.textContent?.trim() ?? "",
          popup: element.getAttribute("aria-haspopup"),
        })),
      );
    expect(socialOrder.map((item) => item.text)).toEqual([
      "GitHub（在新窗口打开）",
      "邮箱",
      "leetcode（在新窗口打开）",
    ]);
    expect(socialOrder[1]).toMatchObject({ tag: "BUTTON", popup: "dialog" });

    const brandText = await header.locator("a").first().innerText();
    expect(brandText).toContain("TANG SONGYUAN");
    expect(brandText).toContain("~/home");
    expect(brandText).toContain("$ whoami");

    const headerLayout = await header.evaluate((element) => {
      const cluster = element.querySelector<HTMLElement>(":scope > div:last-child")!;
      const brandLink = element.querySelector<HTMLElement>("a")!;
      const navList = element.querySelector<HTMLElement>("nav ul")!;
      return {
        clusterDisplay: getComputedStyle(cluster).display,
        brandSize: getComputedStyle(brandLink).fontSize,
        brandTracking: getComputedStyle(brandLink).letterSpacing,
        navGap: getComputedStyle(navList).rowGap,
        navFontSize: getComputedStyle(navList).fontSize,
        navLineHeight: getComputedStyle(navList).lineHeight,
        position: getComputedStyle(element).position,
        zIndex: getComputedStyle(element).zIndex,
        brandLeft: brandLink.getBoundingClientRect().left,
        brandTop: brandLink.getBoundingClientRect().top,
      };
    });
    expect(headerLayout.clusterDisplay).toBe("flex");
    expect(headerLayout.position).toBe("absolute");
    expect(headerLayout.zIndex).toBe("30");
    expect(headerLayout.navGap).toBe("2px");
    expect(headerLayout.navFontSize).toBe("14px");
    expect(headerLayout.navLineHeight).toBe("24px");
    expect(headerLayout.brandLeft).toBeCloseTo(40, 0);
    expect(headerLayout.brandTop).toBeCloseTo(32, 0);

    // 细线、底部三行 / 两行文案。
    const rule = await hero.locator(".anim-line").boundingBox();
    expect(rule).not.toBeNull();
    expect(rule!.x).toBeCloseTo(40, 0);
    expect(rule!.width).toBeCloseTo(1360, 0);
    expect(rule!.height).toBe(1);
    expect(rule!.y + rule!.height).toBeCloseTo(1000 - 112, 0);

    const captionBlocks = hero.locator(".anim-fade-up.whitespace-nowrap");
    await expect(captionBlocks).toHaveCount(2);
    expect(await captionBlocks.nth(0).locator("p").allTextContents()).toEqual([
      "计算机科学与技术",
      "南昌大学 · 本科",
      "全栈开发 / 算法与系统",
    ]);
    expect(await captionBlocks.nth(1).locator("p").allTextContents()).toEqual([
      "Code is craft.",
      "唐宋元的开发者主页",
    ]);
    const captionStyle = await captionBlocks.nth(0).evaluate((element) => {
      const style = getComputedStyle(element);
      const parent = element.parentElement!;
      return {
        color: style.color,
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        textAlign: getComputedStyle(element.nextElementSibling!).textAlign,
        parentLeft: parent.getBoundingClientRect().left,
        parentBottom: parent.getBoundingClientRect().bottom,
        paddingLeft: getComputedStyle(parent).paddingLeft,
        paddingBottom: getComputedStyle(parent).paddingBottom,
      };
    });
    expect(captionStyle.color).toBe("rgb(255, 255, 255)");
    expect(captionStyle.fontSize).toBe("14px");
    expect(captionStyle.lineHeight).toBe("22.75px");
    expect(captionStyle.textAlign).toBe("right");
    expect(captionStyle.paddingLeft).toBe("40px");
    expect(captionStyle.paddingBottom).toBe("32px");
    expect(captionStyle.parentBottom).toBeCloseTo(1000, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440);

    // 首屏下方的五个模块：3 个精选项目、技术栈、最新笔记、最新随笔、关于 / 联系入口。
    await expect(
      page.getByRole("heading", { name: "用代码，把想法做成可用的东西。" }),
    ).toBeVisible();
    const featuredSection = page.locator('section[aria-labelledby="featured-title"]');
    await expect(featuredSection.locator("article")).toHaveCount(3, {
      timeout: 6_000,
    });
    const stackSection = page.locator('section[aria-labelledby="stack-title"]');
    await expect(stackSection.locator("h3")).toHaveCount(6, { timeout: 6_000 });
    const notesSection = page.locator('section[aria-labelledby="notes-home-title"]');
    await expect(notesSection.locator("article")).toHaveCount(3, {
      timeout: 6_000,
    });
    await expect(
      page.getByRole("heading", { name: "最近写下的技术笔记。" }),
    ).toBeVisible();
    const essaysSection = page.locator('section[aria-labelledby="essays-home-title"]');
    await expect(essaysSection.locator("article")).toHaveCount(3, {
      timeout: 6_000,
    });
    await expect(
      page.getByRole("heading", { name: "写代码之外 也写一点生活" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "关于我" })).toBeVisible();
  });

  test("点击邮箱入口显示个人邮箱弹窗并正确关闭", async ({ page }) => {
    await gotoAndSettle(page, "/");
    await page.waitForTimeout(2500);

    const heroEmail = page
      .locator('header.theme-dark nav[aria-label="社交链接"]')
      .getByRole("button", { name: "邮箱", exact: true });
    await heroEmail.click();

    const dialog = page.getByRole("dialog", { name: "我的邮箱" });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "3011261464@qq.com", exact: true }),
    ).toHaveAttribute("href", "mailto:3011261464@qq.com");
    await expect(dialog).toContainText("点击地址可通过系统邮件应用写邮件");
    await expect(dialog).toContainText("选中复制");

    await dialog.getByRole("button", { name: "关闭邮箱弹窗" }).click();
    await expect(dialog).toBeHidden();
    await expect(heroEmail).toBeFocused();

    const footerEmail = page
      .getByRole("navigation", { name: "页脚社交链接" })
      .getByRole("button", { name: "邮箱", exact: true });
    await footerEmail.scrollIntoViewIfNeeded();
    await footerEmail.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("3011261464@qq.com");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(footerEmail).toBeFocused();
  });

  test("移动端首屏保留海报感，人像居中且 TANG SONG YUAN 自适应缩放", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoAndSettle(page, "/");
    await page.waitForTimeout(2800);

    const hero = page.locator("section.hero-poster");
    const heroBox = await hero.boundingBox();
    expect(heroBox!.width).toBeCloseTo(390, 0);
    expect(heroBox!.height).toBeCloseTo(844, 0);

    const wordLine = hero.locator(".hero-word-line");
    await expect(wordLine).toHaveCount(1);
    await expect(wordLine).toBeVisible();
    await expect(wordLine).toHaveText("TANG SONG YUAN");
    const wordFontSize = await wordLine.evaluate((element) =>
      parseFloat(getComputedStyle(element).fontSize),
    );
    expect(wordFontSize).toBeGreaterThan(40);
    expect(wordFontSize).toBeLessThan(50);
    const wordBox = await wordLine.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(element);
      const rect = range.getBoundingClientRect();
      return { x: rect.x, y: box.y, width: rect.width, height: rect.height };
    });
    expect(wordBox.x).toBeGreaterThan(8);
    expect(wordBox.x + wordBox.width).toBeLessThan(382);
    expect(wordBox.width).toBeGreaterThan(340);
    expect(wordBox.y).toBeGreaterThan(125);
    expect(wordBox.y).toBeLessThan(150);
    expect(Math.abs(wordBox.x + wordBox.width / 2 - 195)).toBeLessThan(2);

    expect(
      await page
        .locator("header.theme-dark > div.hidden")
        .evaluate((element) => getComputedStyle(element).display),
    ).toBe("none");

    const trigger = page.locator('button[aria-controls="mobile-menu"]');
    await expect(trigger).toBeVisible();
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox!.width).toBe(40);
    expect(triggerBox!.height).toBe(40);
    expect(triggerBox!.x).toBeCloseTo(334, 0);
    expect(triggerBox!.y).toBeCloseTo(16, 0);
    const bars = await trigger.locator(":scope > span").evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const lines = [...element.children].map((child) => {
        const box = child.getBoundingClientRect();
        return { width: box.width, height: box.height, top: box.top };
      });
      return { width: rect.width, height: rect.height, lines };
    });
    expect(bars.width).toBeCloseTo(24, 0);
    expect(bars.height).toBeCloseTo(16, 0);
    expect(
      bars.lines.every(
        (line) =>
          Math.abs(line.width - 24) < 0.1 && Math.abs(line.height - 1.5) < 0.1,
      ),
    ).toBe(true);
    expect(bars.lines.map((line) => Math.round(line.top))).toEqual([28, 35, 42]);

    const layerZ = await page.evaluate(() => {
      const heroElement = document.querySelector<HTMLElement>(".hero-poster")!;
      return {
        word: getComputedStyle(
          heroElement.querySelector<HTMLElement>(".hero-word-line")!.parentElement!,
        ).zIndex,
        portrait: getComputedStyle(
          heroElement.querySelector<HTMLElement>('img[alt^="唐宋元"]')!,
        ).zIndex,
        header: getComputedStyle(
          document.querySelector<HTMLElement>("header.theme-dark")!,
        ).zIndex,
        caption: getComputedStyle(
          heroElement.querySelector<HTMLElement>(
            ".anim-fade-up.whitespace-nowrap",
          )!.parentElement!,
        ).zIndex,
      };
    });
    expect(layerZ).toEqual({ word: "10", portrait: "20", header: "30", caption: "30" });

    const blocks = hero.locator(".anim-fade-up.whitespace-nowrap");
    await expect(blocks.nth(0)).toHaveText(
      /计算机科学与技术\s*南昌大学 · 本科\s*全栈开发 \/ 算法与系统/,
    );
    await expect(blocks.nth(1)).toHaveText(/Code is craft\.\s*唐宋元的开发者主页/);
    const geometry = await hero.evaluate((element) => {
      const rule = element.querySelector<HTMLElement>(".anim-line")!.getBoundingClientRect();
      const left = element.querySelectorAll<HTMLElement>(
        ".anim-fade-up.whitespace-nowrap",
      )[0];
      const right = left.nextElementSibling!;
      const copy = getComputedStyle(left);
      const parent = left.parentElement!;
      return {
        ruleX: rule.x,
        ruleWidth: rule.width,
        ruleBottom: rule.bottom,
        leftX: left.getBoundingClientRect().x,
        rightRight: right.getBoundingClientRect().right,
        copySize: copy.fontSize,
        copyLineHeight: copy.lineHeight,
        paddingLeft: getComputedStyle(parent).paddingLeft,
        paddingBottom: getComputedStyle(parent).paddingBottom,
      };
    });
    expect(geometry.ruleX).toBeCloseTo(24, 0);
    expect(geometry.ruleWidth).toBeCloseTo(342, 0);
    expect(geometry.ruleBottom).toBeCloseTo(844 - 88, 0);
    expect(geometry.leftX).toBeCloseTo(24, 0);
    expect(geometry.rightRight).toBeCloseTo(390 - 24, 0);
    expect(geometry.copySize).toBe("12px");
    expect(geometry.copyLineHeight).toBe("19.5px");
    expect(geometry.paddingLeft).toBe("24px");
    expect(geometry.paddingBottom).toBe("20px");
    await expect(
      page.locator("header.theme-dark").getByText("TANG SONGYUAN", { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator("header.theme-dark").getByText("~/home", { exact: false }),
    ).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test("首屏入场动画的时长、延迟与缓动正确", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".hero-poster");
    const animations = await page.evaluate(() => {
      const read = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector);
        if (!element) return null;
        const style = getComputedStyle(element);
        return {
          name: style.animationName,
          duration: style.animationDuration,
          delay: style.animationDelay,
          easing: style.animationTimingFunction,
          fill: style.animationFillMode,
        };
      };
      return {
        background: read(".hero-poster img.anim-fade-in"),
        portrait: read(".hero-poster img.anim-rise-in"),
        wordLine: read(".hero-word-line.anim-word-line"),
        rule: read(".hero-poster .anim-line"),
        brand: read("header.theme-dark > div:first-child"),
        navFirst: read('nav[aria-label="首屏导航"] li:nth-child(1)'),
        navSecond: read('nav[aria-label="首屏导航"] li:nth-child(2)'),
        navThird: read('nav[aria-label="首屏导航"] li:nth-child(3)'),
        navFourth: read('nav[aria-label="首屏导航"] li:nth-child(4)'),
        footerLeft: read(".hero-poster .anim-fade-up.whitespace-nowrap"),
        footerRight: read(
          ".hero-poster .anim-fade-up.whitespace-nowrap + .anim-fade-up.whitespace-nowrap",
        ),
      };
    });

    expect(animations.background).toMatchObject({
      name: "fade-in",
      duration: "1.2s",
      delay: "0s",
      easing: "ease-out",
      fill: "both",
    });
    expect(animations.portrait).toMatchObject({
      name: "rise-in",
      duration: "1.4s",
      delay: "0.3s",
      fill: "both",
    });
    expect(normalizeTiming(animations.portrait!.easing)).toBe(
      "cubic-bezier(0.22,1,0.36,1)",
    );
    expect(animations.wordLine).toMatchObject({
      name: "word-reveal",
      duration: "1.3s",
      delay: "0.24s",
      fill: "both",
    });
    expect(normalizeTiming(animations.wordLine!.easing)).toBe(
      "cubic-bezier(0.22,1,0.36,1)",
    );
    expect(animations.rule).toMatchObject({
      name: "line-grow",
      duration: "1.1s",
      delay: "1.2s",
      fill: "both",
    });
    expect(normalizeTiming(animations.rule!.easing)).toBe(
      "cubic-bezier(0.76,0,0.24,1)",
    );
    expect(animations.brand).toMatchObject({ name: "fade-up", delay: "0.8s" });
    expect(animations.navFirst!.delay).toBe("1s");
    expect(animations.navSecond!.delay).toBe("1.08s");
    expect(animations.navThird!.delay).toBe("1.16s");
    expect(animations.navFourth!.delay).toBe("1.24s");
    expect(animations.footerLeft).toMatchObject({ name: "fade-up", delay: "1.4s" });
    expect(animations.footerRight).toMatchObject({ name: "fade-up", delay: "1.55s" });
    expect(normalizeTiming(animations.navFirst!.easing)).toBe(
      "cubic-bezier(0.22,1,0.36,1)",
    );
  });
});

test.describe("640px 断点与移动端抽屉", () => {
  test("639px 使用移动布局，640px 切换为桌面布局", async ({ page }) => {
    await page.setViewportSize({ width: 639, height: 800 });
    await gotoAndSettle(page, "/");
    await page.waitForTimeout(500);
    const trigger = page.locator('button[aria-controls="mobile-menu"]');
    await expect(trigger).toBeVisible();
    await expect(page.locator(".hero-word-line")).toHaveCount(1);
    await expect(page.locator(".hero-word-line")).toBeVisible();
    expect(
      await page
        .locator("header.theme-dark > div.hidden")
        .evaluate((element) => getComputedStyle(element).display),
    ).toBe("none");

    await page.setViewportSize({ width: 640, height: 800 });
    await page.waitForTimeout(200);
    await expect(trigger).toBeHidden();
    expect(
      await page
        .locator("header.theme-dark > div.hidden")
        .evaluate((element) => getComputedStyle(element).display),
    ).toBe("flex");
    await expect(page.locator(".hero-word-line")).toBeVisible();
    await expect(page.locator('nav[aria-label="首屏导航"]')).toBeVisible();
  });

  test("抽屉的焦点陷阱、滚动锁定与所有关闭方式", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoAndSettle(page, "/about");
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollTo(0, 700));
    const trigger = page.locator('button[aria-controls="mobile-menu"]');
    const panel = page.locator("#mobile-menu");
    const closeButton = panel.locator('button[aria-label="关闭菜单"]');
    const backdrop = page.locator('[data-testid="mobile-backdrop"]');

    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("hidden");
    await expect
      .poll(() =>
        page.evaluate(() => Boolean(document.querySelector("main")?.closest("[inert]"))),
      )
      .toBe(true);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute("aria-label")))
      .toBe("关闭菜单");
    await expect
      .poll(() =>
        page.evaluate(() => Boolean(document.activeElement?.closest("#mobile-menu"))),
      )
      .toBe(true);
    await page.waitForTimeout(750);

    const openState = await page.evaluate(() => {
      const element = document.querySelector<HTMLElement>("#mobile-menu")!;
      const style = getComputedStyle(element);
      const labels = [...element.querySelectorAll<HTMLElement>("p[id^='mobile-']")];
      const navLinks = [
        ...element.querySelectorAll<HTMLElement>(
          'nav[aria-labelledby="mobile-site-index-label"] a',
        ),
      ];
      const socialLinks = [
        ...element.querySelectorAll<HTMLElement>(
          'ul[aria-labelledby="mobile-find-me-label"] > li > a, ul[aria-labelledby="mobile-find-me-label"] > li > button',
        ),
      ];
      return {
        transform: style.transform,
        gap: style.gap,
        display: style.display,
        backdropOpacity: getComputedStyle(
          document.querySelector<HTMLElement>('[data-testid="mobile-backdrop"]')!,
        ).opacity,
        labelText: labels.map((label) => label.textContent),
        labelDelays: labels.map((label) => getComputedStyle(label).transitionDelay),
        navDelays: navLinks.map((link) => getComputedStyle(link).transitionDelay),
        navText: navLinks.map((link) => link.textContent),
        socialDelays: socialLinks.map((link) => getComputedStyle(link).transitionDelay),
        socialText: socialLinks.map((link) => link.textContent),
        navFontSizes: navLinks.map((link) => getComputedStyle(link).fontSize),
        socialFontSizes: socialLinks.map((link) => getComputedStyle(link).fontSize),
        transitions: [...labels, ...navLinks, ...socialLinks].map(
          (element) => getComputedStyle(element).transitionDuration,
        ),
      };
    });
    expect(openState.transform).toBe("matrix(1, 0, 0, 1, 0, 0)");
    expect(openState.gap).toBe("40px");
    expect(openState.display).toBe("flex");
    expect(openState.backdropOpacity).toBe("1");
    expect(openState.labelText).toEqual(["站内索引", "关注我"]);
    expect(openState.labelDelays).toEqual(["0.25s", "0.7s"]);
    expect(openState.navDelays).toEqual([
      "0.3s",
      "0.38s",
      "0.46s",
      "0.54s",
    ]);
    expect(openState.navText).toEqual(["关于", "项目", "笔记", "随笔"]);
    expect(openState.socialDelays).toEqual(["0.76s", "0.82s", "0.88s"]);
    expect(openState.navFontSizes.every((size) => size === "36px")).toBe(true);
    expect(openState.socialFontSizes.every((size) => size === "14px")).toBe(true);
    expect(openState.socialText.map((text) => text ?? "")).toEqual([
      expect.stringContaining("GitHub"),
      expect.stringContaining("邮箱"),
      expect.stringContaining("leetcode"),
    ]);
    expect(openState.transitions.every((duration) => duration === "0.6s")).toBe(true);

    // 邮箱入口弹出邮箱对话框；Esc 只关闭对话框，抽屉保持打开并归还焦点。
    const drawerEmail = panel.getByRole("button", { name: "邮箱", exact: true });
    await drawerEmail.click();
    const emailDialog = page.getByRole("dialog", { name: "我的邮箱" });
    await expect(emailDialog).toBeVisible();
    await expect(emailDialog).toContainText("3011261464@qq.com");
    await page.keyboard.press("Escape");
    await expect(emailDialog).toBeHidden();
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    await expect(drawerEmail).toBeFocused();

    // 滚动锁定：滚轮不会改变页面位置。
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThan(0);
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);

    // 焦点陷阱：连续 Tab 不会离开抽屉，首尾互相环绕。
    for (let index = 0; index < 14; index += 1) {
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() => Boolean(document.activeElement?.closest("#mobile-menu"))),
      ).toBe(true);
    }
    await closeButton.focus();
    await page.keyboard.press("Shift+Tab");
    expect(
      await page.evaluate(() =>
        document.activeElement?.textContent?.includes("leetcode"),
      ),
    ).toBe(true);
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => document.activeElement?.getAttribute("aria-label")),
    ).toBe("关闭菜单");

    // 点击背景关闭，恢复滚动与焦点。
    await backdrop.click({ position: { x: 20, y: 380 } });
    await expect(panel).toHaveAttribute("aria-hidden", "true");
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("");
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.activeElement ===
            document.querySelector('button[aria-controls="mobile-menu"]'),
        ),
      )
      .toBe(true);

    // Escape 关闭。
    await trigger.click();
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    await page.waitForTimeout(250);
    await page.keyboard.press("Escape");
    await expect(panel).toHaveAttribute("aria-hidden", "true");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.activeElement ===
            document.querySelector('button[aria-controls="mobile-menu"]'),
        ),
      )
      .toBe(true);

    // Lucide 关闭按钮。
    await trigger.click();
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    await page.waitForTimeout(250);
    await closeButton.click();
    await expect(panel).toHaveAttribute("aria-hidden", "true");
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("");

    // 点击站内链接会导航并关闭抽屉。
    await trigger.click();
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    await page.waitForTimeout(250);
    await panel.getByRole("link", { name: "项目", exact: true }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(panel).toHaveAttribute("aria-hidden", "true");
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("");
    await expect(page.getByRole("heading", { level: 1, name: "项目" })).toBeVisible();
  });

  test("抽屉打开后缩放至桌面断点会关闭并释放滚动锁", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoAndSettle(page, "/about");
    const trigger = page.locator('button[aria-controls="mobile-menu"]');
    const panel = page.locator("#mobile-menu");
    await trigger.click();
    await expect(panel).toHaveAttribute("aria-hidden", "false");
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("hidden");

    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(panel).toHaveAttribute("aria-hidden", "true");
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("");
    await expect(trigger).toBeHidden();
    expect(
      await page
        .locator("header > div")
        .first()
        .evaluate((element) => getComputedStyle(element).display),
    ).toBe("flex");
    expect(
      await page.evaluate(
        () => Boolean(document.querySelector("main")?.closest("[inert]")),
      ),
    ).toBe(false);
  });
});

test.describe("减少动态效果", () => {
  test.use({ reducedMotion: "reduce" });

  test("首屏直接呈现静止的最终状态", async ({ page }) => {
    await gotoAndSettle(page, "/");
    await page.waitForTimeout(150);
    const state = await page.evaluate(() => {
      const read = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector)!;
        const style = getComputedStyle(element);
        return {
          duration: style.animationDuration,
          delay: style.animationDelay,
          opacity: style.opacity,
          transform: style.transform,
        };
      };
      return {
        background: read(".hero-poster img.anim-fade-in"),
        portrait: read(".hero-poster img.anim-rise-in"),
        word: read(".hero-word-line.anim-word-line"),
        brand: read("header.theme-dark > div:first-child"),
        nav: read('nav[aria-label="首屏导航"] li'),
        rule: read(".hero-poster .anim-line"),
        footerLeft: read(".hero-poster .anim-fade-up.whitespace-nowrap"),
      };
    });
    for (const [name, value] of Object.entries(state)) {
      expect(parseFloat(value.duration), `${name} duration`).toBeLessThanOrEqual(
        0.00002,
      );
      expect(parseFloat(value.delay), `${name} delay`).toBe(0);
      expect(value.opacity, `${name} final opacity`).toBe("1");
      if (name === "portrait" || name === "rule" || name === "word") {
        expect(value.transform, `${name} final transform`).toMatch(
          /matrix\(1, 0, 0, 1, 0, 0\)|none/,
        );
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('button[aria-controls="mobile-menu"]').click();
    await page.waitForTimeout(100);
    const drawer = await page.evaluate(() => {
      const panel = document.querySelector<HTMLElement>("#mobile-menu")!;
      const close = panel.querySelector<HTMLElement>('button[aria-label="关闭菜单"]')!;
      const link = panel.querySelector<HTMLElement>(
        'nav[aria-labelledby="mobile-site-index-label"] a',
      )!;
      return {
        panelX: panel.getBoundingClientRect().x,
        panelDuration: getComputedStyle(panel).transitionDuration,
        closeOpacity: getComputedStyle(close).opacity,
        closeDelay: getComputedStyle(close).transitionDelay,
        linkOpacity: getComputedStyle(link).opacity,
        linkDelay: getComputedStyle(link).transitionDelay,
        backdropDuration: getComputedStyle(
          document.querySelector<HTMLElement>('[data-testid="mobile-backdrop"]')!,
        ).transitionDuration,
      };
    });
    expect(drawer.panelX).toBeCloseTo(78, 0);
    expect(parseFloat(drawer.panelDuration)).toBeLessThanOrEqual(0.00002);
    expect(drawer.closeOpacity).toBe("1");
    expect(drawer.closeDelay).toBe("0s");
    expect(drawer.linkOpacity).toBe("1");
    expect(drawer.linkDelay).toBe("0s");
    expect(parseFloat(drawer.backdropDuration)).toBeLessThanOrEqual(0.00002);
  });
});
