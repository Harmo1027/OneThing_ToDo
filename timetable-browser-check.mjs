import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createTodoServer } from "./server.mjs";
import { enterLearningApp } from "./test-browser-helpers.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.TODO_PLAYWRIGHT || "C:/Users/Harmo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const parent = new URL("./.test-data/", import.meta.url);
await mkdir(parent, { recursive: true });
const dataDirectory = await mkdtemp(path.join(fileURLToPath(parent), "timetable-"));
const server = createTodoServer({ dataDirectory });
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const timetable = {
  format: "yijian.timetable.v1",
  term: "2026 秋 · 测试",
  title: "测试课表",
  courses: [
    { id: "course-math", name: "高等数学", code: "MATH101", teacher: "张老师", location: "A101", weekday: 1, slot: 1, periods: "1-2节", weeks: [6, 7, 8, 9] },
    { id: "course-code", name: "程序设计", code: "CS102", teacher: "李老师", location: "B202", weekday: 2, slot: 2, periods: "3-4节", weeks: [8, 9, 10] },
    { id: "course-english", name: "大学英语", code: "ENG103", teacher: "王老师", location: "C303", weekday: 3, slot: 3, periods: "6-7节", weeks: [6, 7, 8, 9, 10] },
    { id: "course-ai", name: "人工智能", code: "AI104", teacher: "赵老师", location: "报告厅", weekday: 5, slot: 5, periods: "10-13节", weeks: [7, 8, 9] },
    { id: "course-pe", name: "大学体育", code: "PE105", teacher: "孙老师", location: "体育场", weekday: 1, slot: 4, periods: "8-9节", weeks: [6, 7, 8, 9, 10] }
  ]
};
const timetableFile = path.join(dataDirectory, "timetable.json");
await writeFile(timetableFile, JSON.stringify(timetable));
const invalidFile = path.join(dataDirectory, "invalid.json");
await writeFile(invalidFile, "not a timetable");
let browser;
try {
  browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, timezoneId: "Asia/Shanghai", reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const toast = async text => page.waitForFunction(message => document.querySelector("#toast").textContent.includes(message), text, { timeout: 6000 });
  const selectWeek = async value => {
    await page.locator("#timetable-week").selectOption(value);
    await page.waitForTimeout(150);
  };

  await page.goto(`${base}#learning-timetable`);
  await page.locator("#timetable-view").waitFor({ state: "visible" });
  assert.equal(await page.locator(".learning-nav-item.active").getAttribute("data-learning-view"), "timetable");
  assert.equal(await page.locator("#learning-breadcrumb-current").textContent(), "课表");
  assert.equal(await page.title(), "课表 · 学习系统 · 一件");
  assert.equal(await page.locator("#timetable-empty").isVisible(), true);
  assert.equal(await page.locator("#timetable-content").isVisible(), false);
  assert.match(await page.locator(".timetable-privacy-note").textContent(), /只保存在当前浏览器/);
  await page.screenshot({ path: path.join(dataDirectory, "timetable-empty.png"), fullPage: true });

  const chooserPromise = page.waitForEvent("filechooser");
  await page.locator("#timetable-import-empty").click();
  const chooser = await chooserPromise;
  await chooser.setFiles(timetableFile);
  await toast("课表已导入");
  assert.equal(await page.locator("#timetable-empty").isVisible(), false);
  assert.equal(await page.locator("#timetable-content").isVisible(), true);
  assert.equal(await page.locator("#timetable-term").textContent(), "2026 秋 · 测试");
  assert.match(await page.locator("#timetable-summary").textContent(), /5 门课程 · 5 个安排/);
  assert.equal(await page.locator(".timetable-day-head").count(), 7);
  assert.equal(await page.locator(".timetable-period").count(), 5);
  assert.equal(await page.locator("#timetable-grid .timetable-course").count(), 5);
  assert.equal(await page.locator("#timetable-grid .timetable-course").filter({ hasText: "高等数学" }).count(), 1);
  assert.match(await page.locator("#timetable-grid .timetable-course").filter({ hasText: "程序设计" }).textContent(), /李老师[\s\S]*B202[\s\S]*8-10周[\s\S]*3-4节/);
  assert.equal(await page.locator("#timetable-grid .timetable-course").filter({ hasText: "人工智能" }).count(), 1);
  assert.equal(await page.locator(".timetable-mobile").isVisible(), false);
  assert.equal(await page.locator(".timetable-table-scroll").isVisible(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.screenshot({ path: path.join(dataDirectory, "timetable-desktop.png"), fullPage: true });

  assert.equal(await page.locator("#timetable-week option").count(), 6);
  await selectWeek("10");
  assert.match(await page.locator("#timetable-summary").textContent(), /第 10 周 · 3 个安排/);
  assert.equal(await page.locator("#timetable-grid .timetable-course").count(), 3);
  assert.equal(await page.locator("#timetable-grid .timetable-course").filter({ hasText: "高等数学" }).count(), 0);
  await selectWeek("all");
  assert.equal(await page.locator("#timetable-grid .timetable-course").count(), 5);

  await page.setViewportSize({ width: 375, height: 950 });
  await page.waitForTimeout(250);
  assert.equal(await page.locator(".timetable-table-scroll").isVisible(), false);
  assert.equal(await page.locator(".timetable-mobile").isVisible(), true);
  assert.equal(await page.locator("#timetable-day-tabs .timetable-day-tab").count(), 7);
  await page.locator('.timetable-day-tab[data-day="1"]').click();
  assert.equal(await page.locator("#timetable-day-list .timetable-course").count(), 2);
  assert.equal(await page.locator("#timetable-day-list .timetable-course").filter({ hasText: "高等数学" }).count(), 1);
  assert.equal(await page.locator("#timetable-day-list .timetable-course").filter({ hasText: "大学体育" }).count(), 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.screenshot({ path: path.join(dataDirectory, "timetable-mobile.png"), fullPage: true });

  await page.setViewportSize({ width: 320, height: 950 });
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  for (const selector of [".timetable-day-tabs", ".timetable-mobile-row", "#timetable-week"]) {
    const box = await page.locator(selector).first().boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 320, `${selector} 在 320px 内可见`);
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(200);
  await page.reload();
  await page.locator("#timetable-view").waitFor({ state: "visible" });
  assert.equal(await page.locator("#timetable-content").isVisible(), true, "刷新后保留课表");
  assert.equal(await page.locator("#timetable-grid .timetable-course").count(), 5);

  const invalidChooserPromise = page.waitForEvent("filechooser");
  await page.locator("#timetable-import").click();
  const invalidChooser = await invalidChooserPromise;
  await invalidChooser.setFiles(invalidFile);
  await toast("课表导入失败");
  assert.equal(await page.locator("#timetable-grid .timetable-course").count(), 5, "无效文件不覆盖原课表");
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem("yijian.timetable.v1")).courses.length)), 5);

  await page.locator("#learning-theme-toggle").click();
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "dark");
  assert.match(await page.locator(".timetable-course").first().evaluate(node => getComputedStyle(node).backgroundImage), /gradient/);
  await page.screenshot({ path: path.join(dataDirectory, "timetable-dark.png"), fullPage: true });
  await page.locator("#learning-theme-toggle").click();

  await page.locator(".learning-nav-item[data-learning-view='overview']").click();
  await page.locator("#learning-overview").waitFor({ state: "visible" });
  await page.locator(".learning-nav-item[data-learning-view='timetable']").click();
  await page.locator("#timetable-view").waitFor({ state: "visible" });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result: "timetable passed", dataDirectory }));
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
