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
