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
const dataDirectory = await mkdtemp(path.join(fileURLToPath(parent), "study-"));
const server = createTodoServer({ dataDirectory });
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const now = new Date("2026-11-26T12:00:00+08:00");
const timetable = {
  format: "yijian.timetable.v1",
  term: "2026 秋 · 测试",
  title: "测试课表",
  courses: [
    { id: "math-mon", name: "高等数学", code: "MATH101", teacher: "张老师", location: "A101", weekday: 1, slot: 1, periods: "1-2节", weeks: [6, 7, 8, 9, 10], color: "blue" },
    { id: "math-wed", name: "高等数学", code: "MATH101", teacher: "张老师", location: "A101", weekday: 3, slot: 1, periods: "1-2节", weeks: [6, 7, 8, 9, 10], color: "blue" },
    { id: "code-tue", name: "程序设计", code: "CS102", teacher: "李老师", location: "B202", weekday: 2, slot: 2, periods: "3-4节", weeks: [9, 10], color: "teal" }
  ]
};
const timetableFile = path.join(dataDirectory, "timetable.json");
await writeFile(timetableFile, JSON.stringify(timetable));
let browser;
try {
  browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, timezoneId: "Asia/Shanghai", reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 1000));
  const toast = async text => page.waitForFunction(message => document.querySelector("#toast").textContent.includes(message), text, { timeout: 6000 });
  const openTimetable = async () => {
    if (await page.locator("#timetable-view").isVisible()) return;
    await page.locator('.learning-nav-item[data-learning-view="timetable"]').click();
    await page.locator("#timetable-view").waitFor({ state: "visible" });
  };
  const importTimetable = async () => {
    const chooserPromise = page.waitForEvent("filechooser");
    await page.locator("#timetable-import-empty").click();
    const chooser = await chooserPromise;
    await chooser.setFiles(timetableFile);
    await page.locator("#timetable-content").waitFor({ state: "visible" });
  };
  const notes = () => page.evaluate(() => JSON.parse(localStorage.getItem("yijian.studyNotes.v1") || "[]"));
  const memories = () => page.evaluate(() => JSON.parse(localStorage.getItem("yijian.learningReviews.v1") || "[]"));
  const workspace = () => page.evaluate(() => localStorage.getItem("yijian.workspace.v2"));

  await page.goto(`${base}#learning-timetable`);
  await page.locator("#timetable-view").waitFor({ state: "visible" });
  await importTimetable();
  assert.equal(await page.locator("#timetable-grid .timetable-course[role='button']").count(), 3);
  assert.equal(await page.locator("#timetable-grid .timetable-course.has-note").count(), 0);
  const workspaceBefore = await workspace();

  await page.locator('#timetable-grid .timetable-course[data-course-id="math-mon"]').click();
  await page.locator("#study-dialog").waitFor({ state: "visible" });
  assert.equal(await page.locator("#study-course-name").textContent(), "高等数学");
  assert.equal(await page.locator("#study-course-code").textContent(), "MATH101");
  assert.equal(await page.locator("#study-course-location").textContent(), "A101");
  assert.equal(await page.locator("#study-course-period").textContent(), "1-2节");
  assert.equal(await page.locator("#study-date").textContent(), "11月26日");
  await page.locator("#study-form .primary-button").click();
  assert.equal(await page.locator("#study-error").textContent(), "请先写下今天的学习内容");
  assert.deepEqual(await notes(), []);
  await page.locator("#study-content").fill("极限的定义与两个重要极限，整理了课堂例题。");
  await page.screenshot({ path: path.join(dataDirectory, "study-dialog.png"), fullPage: true });
  await page.locator("#study-form .primary-button").click();
  await page.locator("#study-dialog").waitFor({ state: "hidden" });
  await toast("学习记录已保存");
  assert.equal(await page.locator('#timetable-grid .timetable-course[data-course-id="math-mon"]').evaluate(node => node.classList.contains("has-note")), true);
  let savedNotes = await notes();
  let savedMemories = await memories();
  assert.equal(savedNotes.length, 1);
  assert.equal(savedNotes[0].courseKey, "高等数学");
  assert.equal(savedNotes[0].date, "2026-11-26");
  assert.equal(savedNotes[0].content, "极限的定义与两个重要极限，整理了课堂例题。");
  assert.ok(savedNotes[0].memoryId);
  assert.equal(savedMemories.length, 1);
  assert.equal(savedMemories[0].id, savedNotes[0].memoryId);
  assert.match(savedMemories[0].title, /高等数学 · 11月26日/);
  assert.deepEqual(savedMemories[0].reviews, [0, 0, 0, 0]);
  assert.equal(await workspace(), workspaceBefore, "学习记录不修改待办数据");

  await page.locator('#timetable-grid .timetable-course[data-course-id="math-wed"]').click();
  await page.locator("#study-dialog").waitFor({ state: "visible" });
  assert.equal(await page.locator("#study-content").inputValue(), "极限的定义与两个重要极限，整理了课堂例题。");
  await page.locator("#study-content").fill("极限的定义、两个重要极限，并补充了等价无穷小的课堂例题。");
  await page.locator("#study-form .primary-button").click();
  await page.locator("#study-dialog").waitFor({ state: "hidden" });
  await toast("学习记录已更新");
  savedNotes = await notes();
  savedMemories = await memories();
  assert.equal(savedNotes.length, 1, "同一天同一门课程只保留一条记录");
  assert.match(savedNotes[0].content, /等价无穷小/);
  assert.equal(savedMemories.length, 1, "同一条学习记录只对应一个记忆条目");
  assert.match(savedMemories[0].content, /等价无穷小/);
  assert.equal(await page.locator("#timetable-grid .timetable-course.has-note").count(), 2, "同名课程的不同上课时段共享今日记录");
  assert.equal(await page.locator("#learning-breadcrumb-current").textContent(), "课表");

  await page.locator('.learning-nav-item[data-learning-view="knowledge"]').click();
  await page.locator("#knowledge-view").waitFor({ state: "visible" });
  assert.equal(await page.title(), "知识内容 · 学习系统 · 一件");
  assert.equal(await page.locator("#learning-breadcrumb-current").textContent(), "知识内容");
  assert.equal(await page.locator("#knowledge-record-count").textContent(), "1");
  assert.equal(await page.locator("#knowledge-course-count").textContent(), "1");
  assert.equal(await page.locator("#knowledge-review-count").textContent(), "1");
  assert.equal(await page.locator(".knowledge-card").count(), 1);
  assert.equal(await page.locator(".knowledge-card-course").textContent(), "高等数学");
  assert.equal(await page.locator(".knowledge-card-date").textContent(), "11月26日");
  assert.match(await page.locator(".knowledge-card-content").textContent(), /等价无穷小/);
  assert.equal(await page.locator(".knowledge-memory-state").textContent(), "复习中 0/4");
  await page.screenshot({ path: path.join(dataDirectory, "knowledge-desktop.png"), fullPage: true });

  await page.locator('.learning-nav-item[data-learning-view="review"]').click();
  await page.locator("#review-view").waitFor({ state: "visible" });
  assert.deepEqual({
    active: await page.locator("#review-active-count").textContent(),
    due: await page.locator("#review-due-count").textContent(),
    cycles: await page.locator("#review-complete-count").textContent()
  }, { active: "1", due: "0", cycles: "0" });
  assert.equal(await page.locator("#review-due-list .review-card").count(), 0, "当天新记录尚未到复习期");
  assert.equal(await page.locator("#review-chart .review-point").count(), 1);
  assert.match(await page.locator("#review-chart .review-point").getAttribute("aria-label"), /高等数学 · 11月26日/);

  await page.clock.setSystemTime(new Date(now.getTime() + 86400000));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page.waitForTimeout(250);
  assert.equal(await page.locator("#review-due-count").textContent(), "1");
  assert.equal(await page.locator("#review-due-list .review-card").count(), 1);
  assert.match(await page.locator("#review-due-list .review-card-title").textContent(), /高等数学 · 11月26日/);
  assert.match(await page.locator("#review-due-list .review-card-preview").textContent(), /等价无穷小/);
  await page.locator("#review-due-list .review-check.is-due").first().click();
  await page.waitForTimeout(300);
  savedMemories = await memories();
  assert.ok(savedMemories[0].reviews[0] > 0);
  const firstReviewAt = savedMemories[0].reviews[0];

  await page.locator('.learning-nav-item[data-learning-view="knowledge"]').click();
  await page.locator("#knowledge-view").waitFor({ state: "visible" });
  assert.equal(await page.locator(".knowledge-memory-state").textContent(), "复习中 1/4");

  await page.clock.setSystemTime(now);
  await openTimetable();
  await page.locator('#timetable-grid .timetable-course[data-course-id="code-tue"]').click();
  await page.locator("#study-dialog").waitFor({ state: "visible" });
  await page.locator("#study-content").fill("数组与链表：完成了插入和删除的复杂度分析。");
  await page.locator("#study-form .primary-button").click();
  await page.locator("#study-dialog").waitFor({ state: "hidden" });
  await toast("学习记录已保存");
  assert.equal((await notes()).length, 2);
  assert.equal((await memories()).length, 2);

  await page.locator('.learning-nav-item[data-learning-view="knowledge"]').click();
  await page.locator("#knowledge-view").waitFor({ state: "visible" });
  assert.equal(await page.locator("#knowledge-record-count").textContent(), "2");
  assert.equal(await page.locator("#knowledge-course-count").textContent(), "2");
  assert.equal(await page.locator("#knowledge-review-count").textContent(), "2");
  assert.equal(await page.locator(".knowledge-card").count(), 2);

  await page.locator('.learning-nav-item[data-learning-view="timetable"]').click();
  await page.locator('#timetable-grid .timetable-course[data-course-id="math-mon"]').click();
  await page.locator("#study-dialog").waitFor({ state: "visible" });
  await page.locator("#study-content").fill("极限定义、两个重要极限与等价无穷小，补充错题整理。");
  await page.locator("#study-form .primary-button").click();
  await page.locator("#study-dialog").waitFor({ state: "hidden" });
  await toast("学习记录已更新");
  savedMemories = await memories();
  assert.equal((await notes()).length, 2);
  assert.equal(savedMemories.length, 2, "更新学习内容不新增艾宾浩斯条目");
  const mathMemory = savedMemories.find(memory => memory.title.includes("高等数学"));
  assert.equal(mathMemory.reviews[0], firstReviewAt, "更新学习内容保留复习进度");
  assert.match(mathMemory.content, /补充错题整理/);

  await page.locator('.learning-nav-item[data-learning-view="knowledge"]').click();
  await page.locator("#knowledge-view").waitFor({ state: "visible" });
  const mathKnowledge = page.locator(".knowledge-card").filter({ hasText: "高等数学" });
  assert.match(await mathKnowledge.locator(".knowledge-card-content").textContent(), /补充错题整理/);
  assert.equal(await mathKnowledge.locator(".knowledge-memory-state").textContent(), "复习中 1/4");

  await page.reload();
  await page.locator("#knowledge-view").waitFor({ state: "visible" });
  assert.equal(await page.locator("#knowledge-record-count").textContent(), "2", "刷新后保留知识内容");
  assert.equal(await page.locator(".knowledge-card").count(), 2);

  await page.setViewportSize({ width: 375, height: 950 });
  await page.locator('.learning-nav-item[data-learning-view="timetable"]').click();
  await page.locator("#timetable-view").waitFor({ state: "visible" });
  await page.locator('.timetable-day-tab[data-day="2"]').click();
  await page.locator('.timetable-mobile .timetable-course[data-course-id="code-tue"]').click();
  await page.locator("#study-dialog").waitFor({ state: "visible" });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const dialogBox = await page.locator("#study-dialog").boundingBox();
  assert.ok(dialogBox && dialogBox.x >= 0 && dialogBox.x + dialogBox.width <= 375);
  await page.locator("#study-cancel").click();
  await page.locator("#study-dialog").waitFor({ state: "hidden" });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator('.learning-nav-item[data-learning-view="overview"]').click();
  await page.locator("#learning-overview").waitFor({ state: "visible" });
  await page.locator('.learning-nav-item[data-learning-view="timetable"]').click();
  await page.locator("#timetable-view").waitFor({ state: "visible" });
  await page.locator('#timetable-grid .timetable-course[data-course-id="math-mon"]').click();
  await page.locator("#study-dialog").waitFor({ state: "visible" });
  const studyOpenMotion = await page.locator("#study-dialog").evaluate(dialog => {
    const animation = dialog.getAnimations().find(item => item.effect.getTiming().duration === 480);
    if (!animation) return null;
    const frames = animation.effect.getKeyframes();
    animation.pause();
    return { name: getComputedStyle(dialog).animationName, backdrop: getComputedStyle(dialog, "::backdrop").animationName, first: frames[0] };
  });
  assert.ok(studyOpenMotion, "课程学习明细从课程卡片位置展开");
  assert.equal(studyOpenMotion.name, "none", "自定义形变接管学习明细入场");
  assert.equal(studyOpenMotion.first.filter, "blur(12px)");
  assert.doesNotMatch(studyOpenMotion.first.transform, /translate(0px, 0px)/, "学习明细起点位于课程卡片");
  assert.equal(studyOpenMotion.backdrop, "preview-backdrop-in", "学习明细使用强背景模糊");
  await page.locator("#study-dialog").evaluate(dialog => dialog.getAnimations().forEach(animation => animation.finish()));
  await page.locator("#study-cancel").click();
  const studyCloseMotion = await page.locator("#study-dialog").evaluate(dialog => {
    const animation = dialog.getAnimations().find(item => item.effect.getTiming().duration === 280);
    return animation ? { fill: animation.effect.getTiming().fill, closing: dialog.classList.contains("is-closing"), backdrop: getComputedStyle(dialog, "::backdrop").animationName } : null;
  });
  assert.ok(studyCloseMotion, "学习明细关闭时回缩");
  assert.equal(studyCloseMotion.fill, "forwards");
  assert.equal(studyCloseMotion.closing, true);
  assert.equal(studyCloseMotion.backdrop, "preview-backdrop-out");
  await page.locator("#study-dialog").waitFor({ state: "hidden" });

  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result: "study sync passed", dataDirectory }));
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
