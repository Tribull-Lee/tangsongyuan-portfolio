import { test as base, expect } from "@playwright/test";

export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => {
        errors.push(`未处理的页面错误：${error.message}`);
      });
      page.on("console", (message) => {
        if (message.type() === "error") {
          errors.push(`控制台错误：${message.text()}`);
        }
      });
      await use(errors);
      expect(
        errors,
        "页面不应产生控制台错误或未处理的 Promise rejection",
      ).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
