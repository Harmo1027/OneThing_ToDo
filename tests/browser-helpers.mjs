import { createRequire } from "node:module";
import { existsSync } from "node:fs";

const require = createRequire(import.meta.url);
const PLAYWRIGHT_DEFAULT = "C:/Users/Harmo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright";
const EDGE_DEFAULT = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const EDGE_ALTERNATE = "C:/Program Files/Microsoft/Edge/Application/msedge.exe";

function loadPlaywright() {
  let lastError;
  for (const candidate of [process.env.TODO_PLAYWRIGHT, "playwright", PLAYWRIGHT_DEFAULT].filter(Boolean)) {
    try { return require(candidate); } catch (error) { lastError = error; }
  }
  throw new Error(`未找到 Playwright，请安装或设置 TODO_PLAYWRIGHT。${lastError ? `\n${lastError.message}` : ""}`);
}

const { chromium } = loadPlaywright();

export async function launchBrowser() {
  const executablePath = [process.env.TODO_EDGE, EDGE_DEFAULT, EDGE_ALTERNATE].filter(Boolean).find(candidate => existsSync(candidate));
  return chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
}

export async function enterTodoApp(page) {
  if (await page.locator("#portal-view").isVisible()) {
    await page.locator('#portal-view [data-entry="todo"]').click();
  }
  await page.locator("#app-shell").waitFor({ state: "visible" });
}

export async function enterLearningApp(page) {
  if (await page.locator("#portal-view").isVisible()) {
    await page.locator('#portal-view [data-entry="learning"]').click();
  }
  await page.locator("#learning-shell").waitFor({ state: "visible" });
}

export async function openLearningView(page, view) {
  await enterLearningApp(page);
  await page.locator(`.learning-nav-item[data-learning-view="${view}"]`).click();
  const target = view === "review" ? "#review-view" : view === "focus" ? "#focus-view" : "#learning-overview";
  await page.locator(target).waitFor({ state: "visible" });
}

export async function openTodo(page) {
  await enterTodoApp(page);
  await page.locator('#workspace-switcher [data-workspace="todo"]').click();
  await page.locator("#todo-view").waitFor({ state: "visible" });
}

export async function openDaily(page) {
  await enterTodoApp(page);
  await page.locator("#daily-button").click();
  await page.locator("#daily-dialog").waitFor({ state: "visible" });
}

export async function openCalendar(page) {
  await enterTodoApp(page);
  await page.locator('#workspace-switcher [data-workspace="calendar"]').click();
  await page.locator("#calendar-view").waitFor({ state: "visible" });
}
