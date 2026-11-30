import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createTodoServer } from "../server.mjs";
import { launchBrowser, openTodo } from "./browser-helpers.mjs";

const parent = new URL("./.test-data/", import.meta.url);
await mkdir(parent, { recursive: true });
const dataDirectory = await mkdtemp(path.join(fileURLToPath(parent), "group-delete-"));
const server = createTodoServer({ dataDirectory });
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: "Asia/Shanghai", reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("yijian.workspace.v2")));
  const save = async () => {
    await page.locator("#save-button").click();
    await page.waitForFunction(() => document.querySelector("#save-status").textContent === "已保存到本地");
  };

  await page.goto(base);
  await openTodo(page);
  await page.locator("#add-group-button").click();
  await page.locator("#group-name").fill("工作");
  await page.locator("#group-form .primary-button").click();
  const groupId = await page.locator("#custom-groups .folder-button.active").getAttribute("data-group-id");
  const add = async title => {
    await page.locator("#task-heading").fill(title);
    await page.locator("#task-input").fill("分组删除测试正文");
    await page.locator(".add-button").click();
    return (await state()).tasks.find(task => task.title === title).id;
  };
  const firstId = await add("工作中的待办");
  await add("另一件工作");
  const completedId = await add("会完成的工作");
  const deletedId = await add("会删除的工作");

  await page.locator(`#task-list .task-card[data-id="${completedId}"] .complete-button`).click();
  await page.waitForFunction(id => Boolean(document.querySelector(`#completed-list .task-card[data-id="${id}"]`)), completedId);
  await page.locator(`#task-list .task-card[data-id="${deletedId}"] .delete-button`).click();
  await page.waitForFunction(id => !document.querySelector(`#task-list .task-card[data-id="${id}"]`), deletedId);
  assert.equal(await page.locator(`#custom-groups .folder-button[data-group-id="${groupId}"] .folder-count`).textContent(), "3");
  await save();
  for (const id of [firstId, completedId, deletedId]) await access(path.join(dataDirectory, "工作", `${id}.todo.json`));

  await page.setViewportSize({ width: 320, height: 900 });
  const deleteButton = page.locator(`#custom-groups [data-delete-group="${groupId}"]`);
  assert.equal(await deleteButton.isVisible(), true, "窄屏保留分组删除入口");
  const deleteBox = await deleteButton.boundingBox();
  assert.ok(deleteBox && deleteBox.x >= 0 && deleteBox.x + deleteBox.width <= 320, "分组删除按钮不越界");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "窄屏无横向溢出");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(120);

  await deleteButton.click();
  await page.locator("#group-delete-dialog").waitFor({ state: "visible" });
  assert.match(await page.locator("#group-delete-description").textContent(), /「工作」分组中的 4 件待办/);
  assert.match(await page.locator("#group-delete-description").textContent(), /不会被删除/);
  assert.match(await page.locator("#group-delete-warning").textContent(), /都会保留/);
  await page.screenshot({ path: path.join(dataDirectory, "group-delete-dialog.png") });
  await page.locator("#group-delete-cancel").click();
  await page.locator("#group-delete-dialog").waitFor({ state: "hidden" });
  assert.equal(await page.locator(`#custom-groups [data-group-id="${groupId}"]`).count(), 1, "取消后分组保留");

  await deleteButton.click();
  await page.locator("#group-delete-dialog").waitFor({ state: "visible" });
  await page.locator("#group-delete-confirm").click();
  await page.locator("#group-delete-dialog").waitFor({ state: "hidden" });
  assert.equal(await page.locator(`#custom-groups [data-group-id="${groupId}"]`).count(), 0, "确认后分组移除");
  assert.equal(await page.locator("#page-title").textContent(), "全部待办.");
  assert.match(await page.locator("#toast").textContent(), /已删除分组「工作」/);
  const deletedState = await state();
  assert.equal(deletedState.groups.length, 0);
  assert.ok(deletedState.tasks.every(task => task.groupId === null), "分组内待办全部移至未分组");
  assert.equal(deletedState.tasks.find(task => task.id === completedId).completed, true);
  assert.ok(deletedState.tasks.find(task => task.id === deletedId).deletedAt > 0);
  assert.match(await page.locator(`#task-list .task-card[data-id="${firstId}"] .card-tag`).textContent(), /未分组/);

  await save();
  const manifest = JSON.parse(await readFile(path.join(dataDirectory, ".todo-workspace.json"), "utf8"));
  assert.equal(manifest.state.groups.length, 0);
  assert.ok(manifest.state.tasks.every(task => task.groupId === null));
  for (const id of [firstId, completedId, deletedId]) await access(path.join(dataDirectory, `${id}.todo.json`));
  await assert.rejects(access(path.join(dataDirectory, "工作")), "空分组文件夹随保存清理");

  await page.reload();
  await openTodo(page);
  assert.equal(await page.locator("#custom-groups .folder-button").count(), 0, "刷新后分组仍删除");
  const restored = await state();
  assert.equal(restored.groups.length, 0);
  assert.equal(restored.tasks.find(task => task.id === completedId).completed, true);
  assert.ok(restored.tasks.find(task => task.id === deletedId).deletedAt > 0);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ result: "group delete passed", dataDirectory }));
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
