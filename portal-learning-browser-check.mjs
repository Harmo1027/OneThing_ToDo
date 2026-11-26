import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { mkdir, mkdtemp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createTodoServer } from "./server.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.TODO_PLAYWRIGHT || "C:/Users/Harmo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const parent = new URL("./.test-data/", import.meta.url);
await mkdir(parent, { recursive: true });
const dataDirectory = await mkdtemp(path.join(fileURLToPath(parent), "portal-"));
const now = Date.now();
const task = (id, title, completed = false) => ({
  id,
  title,
  content: `${title}的正文`,
  groupId: null,
  completed,
  completedAt: completed ? now - 86400000 : 0,
  deletedAt: 0,
  reviews: [0, 0, 0, 0],
  attachments: [],
  createdAt: now - 2 * 86400000,
  pinnedAt: 0,
  collapsed: false,
  dueDate: null,
  priority: "normal",
  homework: false,
  longTerm: false
});
const seed = {
  version: 2,
  modifiedAt: now,
  groups: [],
  tasks: [task("portal-active", "总主页测试待办"), task("portal-done", "总主页已完成", true)],
  dailyTasks: []
};
const server = createTodoServer({ dataDirectory });
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: "Asia/Shanghai", colorScheme: "light", reducedMotion: "reduce" });
  await context.addInitScript(state => {
    if (!localStorage.getItem("yijian.workspace.v2")) localStorage.setItem("yijian.workspace.v2", JSON.stringify(state));
  }, seed);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const portal = page.locator("#portal-view");
  const app = page.locator("#app-shell");
  const learning = page.locator("#learning-shell");
  const portalTheme = page.locator("#portal-theme-toggle");
  const learningTheme = page.locator("#learning-theme-toggle");
  const waitPortal = () => portal.waitFor({ state: "visible" });
  const waitLearning = () => learning.waitFor({ state: "visible" });
  const waitApp = () => app.waitFor({ state: "visible" });

  await page.goto(base);
  await waitPortal();
  assert.equal(await page.title(), "一件 · 总主页");
  assert.equal(await app.isVisible(), false);
  assert.equal(await learning.isVisible(), false);
  assert.equal(await page.locator('#portal-view [data-entry="todo"]').count(), 1);
  assert.equal(await page.locator('#portal-view [data-entry="learning"]').count(), 1);
  assert.equal(await page.locator('.portal-note').count(), 0, '总主页不显示数据说明');
  assert.doesNotMatch(await page.locator('.portal-app-todo .portal-app-tags').textContent(), /艾宾浩斯|专注钟/, '待办入口不残留学习模块名称');
  await page.waitForFunction(() => document.querySelector("#portal-todo-summary").textContent.includes("已完成"));
  assert.equal(await page.locator("#portal-todo-summary").textContent(), "1 件待办 · 1 件已完成");
  assert.match(await page.locator("#portal-date").textContent(), /月/);
  assert.equal(await page.locator("[data-theme-toggle]").count(), 3, "总主页、待办、学习系统共享主题开关");
  assert.equal(await page.locator(".page-frost").isVisible(), false);
  await page.screenshot({ path: path.join(dataDirectory, "portal-desktop.png"), fullPage: true });

  const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme);
  const nextTheme = initialTheme === "dark" ? "light" : "dark";
  await portalTheme.click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), nextTheme, "总主页可切换主题");
  assert.equal(await page.evaluate(() => localStorage.getItem("yijian.theme")), nextTheme);
  assert.equal(await page.locator("[data-theme-toggle][aria-pressed='true']").count(), 3, "三个主题开关同步");
  assert.equal(await page.locator(".page-frost").isVisible(), false);
  await portalTheme.click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), initialTheme);

  await page.locator('#portal-view [data-entry="todo"]').click();
  await waitApp();
  assert.equal(await portal.isVisible(), false);
  assert.equal(await learning.isVisible(), false);
  assert.equal(await page.evaluate(() => location.hash), "#todo");
  assert.equal(await page.locator("#calendar-view").isVisible(), true, "进入待办后沿用计划日历默认页");
  assert.equal(await page.title(), "计划日历 · 一件");
  await page.locator("#app-shell .breadcrumb-home").click();
  await waitPortal();
  assert.equal(await page.evaluate(() => location.hash), "#home");
  assert.equal(await page.title(), "一件 · 总主页");

  await page.locator('#portal-view [data-entry="learning"]').click();
  await waitLearning();
  assert.equal(await page.evaluate(() => location.hash), "#learning");
  assert.equal(await page.title(), "学习系统 · 一件");
  assert.equal(await app.isVisible(), false);
  assert.equal(await portal.isVisible(), false);
  assert.equal(await page.locator(".learning-nav-item").count(), 6);
  assert.equal(await page.locator(".learning-nav-item.active").count(), 1);
  assert.equal(await page.locator(".learning-nav-item:disabled").count(), 1);
  assert.equal(await page.locator(".learning-module").count(), 5);
  assert.equal(await page.locator(".learning-module.is-ready").count(), 4);
  assert.equal(await page.locator(".learning-module-state").filter({ hasText: "待接入" }).count(), 1);
  assert.equal(await page.locator(".learning-workbench-placeholder").count(), 0);
  assert.equal(await page.locator(".learning-status-strip").count(), 0);
  assert.equal(await page.locator(".learning-module p").first().isVisible(), false, "模块说明文案不显示");
  assert.equal(await learningTheme.isVisible(), true);
  await page.screenshot({ path: path.join(dataDirectory, "learning-desktop.png"), fullPage: true });

  const learningThemeValue = await page.evaluate(() => document.documentElement.dataset.theme);
  await learningTheme.click();
  assert.notEqual(await page.evaluate(() => document.documentElement.dataset.theme), learningThemeValue, "学习系统可切换主题");
  await learningTheme.click();

  await page.reload();
  await waitLearning();
  assert.equal(await page.title(), "学习系统 · 一件", "刷新后保留学习系统路由");
  await page.goBack();
  await waitPortal();
  assert.equal(await page.title(), "一件 · 总主页", "浏览器后退回到总主页");

  await page.setViewportSize({ width: 375, height: 900 });
  await page.waitForTimeout(250);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "总主页移动端不横向溢出");
  for (const selector of ['[data-entry="todo"]', '[data-entry="learning"]', "#portal-theme-toggle"]) {
    const box = await page.locator(selector).boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 375, `${selector} 在移动端可达`);
  }
  await page.screenshot({ path: path.join(dataDirectory, "portal-mobile.png"), fullPage: true });

  await page.locator('#portal-view [data-entry="learning"]').click();
  await waitLearning();
  await page.waitForTimeout(250);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "学习系统移动端不横向溢出");
  assert.equal(await page.locator(".learning-nav-item").count(), 6);
  for (const item of await page.locator(".learning-nav-item").all()) {
    const box = await item.boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 375, "学习导航在移动端可达");
  }
  await page.screenshot({ path: path.join(dataDirectory, "learning-mobile.png"), fullPage: true });

  await page.setViewportSize({ width: 320, height: 900 });
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "学习系统 320px 不横向溢出");
  await page.locator(".learning-side-link[href='#todo']").click();
  await waitApp();
  assert.equal(await page.locator("#calendar-view").isVisible(), true);
  assert.equal(await page.evaluate(() => location.hash), "#todo");
  await page.locator("#app-shell .brand").click();
  await waitPortal();
  await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "总主页 320px 不横向溢出");

  const direct = await context.newPage();
  const directErrors = [];
  direct.on("pageerror", error => directErrors.push(error.message));
  await direct.goto(`${base}#learning`);
  await direct.locator("#learning-shell").waitFor({ state: "visible" });
  assert.equal(await direct.title(), "学习系统 · 一件", "学习系统支持直接打开");
  assert.deepEqual(directErrors, []);
  await direct.close();

  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result: "portal and learning framework passed", dataDirectory }));
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
