import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createTodoServer } from "./server.mjs";
import { openTodo } from "./test-browser-helpers.mjs";

const { chromium } = createRequire(import.meta.url)(process.env.TODO_PLAYWRIGHT || "C:/Users/Harmo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright");
const parent = new URL("./.test-data/", import.meta.url);
await mkdir(parent, { recursive: true });
const dataDirectory = await mkdtemp(path.join(fileURLToPath(parent), "trash-"));
const now = Date.now();
const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const today = dateKey(new Date());
const task = (id, title, groupId, overrides = {}) => ({
  id,
  title,
  content: `${title}的正文`,
  groupId,
  completed: false,
  completedAt: 0,
  deletedAt: 0,
  reviews: [0, 0, 0, 0],
  attachments: [],
  createdAt: now - 3 * 86400000,
  pinnedAt: 0,
  collapsed: false,
  dueDate: null,
  priority: "normal",
  homework: false,
  longTerm: false,
  ...overrides
});
const seed = {
  version: 2,
  modifiedAt: now,
  groups: [{ id: "group-work", name: "工作" }, { id: "group-study", name: "学习" }],
  tasks: [
    task("task-urgent", "紧急待办", "group-work", { dueDate: today }),
    task("task-done", "已完成待办", "group-study", { completed: true, completedAt: now - 86400000 }),
    task("task-keep", "保留待办", "group-work"),
    task("task-attachment", "带附件待办", "group-work", { attachments: [{ id: "attach-1", name: "资料.pdf", size: 1024, ext: "pdf" }] })
  ],
  dailyTasks: []
};
const server = createTodoServer({ dataDirectory });
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, timezoneId: "Asia/Shanghai", reducedMotion: "reduce" });
  await context.addInitScript(state => {
    if (!localStorage.getItem("yijian.workspace.v2")) localStorage.setItem("yijian.workspace.v2", JSON.stringify(state));
  }, seed);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const cache = () => page.evaluate(() => JSON.parse(localStorage.getItem("yijian.workspace.v2")));
  const cachedTask = async id => (await cache()).tasks.find(task => task.id === id);
  const card = (root, id) => page.locator(`${root} .task-card[data-id="${id}"]`);
  const navAll = page.locator('#system-groups [data-group-id="all"]');
  const navDone = page.locator('#system-groups [data-group-id="done"]');
  const navDeleted = page.locator('#system-groups [data-group-id="deleted"]');
  const deletedCount = () => navDeleted.locator(".folder-count").textContent();
  const toast = async text => page.waitForFunction(message => document.querySelector("#toast").textContent.includes(message), text, { timeout: 6000 });
  const openTrash = async () => {
    await navDeleted.click();
    await page.locator("#todo-view.is-trash-view").waitFor({ state: "visible" });
  };
  const savePathReady = () => page.waitForFunction(() => document.querySelector("#save-path").textContent.includes("trash-"), null, { timeout: 10000 });

  await page.goto(base);
  await openTodo(page);
  await savePathReady();
  assert.equal(await navDeleted.count(), 1, "侧栏存在已删除入口");
  assert.equal(await deletedCount(), "0");
  assert.equal(await navAll.locator(".folder-count").textContent(), "4");
  assert.equal(await navDone.locator(".folder-count").textContent(), "1");
  assert.equal(await page.locator("#urgent-count").textContent(), "1");

  await card("#task-list", "task-urgent").locator(".delete-button").click();
  await toast("已移入已删除");
  assert.ok((await cachedTask("task-urgent")).deletedAt > 0, "删除写入 deletedAt");
  assert.equal(await deletedCount(), "1");
  assert.equal(await navAll.locator(".folder-count").textContent(), "3");
  assert.equal(await page.locator("#urgent-count").textContent(), "0", "已删除任务移出紧迫区");
  assert.equal(await page.locator('#task-list .task-card[data-id="task-urgent"]').count(), 0);

  await page.locator('#workspace-switcher [data-workspace="calendar"]').click();
  await page.locator("#calendar-view").waitFor({ state: "visible" });
  assert.equal(await page.locator("#calendar-agenda-count").textContent(), "0", "已删除任务不再出现在日历");
  await openTodo(page);

  await page.locator("#save-button").click();
  await toast("已保存到");
  const manifest = JSON.parse(await readFile(path.join(dataDirectory, ".todo-workspace.json"), "utf8"));
  assert.ok(manifest.state.tasks.find(item => item.id === "task-urgent").deletedAt > 0, "本地文件保存删除状态");
  await page.reload();
  await openTodo(page);
  await savePathReady();
  assert.equal(await deletedCount(), "1", "刷新后已删除数量保留");

  await openTrash();
  assert.equal(await page.locator("#page-title").textContent(), "已删除.");
  assert.equal(await page.locator("#add-form").isVisible(), false);
  assert.equal(await page.locator("#list-toolbar").isVisible(), true);
  assert.equal(await page.locator("#clear-trash").isVisible(), true);
  assert.equal(await page.locator("#pinned-panel").isVisible(), false);
  assert.equal(await page.locator("#task-list .task-card").count(), 1);
  const deletedCard = card("#task-list", "task-urgent");
  assert.equal(await deletedCard.getAttribute("class").then(value => value.includes("is-deleted")), true);
  assert.equal(await deletedCard.getAttribute("draggable"), "false");
  assert.equal(await deletedCard.locator(".restore-button").count(), 1);
  assert.equal(await deletedCard.locator(".purge-button").count(), 1);
  assert.equal(await deletedCard.locator(".edit-button").count(), 0);
  assert.equal(await deletedCard.locator(".move-select").count(), 0);
  await deletedCard.locator(".task-content").click();
  await page.locator("#task-preview-dialog").waitFor({ state: "visible" });
  assert.equal(await page.locator("#task-preview-meta .deleted-badge").textContent(), "已删除");
  assert.equal(await page.locator("#task-preview-attach").isVisible(), false, "已删除待办不能继续添加附件");
  await page.screenshot({ path: path.join(dataDirectory, "trash-preview.png") });
  await page.locator("#task-preview-close").click();
  await page.locator("#task-preview-dialog").waitFor({ state: "hidden" });

  await deletedCard.locator(".restore-button").click();
  await toast("已恢复待办");
  assert.equal(await deletedCount(), "0");
  assert.equal((await cachedTask("task-urgent")).deletedAt, 0);
  assert.equal(await page.locator("#task-list .task-card").count(), 0);
  assert.equal(await page.locator("#empty-title").textContent(), "已删除区域是空的");
  await navAll.click();
  assert.equal(await card("#task-list", "task-urgent").count(), 1, "恢复后回到原分组");
  assert.equal(await page.locator("#urgent-count").textContent(), "1");

  await navDone.click();
  await card("#completed-list", "task-done").locator(".delete-button").click();
  await toast("已移入已删除");
  assert.equal(await navDone.locator(".folder-count").textContent(), "0");
  assert.equal(await deletedCount(), "1");
  await openTrash();
  const completedDeletedCard = card("#task-list", "task-done");
  assert.match(await completedDeletedCard.getAttribute("class"), /is-completed/);
  assert.match(await completedDeletedCard.getAttribute("class"), /is-deleted/);
  await completedDeletedCard.locator(".restore-button").click();
  await toast("已恢复待办");
  await navDone.click();
  assert.equal(await card("#completed-list", "task-done").count(), 1, "恢复已完成待办时保留完成状态");

  await navAll.click();
  await card("#task-list", "task-keep").locator(".delete-button").click();
  await toast("已移入已删除");
  await openTrash();
  await card("#task-list", "task-keep").locator(".purge-button").click();
  await page.locator("#purge-dialog").waitFor({ state: "visible" });
  assert.match(await page.locator("#purge-dialog-description").textContent(), /保留待办/);
  await page.screenshot({ path: path.join(dataDirectory, "trash-purge-dialog.png") });
  await page.locator("#purge-cancel").click();
  await page.locator("#purge-dialog").waitFor({ state: "hidden" });
  assert.equal(await card("#task-list", "task-keep").count(), 1, "取消彻底删除保留待办");
  await card("#task-list", "task-keep").locator(".purge-button").click();
  await page.locator("#purge-confirm").click();
  await page.locator("#purge-dialog").waitFor({ state: "hidden" });
  await toast("已彻底删除");
  assert.equal(await cachedTask("task-keep"), undefined);
  assert.equal(await deletedCount(), "0");

  await navAll.click();
  await card("#task-list", "task-attachment").locator(".delete-button").click();
  await toast("已移入已删除");
  await openTrash();
  await page.locator("#clear-trash").click();
  await page.locator("#purge-dialog").waitFor({ state: "visible" });
  assert.match(await page.locator("#purge-dialog-warning").textContent(), /1 个附件/);
  await page.locator("#purge-confirm").click();
  await page.locator("#purge-dialog").waitFor({ state: "hidden" });
  await toast("已清空");
  assert.equal(await cachedTask("task-attachment"), undefined);
  assert.equal(await (await cache()).tasks.some(task => task.deletedAt > 0), false);
  assert.equal(await page.locator("#task-list .task-card").count(), 0);

  await navAll.click();
  await card("#task-list", "task-urgent").locator(".delete-button").click();
  await toast("已移入已删除");
  await openTrash();
  await page.setViewportSize({ width: 375, height: 900 });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "移动端不横向溢出");
  for (const selector of [".restore-button", ".purge-button", "#clear-trash"]) {
    const box = await page.locator(selector).boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 375, `${selector} 在移动端可见`);
  }
  await page.screenshot({ path: path.join(dataDirectory, "trash-mobile.png") });

  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result: "trash passed", dataDirectory }));
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
