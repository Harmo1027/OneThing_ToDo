import assert from "node:assert/strict";
import { mkdir, mkdtemp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createTodoServer } from "../server.mjs";
import { enterLearningApp, launchBrowser } from "./browser-helpers.mjs";

const parent = new URL("./.test-data/", import.meta.url);
await mkdir(parent, { recursive: true });
const dataDirectory = await mkdtemp(path.join(fileURLToPath(parent), "review-"));
const server = createTodoServer({ dataDirectory });
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const now = new Date("2026-11-12T12:00:00+08:00");
const DAY = 86400000;
const LEARNING_REVIEWS_KEY = "yijian.learningReviews.v1";
const todoSeed = {
  version: 2,
  modifiedAt: now.getTime(),
  groups: [],
  dailyTasks: [],
  tasks: [
    { id: "todo-linked-review", title: "待办里的完成项", content: "这个待办的复习字段不应再影响学习区。", completed: true, completedAt: now.getTime() - 4 * DAY, reviews: [now.getTime() - 3 * DAY, 0, 0, 0], groupId: null, createdAt: now.getTime() - 10 * DAY, collapsed: false, dueDate: null, priority: "normal", homework: false, longTerm: false, pinnedAt: 0 }
  ]
};
const reviewSeed = [
  { id: "mem-day0", title: "今天加入", content: "今天加入的记忆，还没有到复习时间。", createdAt: now.getTime(), reviews: [0, 0, 0, 0] },
  { id: "mem-day1", title: "昨天的记忆", content: "昨天加入，今天应做第 1 天复习。", createdAt: now.getTime() - DAY, reviews: [0, 0, 0, 0] },
  { id: "mem-day3", title: "第三天的记忆", content: "已完成第 1 天复习，今天应做第 3 天复习。", createdAt: now.getTime() - 3 * DAY, reviews: [now.getTime() - 2 * DAY, 0, 0, 0] },
  { id: "mem-day7", title: "第七天的记忆", content: "已完成 1、3 天复习，今天应做第 7 天复习。", createdAt: now.getTime() - 7 * DAY, reviews: [now.getTime() - 6 * DAY, now.getTime() - 4 * DAY, 0, 0] },
  { id: "mem-day15", title: "第十五天的记忆", content: "已完成前三次，今天应做第 15 天复习。", createdAt: now.getTime() - 15 * DAY, reviews: [now.getTime() - 14 * DAY, now.getTime() - 12 * DAY, now.getTime() - 8 * DAY, 0] },
  { id: "mem-day20", title: "逾期未复习", content: "加入 20 天，四个复习节点都没有打卡。", createdAt: now.getTime() - 20 * DAY, reviews: [0, 0, 0, 0] },
  { id: "mem-done", title: "已经复习完", content: "四次复习都完成了，不应再出现在今日列表。", createdAt: now.getTime() - 16 * DAY, reviews: [now.getTime() - 15 * DAY, now.getTime() - 13 * DAY, now.getTime() - 9 * DAY, now.getTime() - DAY] }
];
let browser;
try {
  browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, timezoneId: "Asia/Shanghai" });
  await context.addInitScript(({ todoSeed, reviewSeed }) => {
    if (!localStorage.getItem("yijian.workspace.v2")) localStorage.setItem("yijian.workspace.v2", JSON.stringify(todoSeed));
    if (!localStorage.getItem("yijian.learningReviews.v1")) localStorage.setItem("yijian.learningReviews.v1", JSON.stringify(reviewSeed));
  }, { todoSeed, reviewSeed });
  const page = await context.newPage();
  await page.emulateMedia({ colorScheme: "light" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.clock.install({ time: now });
  const reviewCard = title => page.locator("#review-due-list .review-card").filter({ hasText: title });
  const completedCard = title => page.locator("#review-completed-list .review-completed-card").filter({ hasText: title });
  const dueTitles = () => page.locator("#review-due-list .review-card-title").allTextContents();
  const checks = card => card.locator(".review-check").evaluateAll(nodes => nodes.map(node => ({ text: node.textContent, cls: node.className, disabled: node.disabled, pressed: node.getAttribute("aria-pressed") })));
  const schedule = () => page.locator("#review-chart .review-point").evaluateAll(nodes => nodes.map(node => ({ id: node.dataset.id, cx: Number(node.getAttribute("cx")), cy: Number(node.getAttribute("cy")), due: node.classList.contains("is-due"), title: node.querySelector("title")?.textContent })));
  const settle = async () => { await page.waitForFunction(() => { const frost = document.querySelector(".page-frost"); return !frost || frost.hidden; }, null, { timeout: 5000 }); await page.waitForTimeout(700); };
  const hideToast = () => page.evaluate(() => document.querySelector("#toast").classList.remove("visible"));
  const stats = async () => ({
    active: await page.locator("#review-active-count").textContent(),
    due: await page.locator("#review-due-count").textContent(),
    cycles: await page.locator("#review-complete-count").textContent()
  });
  const reviewItem = id => page.evaluate(([key, itemId]) => JSON.parse(localStorage.getItem(key)).find(item => item.id === itemId), [LEARNING_REVIEWS_KEY, id]);
  const todoItem = id => page.evaluate(([key, itemId]) => JSON.parse(localStorage.getItem(key)).tasks.find(item => item.id === itemId), ["yijian.workspace.v2", id]);

  await page.goto(base);
  await enterLearningApp(page);
  await page.locator('.learning-nav-item[data-learning-view="review"]').click();
  await page.locator("#review-view").waitFor({ state: "visible" });
  const chartAnimation = await page.evaluate(() => {
    const path = document.querySelector("#review-chart .review-curve-path");
    return {
      path: path?.getAnimations().map(animation => ({ duration: animation.effect.getTiming().duration, delay: animation.effect.getTiming().delay })) || [],
      points: [...document.querySelectorAll("#review-chart .review-point")].filter(node => node.getAnimations().length > 0).length,
      frame: document.querySelector("#review-chart .review-chart-frame")?.getAnimations().length || 0,
      area: document.querySelector("#review-chart .review-curve-area")?.getAnimations().length || 0,
      dash: path?.style.strokeDasharray || ""
    };
  });
  assert.ok(chartAnimation.path.length >= 1, "曲线加载时应有绘制动画");
  assert.ok(chartAnimation.path[0].duration >= 700, "曲线绘制动画应有足够时长");
  assert.ok(chartAnimation.path[0].delay > 0, "曲线绘制动画应在学习模块入场后开始");
  assert.ok(chartAnimation.frame >= 1 && chartAnimation.area >= 1, "坐标框与曲线面积同步渐显");
  assert.ok(chartAnimation.points >= 1, "曲线记忆点应依次出现");
  assert.ok(chartAnimation.dash, "曲线绘制使用虚线偏移动画");
  await settle();
  assert.equal(await page.locator('.learning-nav-item[data-learning-view="review"]').getAttribute("aria-current"), "page");
  assert.equal(await page.locator("#learning-breadcrumb-current").textContent(), "艾宾浩斯");
  assert.equal(await page.title(), "艾宾浩斯 · 学习系统 · 一件");
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "light");
  assert.deepEqual(await stats(), { active: "6", due: "5", cycles: "1" }, "只统计独立记忆条目，不含待办复习字段");
  assert.equal(await page.locator("#review-due-badge").textContent(), "5");
  assert.equal(await page.locator("#review-chart svg").count(), 1);
  assert.equal(await page.locator("#review-chart .review-curve-path").count(), 1);
  assert.ok((await page.locator("#review-chart .review-curve-path").getAttribute("d")).startsWith("M"));
  const axisLabels = await page.locator("#review-chart .review-axis-label").allTextContents();
  for (const label of ["0%", "50%", "100%", "0", "1", "3", "7", "15", "20天"]) assert.ok(axisLabels.includes(label), `缺少坐标标签 ${label}`);
  assert.deepEqual(await page.locator("#review-chart .review-review-label").allTextContents(), ["1天", "3天", "7天", "15天"]);
  assert.match(await page.locator("#review-chart svg").getAttribute("aria-label"), /6 条记忆参与复习，5 条今日待复习/);
  const points = await schedule();
  assert.equal(points.length, 6);
  assert.deepEqual(points.map(item => item.id), ["mem-day0", "mem-day1", "mem-day3", "mem-day7", "mem-day15", "mem-day20"]);
  assert.ok(points.every((item, index) => index === 0 || (item.cx > points[index - 1].cx && item.cy > points[index - 1].cy)), "曲线点应按加入天数向右下分布");
  assert.equal(points.filter(item => item.due).length, 5);
  assert.equal(points.find(item => item.id === "mem-day0").due, false);
  assert.match(points.find(item => item.id === "mem-day20").title, /加入记忆 20 天 · 已复习 0\/4/);
  assert.ok(await page.locator("#review-chart .review-point-label").count() >= 1, "曲线应显示记忆标签");
  const labelStyle = await page.locator("#review-chart .review-point-label").first().evaluate(node => { const s = getComputedStyle(node); return { size: s.fontSize, family: s.fontFamily, stroke: s.stroke, strokeWidth: s.strokeWidth }; });
  assert.equal(labelStyle.size, "11px", "曲线记忆标签字体不应过小");
  assert.match(labelStyle.family, /Microsoft YaHei/, "曲线文字使用应用中文字体");
  assert.notEqual(labelStyle.stroke, "none", "曲线标签带描边光晕");
  assert.equal(labelStyle.strokeWidth, "3px");
  const labelOverlap = await page.evaluate(() => {
    const labels = [...document.querySelectorAll("#review-chart .review-point-label")].map(node => node.getBoundingClientRect());
    const points = [...document.querySelectorAll("#review-chart .review-point")].map(node => node.getBoundingClientRect());
    const overlap = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    return { labels: labels.some((a, index) => labels.some((b, other) => index < other && overlap(a, b))), points: labels.some(a => points.some(b => overlap(a, b))) };
  });
  assert.equal(labelOverlap.labels, false, "曲线标签不应互相重叠");
  assert.equal(labelOverlap.points, false, "曲线标签不应压住圆点");
  assert.equal(await page.locator("#review-due-list .review-card").count(), 5);
  assert.equal(await page.locator("#review-completed-badge").textContent(), "1");
  assert.equal(await page.locator("#review-completed-list .review-completed-card").count(), 1);
  assert.equal(await completedCard("已经复习完").count(), 1);
  assert.equal(await completedCard("已经复习完").locator(".review-completed-status").textContent(), "已完成 4/4");
  assert.match(await completedCard("已经复习完").locator(".review-completed-date").textContent(), /完成于 11月11日/);
  assert.match(await completedCard("已经复习完").locator(".review-completed-preview").textContent(), /四次复习都完成了/);
  assert.equal(await page.locator("#review-completed-empty").isVisible(), false);
  assert.deepEqual(await dueTitles(), ["逾期未复习", "第十五天的记忆", "第七天的记忆", "第三天的记忆", "昨天的记忆"]);
  assert.deepEqual((await checks(reviewCard("昨天的记忆"))).map(item => item.cls), ["review-check is-due", "review-check is-locked", "review-check is-locked", "review-check is-locked"]);
  assert.deepEqual((await checks(reviewCard("第三天的记忆"))).map(item => item.cls), ["review-check is-done", "review-check is-due", "review-check is-locked", "review-check is-locked"]);
  assert.deepEqual((await checks(reviewCard("第七天的记忆"))).map(item => item.cls), ["review-check is-done", "review-check is-done", "review-check is-due", "review-check is-locked"]);
  assert.deepEqual((await checks(reviewCard("第十五天的记忆"))).map(item => item.cls), ["review-check is-done", "review-check is-done", "review-check is-done", "review-check is-due"]);
  assert.deepEqual((await checks(reviewCard("逾期未复习"))).map(item => item.cls), ["review-check is-due", "review-check is-due", "review-check is-due", "review-check is-due"]);
  assert.equal(await reviewCard("昨天的记忆").locator(".review-card-days").textContent(), "已记忆 1 天");
  assert.equal(await reviewCard("逾期未复习").locator(".review-progress span").last().textContent(), "今日应打卡：1天、3天、7天、15天");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.locator("#review-chart .review-point").first().focus();
  assert.equal(await page.locator("#review-chart .review-point").first().evaluate(node => node === document.activeElement), true, "曲线点可键盘聚焦");
  await hideToast();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(dataDirectory, "review-desktop.png"), fullPage: true });

  await reviewCard("第十五天的记忆").locator(".review-check").nth(3).click();
  await page.waitForTimeout(450);
  assert.equal(await reviewCard("第十五天的记忆").count(), 0);
  assert.deepEqual(await stats(), { active: "5", due: "4", cycles: "2" });
  assert.equal(await page.locator("#review-completed-badge").textContent(), "2");
  assert.equal(await completedCard("第十五天的记忆").count(), 1);
  assert.equal(await page.locator("#toast").textContent(), "艾宾浩斯复习完成，已完成本条记忆周期");
  assert.equal((await reviewItem("mem-day15")).reviews.every(Boolean), true);
  assert.equal((await schedule()).length, 5);

  await reviewCard("昨天的记忆").locator(".review-check").first().click();
  await page.waitForTimeout(450);
  assert.equal(await reviewCard("昨天的记忆").count(), 0);
  assert.deepEqual(await stats(), { active: "5", due: "3", cycles: "2" });
  const day1Review = await reviewItem("mem-day1");
  assert.ok(day1Review.reviews[0] > 0 && day1Review.reviews.slice(1).every(value => value === 0));
  assert.equal((await schedule()).find(item => item.id === "mem-day1").due, false);

  const overdue = reviewCard("逾期未复习");
  await overdue.locator(".review-check").first().click();
  await page.waitForTimeout(400);
  assert.equal(await reviewCard("逾期未复习").count(), 1, "还有未打卡节点时条目保留");
  assert.equal(await reviewCard("逾期未复习").locator(".review-progress strong").textContent(), "1/4");
  assert.deepEqual((await checks(reviewCard("逾期未复习"))).map(item => item.cls), ["review-check is-done", "review-check is-due", "review-check is-due", "review-check is-due"]);
  assert.equal(await page.locator("#toast").textContent(), "已完成「1天」复习打卡");
  for (let index = 0; index < 3; index++) {
    await reviewCard("逾期未复习").locator(".review-check.is-due:not(:disabled)").first().click();
    await page.waitForTimeout(350);
  }
  assert.equal(await reviewCard("逾期未复习").count(), 0);
  assert.deepEqual(await stats(), { active: "4", due: "2", cycles: "3" });
  assert.equal(await page.locator("#review-completed-badge").textContent(), "3");
  assert.equal(await completedCard("逾期未复习").count(), 1);
  assert.equal((await reviewItem("mem-day20")).reviews.every(Boolean), true);
  assert.equal((await schedule()).length, 4);
  assert.equal(await page.locator("#toast").textContent(), "艾宾浩斯复习完成，已完成本条记忆周期");
  assert.deepEqual((await todoItem("todo-linked-review")).reviews, [now.getTime() - 3 * DAY, 0, 0, 0], "学习区打卡不修改待办复习字段");

  await reviewCard("第七天的记忆").locator(".review-check").nth(2).click();
  await page.waitForTimeout(400);
  await reviewCard("第三天的记忆").locator(".review-check").nth(1).click();
  await page.waitForTimeout(500);
  assert.deepEqual(await stats(), { active: "4", due: "0", cycles: "3" });
  assert.equal(await page.locator("#review-due-list").isVisible(), false);
  assert.equal(await page.locator("#review-completed-list .review-completed-card").count(), 3);
  assert.equal(await page.locator("#review-completed-empty").isVisible(), false);
  assert.equal(await page.locator("#review-empty").isVisible(), true);
  assert.equal(await page.locator("#review-empty-title").textContent(), "今天没有需要复习的记忆条目");
  assert.match(await page.locator("#review-empty-description").textContent(), /下一次复习在 1 天后。还有 4 条记忆在周期中/);

  await page.clock.setSystemTime(new Date(now.getTime() + 2 * DAY));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page.waitForTimeout(600);
  assert.deepEqual(await stats(), { active: "4", due: "2", cycles: "3" });
  assert.deepEqual(await dueTitles(), ["昨天的记忆", "今天加入"]);
  assert.equal(await reviewCard("今天加入").locator(".review-card-days").textContent(), "已记忆 2 天");
  assert.deepEqual((await checks(reviewCard("今天加入"))).map(item => item.cls), ["review-check is-due", "review-check is-locked", "review-check is-locked", "review-check is-locked"]);
  assert.equal((await schedule()).length, 4);
  assert.ok(!(await page.locator("#review-chart .review-axis-label").allTextContents()).includes("20天"));

  await page.locator("#learning-theme-toggle").click();
  await page.waitForTimeout(350);
  await settle();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "dark");
  const darkPanel = await page.locator(".review-chart-panel").evaluate(node => getComputedStyle(node).backgroundColor);
  assert.match(darkPanel, /rgba?\(/, "深色记忆面板保留玻璃底");
  await hideToast();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(dataDirectory, "review-dark.png"), fullPage: true });
  await page.locator("#learning-theme-toggle").click();
  await page.waitForTimeout(350);
  await settle();

  for (const width of [768, 375, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `艾宾浩斯页面水平溢出 ${width}`);
    const layout = await page.evaluate(() => {
      const stats = document.querySelector(".review-stats");
      const chart = document.querySelector("#review-chart");
      const card = document.querySelector("#review-due-list .review-card");
      const buttons = card ? [...card.querySelectorAll(".review-check")].map(node => node.getBoundingClientRect()) : [];
      const completedPanel = document.querySelector(".review-completed-panel");
      const completedExample = document.querySelector("#review-completed-list .review-completed-card");
      return {
        statsColumns: getComputedStyle(stats).gridTemplateColumns.split(" ").length,
        chartWidth: chart.getBoundingClientRect().width,
        chartRight: chart.getBoundingClientRect().right,
        cardRight: card?.getBoundingClientRect().right ?? 0,
        completedRight: completedPanel?.getBoundingClientRect().right ?? 0,
        completedCardRight: completedExample?.getBoundingClientRect().right ?? 0,
        buttonsInside: buttons.every(rect => rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth)
      };
    });
    assert.ok(layout.statsColumns === 3 || width > 700, `窄屏统计卡应三列 ${width}`);
    assert.ok(layout.chartWidth > 0 && layout.chartRight <= width, `曲线不应越界 ${width}`);
    assert.ok(layout.cardRight <= width, `记忆卡片不应越界 ${width}`);
    assert.ok(layout.completedRight <= width, `已完成记忆面板不应越界 ${width}`);
    assert.ok(layout.completedCardRight <= width, `已完成记忆卡片不应越界 ${width}`);
    assert.equal(layout.buttonsInside, true, `打卡按钮不应越界 ${width}`);
    if (width === 375) {
      await hideToast();
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(dataDirectory, "review-mobile.png"), fullPage: true });
    }
  }

  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.waitForTimeout(400);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator('.learning-nav-item[data-learning-view="overview"]').click();
  await page.locator("#learning-overview").waitFor({ state: "visible" });
  await page.locator('.learning-nav-item[data-learning-view="review"]').click();
  await page.locator("#review-view").waitFor({ state: "visible" });
  await page.waitForTimeout(250);
  const reducedChartAnimations = await page.evaluate(() => {
    const path = document.querySelector("#review-chart .review-curve-path");
    return {
      path: path?.getAnimations().length || 0,
      points: [...document.querySelectorAll("#review-chart .review-point")].filter(node => node.getAnimations().length > 0).length,
      dash: path?.style.strokeDasharray || ""
    };
  });
  assert.equal(reducedChartAnimations.path, 0, "减少动态效果时不播放曲线绘制");
  assert.equal(reducedChartAnimations.points, 0);
  assert.equal(reducedChartAnimations.dash, "");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result: "independent ebbinghaus passed", dataDirectory }));
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
