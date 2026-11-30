(() => {
  "use strict";
  const STORAGE_KEY = "yijian.workspace.v2";
  const LEGACY_KEY = "yijian.todos.v1";
  const $ = selector => document.querySelector(selector);
  const portalView = $("#portal-view");
  const appShell = $("#app-shell");
  const learningShell = $("#learning-shell");
  const learningOverview = $("#learning-overview");
  const learningBreadcrumbCurrent = $("#learning-breadcrumb-current");
  const learningNavItems = [...document.querySelectorAll(".learning-nav-item[data-learning-view]")];
  const timetableView = $("#timetable-view");
  const timetableEmpty = $("#timetable-empty");
  const timetableContent = $("#timetable-content");
  const timetableTerm = $("#timetable-term");
  const timetableGrid = $("#timetable-grid");
  const timetableWeekSelect = $("#timetable-week");
  const timetableSummary = $("#timetable-summary");
  const timetableSubtitle = $("#timetable-subtitle");
  const timetableDayTabs = $("#timetable-day-tabs");
  const timetableDayList = $("#timetable-day-list");
  const timetableFile = $("#timetable-file");
  const knowledgeView = $("#knowledge-view");
  const knowledgeList = $("#knowledge-list");
  const knowledgeEmpty = $("#knowledge-empty");
  const knowledgeSummary = $("#knowledge-summary");
  const knowledgeRecordCount = $("#knowledge-record-count");
  const knowledgeCourseCount = $("#knowledge-course-count");
  const knowledgeReviewCount = $("#knowledge-review-count");
  const studyDialog = $("#study-dialog");
  const studyForm = $("#study-form");
  const studyCourseCode = $("#study-course-code");
  const studyCourseName = $("#study-course-name");
  const studyCourseTeacher = $("#study-course-teacher");
  const studyCourseLocation = $("#study-course-location");
  const studyCoursePeriod = $("#study-course-period");
  const studyDate = $("#study-date");
  const studyContent = $("#study-content");
  const studySyncHint = $("#study-sync-hint");
  const studyError = $("#study-error");
  const portalTodoSummary = $("#portal-todo-summary");
  const portalDate = $("#portal-date");
  const input = $("#task-input");
  const headingInput = $("#task-heading");
  const list = $("#task-list");
  const completedList = $("#completed-list");
  const pinnedList = $("#pinned-list");
  const urgentList = $("#urgent-list");
  const rules = globalThis.TodoRules;
  const markdown = globalThis.TodoMarkdown || {
    hasMarkdown: () => false,
    renderInline: value => String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character])),
    render: value => String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]))
  };
  const specialGroups = [
    { id: "special:homework", field: "homework", name: "作业", icon: "homework" },
    { id: "special:longterm", field: "longTerm", name: "长期事项", icon: "longterm" }
  ];
  const REVIEW_INTERVALS = [1, 3, 7, 15];
  const LEARNING_REVIEWS_KEY = "yijian.learningReviews.v1";
  const TIMETABLE_KEY = "yijian.timetable.v1";
  const TIMETABLE_FORMAT = "yijian.timetable.v1";
  const STUDY_NOTES_KEY = "yijian.studyNotes.v1";
  const LEARNING_ROUTES = { overview: "#learning", timetable: "#learning-timetable", knowledge: "#learning-knowledge", review: "#learning-review", focus: "#learning-focus" };
  const TIMETABLE_DAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const TIMETABLE_PERIODS = [
    { slot: 1, label: "第一节", detail: "1-2 小节", time: "08:30–10:10" },
    { slot: 2, label: "第二节", detail: "3-4 小节", time: "10:30–12:10" },
    { slot: 3, label: "第三节", detail: "5-7 小节", time: "13:30–16:05" },
    { slot: 4, label: "第四节", detail: "8-9 小节", time: "16:25–18:05" },
    { slot: 5, label: "第五节", detail: "10-13 小节", time: "19:00–22:30" }
  ];
  const TIMETABLE_COLORS = ["blue", "teal", "violet", "amber", "rose", "cyan", "lime", "indigo"];
  const specialGroup = id => specialGroups.find(group => group.id === id);
  function readSpecialFields(prefix) { return Object.fromEntries(specialGroups.map(group => [group.field, $(`#${prefix}-${group.field}`).checked])); }
  function resetSpecialFields() { specialGroups.forEach(group => { $(`#task-${group.field}`).checked = activeGroup === group.id; }); }
  const dialog = $("#group-dialog");
  const groupInput = $("#group-name");
  const editDialog = $("#edit-dialog");
  const groupDeleteDialog = $("#group-delete-dialog");
  const groupDeleteDescription = $("#group-delete-description");
  const groupDeleteWarning = $("#group-delete-warning");
  const groupDeleteCancel = $("#group-delete-cancel");
  const groupDeleteConfirm = $("#group-delete-confirm");
  const previewDialog = $("#task-preview-dialog");
  const previewGroup = $("#task-preview-group");
  const previewMeta = $("#task-preview-meta");
  const previewTitle = $("#task-preview-title");
  const previewContent = $("#task-preview-content");
  const previewBody = $(".task-preview-body");
  const previewHint = $("#task-preview-hint");
  const previewCopy = $("#task-preview-copy");
  const previewAttachmentsSection = $("#task-preview-attachments");
  const previewAttachmentGallery = $("#task-preview-attachment-gallery");
  const previewAttachmentsList = $("#task-preview-attachments-list");
  const previewAttachmentsCount = $("#task-preview-attachments-count");
  const previewAttachmentsEmpty = $("#task-preview-attachments-empty");
  const previewAttachButton = $("#task-preview-attach");
  const attachmentInput = $("#attachment-file");
  const exportWorkspaceButton = $("#export-workspace");
  const importWorkspaceButton = $("#import-workspace");
  const importFileInput = $("#workspace-import-file");
  const importDialog = $("#import-dialog");
  const importSummary = $("#import-summary");
  const importError = $("#import-error");
  const importConfirm = $("#import-confirm");
  const importCancel = $("#import-cancel");
  const toggleCards = $("#toggle-cards");
  const toggleCompletedCards = $("#toggle-completed-cards");
  const pinnedPanel = $("#pinned-panel");
  const listHeading = $("#list-heading");
  const startButton = $("#start-button");
  const emptyIconUse = $("#empty-icon-use");
  const emptyIconPlus = $("#empty-icon-plus");
  const clearTrashButton = $("#clear-trash");
  const purgeDialog = $("#purge-dialog");
  const purgeTitle = $("#purge-dialog-title");
  const purgeDescription = $("#purge-dialog-description");
  const purgeWarning = $("#purge-dialog-warning");
  const purgeConfirm = $("#purge-confirm");
  const purgeCancel = $("#purge-cancel");
  const reviewView = $("#review-view");
  const reviewChartHost = $("#review-chart");
  const reviewDueList = $("#review-due-list");
  const reviewEmpty = $("#review-empty");
  const reviewEmptyTitle = $("#review-empty-title");
  const reviewEmptyDescription = $("#review-empty-description");
  const reviewActiveCount = $("#review-active-count");
  const reviewDueCount = $("#review-due-count");
  const reviewCompleteCount = $("#review-complete-count");
  const reviewDueBadge = $("#review-due-badge");
  const reviewCompletedList = $("#review-completed-list");
  const reviewCompletedEmpty = $("#review-completed-empty");
  const reviewCompletedBadge = $("#review-completed-badge");
  const focusView = $("#focus-view");
  const focusMinutesInput = $("#focus-minutes");
  const focusDurationDisplay = $("#focus-duration-display");
  const focusPresetButtons = [...document.querySelectorAll(".focus-presets [data-minutes]")];
  const focusStart = $("#focus-start");
  const focusFeedback = $("#focus-feedback");
  const focusSessionHint = $("#focus-session-hint");
  const focusTaskSelect = $("#focus-task");
  const focusTaskPreview = $("#focus-task-preview");
  const focusTaskPreviewGroup = $("#focus-task-preview-group");
  const focusTaskPreviewDue = $("#focus-task-preview-due");
  const focusTaskPreviewTitle = $("#focus-task-preview-title");
  const focusTaskPreviewContent = $("#focus-task-preview-content");
  const focusOverlay = $("#focus-overlay");
  const focusOverlayContent = $("#focus-overlay-content");
  const focusCountdown = $("#focus-countdown");
  const focusOverlayTotal = $("#focus-overlay-total");
  const focusOverlayProgress = $("#focus-overlay-progress");
  const focusOverlayTask = $("#focus-overlay-task");
  const focusOverlayTaskGroup = $("#focus-overlay-task-group");
  const focusOverlayTaskDue = $("#focus-overlay-task-due");
  const focusOverlayTaskTitle = $("#focus-overlay-task-title");
  const focusOverlayTaskContent = $("#focus-overlay-task-content");
  const focusReenter = $("#focus-reenter");
  const focusExit = $("#focus-exit");
  const focusExitLabel = $("#focus-exit-label");
  const focusHoldHint = $("#focus-hold-hint");
  const focusOverlayStatus = $("#focus-overlay-status");
  let state = { version: 2, modifiedAt: 0, groups: [], tasks: [], dailyTasks: [] };
  let appView = location.hash.startsWith("#learning") ? "learning" : location.hash === "#todo" || location.hash.startsWith("#transfer=") ? "todo" : "portal";
  let learningView = location.hash === "#learning-timetable" ? "timetable" : location.hash === "#learning-knowledge" ? "knowledge" : location.hash === "#learning-review" ? "review" : location.hash === "#learning-focus" ? "focus" : "overview";
  let learningReviews = [];
  let studyNotes = [];
  let studyCourse = null;
  let timetableData = null;
  let timetableWeek = "all";
  let timetableSelectedDay = new Date().getDay() || 7;
  let activeGroup = "all";
  let workspaceView = "calendar";
  let draggingId = null;
  let composing = false;
  let localAvailable = false;
  let saveToken = "";
  let diskRevision = 0;
  let diskModifiedAt = 0;
  let diskState = null;
  let browserAvailable = true;
  let saving = false;
  let toastTimer;
  let editing = null;
  let previewTaskId = "";
  let attachmentTaskId = "";
  let pendingImport = null;
  let pendingPurge = null;
  let pendingGroupDelete = null;
  let previewSourceCard = null;
  let previewAnimation = null;
  let previewClosing = false;
  let copyFeedbackTimer = 0;
  let lastDragEndAt = 0;
  let reviewTodayKey = "";
  const FOCUS_MINUTES_KEY = "yijian.focusMinutes";
  const FOCUS_TASK_KEY = "yijian.focusTaskId";
  const FOCUS_MINUTES_DEFAULT = 25;
  const FOCUS_MINUTES_MIN = 1;
  const FOCUS_MINUTES_MAX = 180;
  const FOCUS_RING_LENGTH = 2 * Math.PI * 132;
  let focusMinutes = FOCUS_MINUTES_DEFAULT;
  let focusTaskId = "";
  let focusTaskSignature = "";
  let focusActive = false;
  let focusStartAt = 0;
  let focusEndAt = 0;
  let focusTotalMs = 0;
  let focusTickTimer = 0;
  let focusEscapeTimer = 0;
  let focusHoldTimer = 0;
  let focusWakeLock = null;
  let focusClickShieldUntil = 0;
  let urgentId = null;
  let urgentPaused = false;
  let urgentHovered = false;
  let prioritySignature = "";
  let dailyDate = "";
  const previewAnimations = new WeakMap();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  // Clip the frost to the visible workspace without changing sticky panel positioning.
  const pageFrost = document.createElement("div");
  pageFrost.className = "page-frost";
  pageFrost.setAttribute("aria-hidden", "true");
  pageFrost.hidden = true;
  document.body.append(pageFrost);
  let frostAnimation = null;
  const workspaceAnimations = new Set();
  let enteringWorkspace = null;
  const PAGE_TRANSITION_MS = 1200;
  const ELEMENT_ENTRANCE_MS = 600;
  let entranceFrame = 0;
  let lastPageKey = "";
  const currentWorkspace = () => $(workspaceView === "calendar" ? "#calendar-view" : "#todo-view");
  function positionWorkspaceFrost() {
    if (pageFrost.hidden) return;
    const rect = currentWorkspace().getBoundingClientRect();
    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    Object.assign(pageFrost.style, {
      left: `${left}px`, top: `${top}px`,
      width: `${Math.max(0, Math.min(innerWidth, rect.right) - left)}px`,
      height: `${Math.max(0, Math.min(innerHeight, rect.bottom) - top)}px`
    });
  }
  window.addEventListener("resize", positionWorkspaceFrost, { passive: true });
  window.addEventListener("scroll", positionWorkspaceFrost, { passive: true });
  function revealWorkspaceElements() {
    const root = currentWorkspace();
    const selector = ".task-card,.calendar-day,.calendar-agenda-item,.review-card,.review-stat,.focus-card,h1,h2,h3,p,button,input,textarea,select,legend,.eyebrow,.count-badge,.drag-caption,.input-caption>span,.board-footer>span,.pinned-footer,.calendar-legend,.calendar-weekdays>span,.calendar-view-label,.calendar-agenda-hint,.always-visible";
    const candidates = [...root.querySelectorAll(selector)];
    const selected = new Set(candidates);
    const elements = candidates.filter(node => {
      if (node.closest("[hidden],.reveal-pending,.is-leaving")) return false;
      for (let parent = node.parentElement; parent !== root; parent = parent.parentElement) if (selected.has(parent)) return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
    }).map(node => ({ node, rect: node.getBoundingClientRect() }))
      .sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);
    // Use visual rows so every element settles before the workspace transition ends.
    const rows = [];
    for (const item of elements) {
      if (!rows.length || item.rect.top - rows.at(-1) > 8) rows.push(item.rect.top);
      item.row = rows.length - 1;
    }
    for (const { node, row } of elements) {
      const animation = node.animate([
        { opacity: 0, translate: "0 12px" },
        { opacity: 1, translate: "0 0" }
      ], { duration: ELEMENT_ENTRANCE_MS, delay: rows.length > 1 ? row / (rows.length - 1) * (PAGE_TRANSITION_MS - ELEMENT_ENTRANCE_MS) : 0, easing: "cubic-bezier(.22,.61,.36,1)", fill: "both" });
      workspaceAnimations.add(animation);
      animation.finished.then(() => { animation.cancel(); workspaceAnimations.delete(animation); }).catch(() => {});
    }
  }
  function clearPageTransition() {
    cancelAnimationFrame(entranceFrame);
    workspaceAnimations.forEach(animation => animation.cancel());
    workspaceAnimations.clear();
    enteringWorkspace?.classList.remove("is-workspace-entering");
    enteringWorkspace = null;
    frostAnimation?.cancel();
    frostAnimation = null;
    pageFrost.hidden = true;
  }
  function playPageTransition() {
    clearPageTransition();
    if (reducedMotion.matches) return;
    enteringWorkspace = currentWorkspace();
    enteringWorkspace.classList.add("workspace-motion-managed");
    enteringWorkspace.classList.add("is-workspace-entering");
    pageFrost.hidden = false;
    positionWorkspaceFrost();
    const animation = pageFrost.animate([
      { backdropFilter: "blur(14px)", opacity: 1 },
      { backdropFilter: "blur(0px)", opacity: 0 }
    ], { duration: PAGE_TRANSITION_MS, easing: "cubic-bezier(.22,.61,.36,1)" });
    frostAnimation = animation;
    entranceFrame = requestAnimationFrame(() => {
      positionWorkspaceFrost();
      revealWorkspaceElements();
    });
    animation.finished.then(() => {
      if (frostAnimation === animation) clearPageTransition();
    }).catch(() => { /* A newer navigation replaces the previous transition. */ });
  }
  reducedMotion.addEventListener("change", () => { if (reducedMotion.matches) clearPageTransition(); });
  const previewObserver = new ResizeObserver(entries => entries.forEach(entry => animatePreview(entry.target)));
  const CARD_RATIOS = [0.8, 0.95, 1, 1.15, 1.3, 1.45];
  function cardRatio(id) {
    let hash = 0;
    for (let index = 0; index < id.length; index++) hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
    return CARD_RATIOS[hash % CARD_RATIOS.length];
  }
  function layoutCard(card) {
    if (!card.isConnected) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    card.style.marginBottom = `${gap}px`;
    card.style.gridRowEnd = `span ${Math.max(1, Math.ceil(card.offsetHeight + gap))}`;
  }
  const masonryObserver = new ResizeObserver(entries => entries.forEach(entry => layoutCard(entry.target)));
  let lastScrollY = window.scrollY;
  let scrollingUp = false;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (y !== lastScrollY) { scrollingUp = y < lastScrollY; lastScrollY = y; }
  }, { passive: true });
  window.addEventListener("resize", () => { list.querySelectorAll(".task-card").forEach(layoutCard); });
  function revealInstant(card) {
    card.style.transition = "none";
    card.classList.replace("reveal-pending", "is-revealed");
    void card.offsetHeight;
    card.style.removeProperty("transition");
  }
  function resetReveal(card) {
    if (!card.isConnected || !card.classList.contains("is-revealed")) return;
    card.style.transition = "none";
    card.classList.replace("is-revealed", "reveal-pending");
    card.style.removeProperty("--reveal-delay");
    void card.offsetHeight;
    card.style.removeProperty("transition");
  }
  const revealObserver = new IntersectionObserver(entries => {
    let batch = 0;
    for (const entry of entries) {
      const card = entry.target;
      if (!entry.isIntersecting || !card.classList.contains("reveal-pending")) continue;
      // 只有向下滚动、卡片从画面底部进入时才做模糊展开；向上滚动从顶部进入时直接清晰。
      if (scrollingUp || entry.boundingClientRect.top < 0) { revealInstant(card); continue; }
      card.style.setProperty("--reveal-delay", `${Math.min(batch++, 6) * 80}ms`);
      card.classList.replace("reveal-pending", "is-revealed");
      card.addEventListener("transitionend", () => card.style.removeProperty("--reveal-delay"), { once: true });
    }
  }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
  const rearmObserver = new IntersectionObserver(entries => {
    if (reducedMotion.matches) return;
    for (const entry of entries) {
      // 完全从下方离开视野后重新进入待展开状态；从顶部离开的卡片继续保持清晰。
      if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) resetReveal(entry.target);
    }
  }, { threshold: 0 });
  const THEME_KEY = "yijian.theme";
  const themeButtons = [...document.querySelectorAll("[data-theme-toggle]")];
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  function savedTheme() {
    try { const value = localStorage.getItem(THEME_KEY); return value === "dark" || value === "light" ? value : null; } catch { return null; }
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const label = theme === "dark" ? "切换到浅色模式" : "切换到深色模式";
    for (const button of themeButtons) {
      button.setAttribute("aria-pressed", String(theme === "dark"));
      button.title = label;
      button.setAttribute("aria-label", label);
    }
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#14181f" : "#0078d4";
  }
  applyTheme(savedTheme() || (systemDark.matches ? "dark" : "light"));
  for (const button of themeButtons) button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch { /* 存储不可用时仅本次页面生效 */ }
    applyTheme(next);
    if (appView === "todo") playPageTransition();
  });
  systemDark.addEventListener("change", event => { if (!savedTheme()) applyTheme(event.matches ? "dark" : "light"); });

  const BACKGROUND_KEY = "yijian.background.v1";
  const BACKGROUND_BLUR_KEY = "yijian.backgroundBlur.v1";
  const CARD_BLUR_KEY = "yijian.cardBlur.v1";
  const LEGACY_CARD_BLUR_KEY = "yijian.cardBlurBoost";
  const CARD_TRANSPARENCY_KEY = "yijian.cardTransparency.v1";

  const BACKGROUND_BLUR_DEFAULT = 20;
  const BACKGROUND_BLUR_MAX = 40;
  const CARD_BLUR_DEFAULT = 26;
  const CARD_BLUR_MIN = 0;
  const CARD_BLUR_MAX = 80;
  const LEGACY_CARD_BLUR_BOOST = 14;
  const CARD_TRANSPARENCY_DEFAULT = 38;
  const CARD_TRANSPARENCY_MIN = 0;
  const CARD_TRANSPARENCY_MAX = 80;
  const CARD_TRANSPARENCY_BASE = 100 - CARD_TRANSPARENCY_DEFAULT;
  const backgroundButton = $("#background-button");
  const backgroundDialog = $("#background-dialog");
  const backgroundPreview = $("#background-preview");
  const backgroundPreviewImage = $("#background-preview-image");
  const backgroundFile = $("#background-file");
  const backgroundStatus = $("#background-status");
  const backgroundRemove = $("#background-remove");
  const backgroundBlurControl = $("#background-blur-control");
  const backgroundBlurInput = $("#background-blur");
  const backgroundBlurValue = $("#background-blur-value");
  const cardBlurInput = $("#card-blur");
  const cardBlurValue = $("#card-blur-value");
  const cardTransparencyInput = $("#card-transparency");
  const cardTransparencyValue = $("#card-transparency-value");
  let backgroundImage = "";
  let backgroundBlur = BACKGROUND_BLUR_DEFAULT;
  let cardBlur = CARD_BLUR_DEFAULT;
  let cardTransparency = CARD_TRANSPARENCY_DEFAULT;
  const validBackground = value => typeof value === "string" && value.length < 4000000 && /^data:image\/(?:webp|jpeg|png);base64,[a-z0-9+/=]+$/i.test(value);
  const normalizeBackgroundBlur = value => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(BACKGROUND_BLUR_MAX, Math.max(0, Math.round(number / 2) * 2)) : BACKGROUND_BLUR_DEFAULT;
  };
  const normalizeCardBlur = value => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(CARD_BLUR_MAX, Math.max(CARD_BLUR_MIN, Math.round(number / 2) * 2)) : CARD_BLUR_DEFAULT;
  };
  const normalizeCardTransparency = value => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(CARD_TRANSPARENCY_MAX, Math.max(CARD_TRANSPARENCY_MIN, Math.round(number / 2) * 2)) : CARD_TRANSPARENCY_DEFAULT;
  };
  function readCardBlurSetting() {
    try {
      const raw = localStorage.getItem(CARD_BLUR_KEY);
      if (raw !== null && raw !== "") return normalizeCardBlur(raw);
      const savedBackground = localStorage.getItem(BACKGROUND_KEY) || "";
      const savedBlur = localStorage.getItem(BACKGROUND_BLUR_KEY);
      const blur = savedBlur === null || savedBlur === "" ? BACKGROUND_BLUR_DEFAULT : normalizeBackgroundBlur(savedBlur);
      const base = validBackground(savedBackground) ? Math.max(26, blur + 6) : 26;
      const legacyBoost = localStorage.getItem(LEGACY_CARD_BLUR_KEY) === "1" ? LEGACY_CARD_BLUR_BOOST : 0;
      const initial = normalizeCardBlur(base + legacyBoost);
      try { localStorage.setItem(CARD_BLUR_KEY, String(initial)); } catch { /* 存储不可用时仅本次生效 */ }
      return initial;
    } catch { return CARD_BLUR_DEFAULT; }
  }
  function readCardTransparencySetting() {
    try {
      const raw = localStorage.getItem(CARD_TRANSPARENCY_KEY);
      return raw === null || raw === "" ? CARD_TRANSPARENCY_DEFAULT : normalizeCardTransparency(raw);
    } catch { return CARD_TRANSPARENCY_DEFAULT; }
  }
  function syncBackgroundBlur() {
    const active = Boolean(backgroundImage);
    backgroundBlurInput.disabled = !active;
    backgroundBlurControl.classList.toggle("is-disabled", !active);
    backgroundBlurInput.value = String(backgroundBlur);
    backgroundBlurValue.textContent = `${backgroundBlur} px`;
    cardBlurInput.value = String(cardBlur);
    cardBlurValue.textContent = `${cardBlur} px`;
    if (active) document.documentElement.style.setProperty("--bg-blur", `${backgroundBlur}px`);
    else document.documentElement.style.removeProperty("--bg-blur");
    if (active || cardBlur !== CARD_BLUR_DEFAULT) document.documentElement.style.setProperty("--card-blur", `${cardBlur}px`);
    else document.documentElement.style.removeProperty("--card-blur");
  }
  function syncCardTransparency() {
    const alphaScale = (100 - cardTransparency) / CARD_TRANSPARENCY_BASE;
    const gradientScale = Math.min(1, alphaScale);
    cardTransparencyInput.value = String(cardTransparency);
    cardTransparencyValue.textContent = `${cardTransparency}%`;
    document.documentElement.style.setProperty("--card-alpha-scale", alphaScale.toFixed(4));
    document.documentElement.style.setProperty("--card-gradient-scale", gradientScale.toFixed(4));
  }
  function applyBackground(image) {
    backgroundImage = validBackground(image) ? image : "";
    if (backgroundImage) {
      document.documentElement.dataset.background = "custom";
      document.documentElement.style.setProperty("--custom-bg-image", `url("${backgroundImage}")`);
    } else {
      delete document.documentElement.dataset.background;
      document.documentElement.style.removeProperty("--custom-bg-image");
    }
    backgroundButton.classList.toggle("is-active", Boolean(backgroundImage));
    const label = backgroundImage ? "更换自定义背景" : "自定义背景";
    backgroundButton.title = label;
    backgroundButton.setAttribute("aria-label", label);
    backgroundPreview.classList.toggle("has-image", Boolean(backgroundImage));
    if (backgroundImage) backgroundPreviewImage.src = backgroundImage;
    else backgroundPreviewImage.removeAttribute("src");
    backgroundRemove.disabled = !backgroundImage;
    syncBackgroundBlur();
  }
  function readBackground() {
    let saved = "", savedBlur = null;
    try {
      saved = localStorage.getItem(BACKGROUND_KEY) || "";
      savedBlur = localStorage.getItem(BACKGROUND_BLUR_KEY);
    } catch { /* 存储不可用时只使用默认背景 */ }
    backgroundBlur = savedBlur === null || savedBlur === "" ? BACKGROUND_BLUR_DEFAULT : normalizeBackgroundBlur(savedBlur);
    applyBackground(saved);
  }
  function loadBackgroundImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("无法读取这张图片，请换一张试试"));
      reader.onload = () => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("无法读取这张图片，请换一张试试"));
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function encodeBackground(image, maxSide, quality) {
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("当前浏览器无法处理图片");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", quality);
  }
  async function setBackgroundFromFile(file) {
    if (!file || !file.type.startsWith("image/")) throw new Error("请选择图片文件");
    if (file.size > 30 * 1024 * 1024) throw new Error("图片超过 30MB，请换一张更小的图片");
    const image = await loadBackgroundImage(file);
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("图片尺寸无效，请换一张试试");
    let encoded = encodeBackground(image, 2200, .84);
    if (encoded.length >= 3000000) encoded = encodeBackground(image, 1600, .74);
    if (encoded.length >= 3000000) encoded = encodeBackground(image, 1280, .66);
    if (encoded.length >= 3000000) throw new Error("图片压缩后仍然较大，请换一张更小的图片");
    try { localStorage.setItem(BACKGROUND_KEY, encoded); }
    catch { throw new Error("浏览器存储空间不足，背景未保存，请换一张更小的图片"); }
    applyBackground(encoded);
  }
  function closeBackgroundDialog() {
    closeSourceDialog(backgroundDialog, backgroundButton);
  }
  backgroundButton.addEventListener("click", () => {
    if (backgroundDialog.open) return;
    backgroundStatus.classList.remove("is-error");
    backgroundStatus.textContent = "";
    backgroundDialog.showModal();
    animateSourceDialogOpen(backgroundDialog, backgroundButton);
  });
  $("#background-close").addEventListener("click", closeBackgroundDialog);
  $("#background-done").addEventListener("click", closeBackgroundDialog);
  backgroundDialog.addEventListener("cancel", event => { event.preventDefault(); closeBackgroundDialog(); });
  backgroundDialog.addEventListener("close", () => { clearSourceDialogMotion(backgroundDialog); backgroundButton.focus({ preventScroll: true }); });
  $("#background-pick").addEventListener("click", () => backgroundFile.click());
  backgroundFile.addEventListener("change", async () => {
    const file = backgroundFile.files?.[0];
    backgroundFile.value = "";
    if (!file) return;
    const pick = $("#background-pick");
    pick.disabled = true;
    backgroundStatus.classList.remove("is-error");
    backgroundStatus.textContent = "正在压缩图片…";
    try {
      await setBackgroundFromFile(file);
      backgroundStatus.textContent = "背景已更新，可调节下方磨砂强度。";
      notify("已应用自定义背景");
    } catch (error) {
      backgroundStatus.textContent = error.message;
      backgroundStatus.classList.add("is-error");
    } finally {
      pick.disabled = false;
    }
  });
  backgroundBlurInput.addEventListener("input", () => {
    backgroundBlur = normalizeBackgroundBlur(backgroundBlurInput.value);
    syncBackgroundBlur();
    try { localStorage.setItem(BACKGROUND_BLUR_KEY, String(backgroundBlur)); } catch { /* 存储不可用时仅本次页面生效 */ }
  });
  backgroundRemove.addEventListener("click", () => {
    try { localStorage.removeItem(BACKGROUND_KEY); } catch { /* 存储不可用时仅本次页面移除 */ }
    applyBackground("");
    backgroundStatus.classList.remove("is-error");
    backgroundStatus.textContent = "已恢复默认背景。";
    notify("已移除自定义背景");
  });
  cardBlurInput.addEventListener("input", () => {
    cardBlur = normalizeCardBlur(cardBlurInput.value);
    try { localStorage.setItem(CARD_BLUR_KEY, String(cardBlur)); } catch { /* 存储不可用时仅本次页面生效 */ }
    syncBackgroundBlur();
  });
  cardTransparencyInput.addEventListener("input", () => {
    cardTransparency = normalizeCardTransparency(cardTransparencyInput.value);
    try { localStorage.setItem(CARD_TRANSPARENCY_KEY, String(cardTransparency)); } catch { /* 存储不可用时仅本次页面生效 */ }
    syncCardTransparency();
  });
  cardBlur = readCardBlurSetting();
  cardTransparency = readCardTransparencySetting();
  readBackground();
  syncCardTransparency();

  function animatePreview(preview) {
    previewAnimations.get(preview)?.cancel();
    previewAnimations.delete(preview);
    if (!preview.isConnected) return;
    const track = preview.firstElementChild;
    const text = track.firstElementChild;
    const copy = track.lastElementChild;
    const distance = text.getBoundingClientRect().width + 28;
    const overflowing = text.getBoundingClientRect().width > preview.clientWidth + 1;
    copy.hidden = !overflowing || reducedMotion.matches;
    preview.classList.toggle("is-scrolling", overflowing && !reducedMotion.matches);
    if (!overflowing || reducedMotion.matches) return;
    const animation = track.animate([
      { transform: "translateX(0)", offset: 0 },
      { transform: "translateX(0)", offset: .08 },
      { transform: `translateX(-${distance}px)`, offset: 1 }
    ], { duration: Math.max(8000, distance / 28 * 1000), iterations: Infinity, easing: "linear" });
    previewAnimations.set(preview, animation);
    if (preview.matches(":hover") || preview.contains(document.activeElement)) animation.pause();
  }
  function collapsedPreview(content) {
    const text = content.replace(/\s+/g, " ").trim();
    const preview = element("div", "collapsed-preview");
    preview.tabIndex = 0;
    preview.title = text;
    preview.setAttribute("role", "group");
    preview.setAttribute("aria-label", `待办内容：${text}`);
    const track = element("span", "collapsed-preview-track");
    const primary = element("span", "collapsed-preview-text", text);
    const copy = element("span", "collapsed-preview-copy", text);
    copy.setAttribute("aria-hidden", "true");
    copy.hidden = true;
    track.append(primary, copy);
    preview.append(track);
    const updatePlayback = () => {
      const animation = previewAnimations.get(preview);
      if (!animation) return;
      if (preview.matches(":hover") || preview.contains(document.activeElement)) animation.pause();
      else animation.play();
    };
    for (const event of ["mouseenter", "mouseleave", "focusin", "focusout"]) preview.addEventListener(event, updatePlayback);
    return preview;
  }
  function releasePreviews(root) {
    root.querySelectorAll(".collapsed-preview").forEach(preview => {
      previewObserver.unobserve(preview);
      previewAnimations.get(preview)?.cancel();
      previewAnimations.delete(preview);
    });
  }
  function replaceCards(root, cards) {
    releasePreviews(root);
    if (root === list) root.querySelectorAll(".task-card").forEach(card => { masonryObserver.unobserve(card); revealObserver.unobserve(card); rearmObserver.unobserve(card); });
    root.replaceChildren(...cards);
    root.querySelectorAll(".collapsed-preview").forEach(preview => previewObserver.observe(preview));
    if (root === list) cards.forEach(card => {
      layoutCard(card);
      masonryObserver.observe(card);
      revealObserver.observe(card);
      rearmObserver.observe(card);
      if (!card.classList.contains("reveal-pending")) return;
      // 渲染时已经在画面里（首屏或重渲染）的卡片直接清晰显示，模糊只留给向下滚动进入的卡片。
      if (card.getBoundingClientRect().top < window.innerHeight) revealInstant(card);
    });
  }
  function landCard(root, id) {
    if (reducedMotion.matches) return;
    const card = [...root.children].find(item => item.dataset.id === id);
    if (!card) return;
    card.classList.add("is-landing");
    card.addEventListener("animationend", event => {
      if (event.animationName === "card-land-spring") card.classList.remove("is-landing");
    }, { once: true });
  }
  reducedMotion.addEventListener("change", () => {
    document.querySelectorAll(".collapsed-preview").forEach(animatePreview);
    if (reducedMotion.matches) document.querySelectorAll("#task-list .reveal-pending").forEach(card => {
      card.style.removeProperty("--reveal-delay");
      revealInstant(card);
    });
    else list.querySelectorAll(".task-card").forEach(card => {
      if (card.getBoundingClientRect().top >= window.innerHeight) resetReveal(card);
    });
  });

  function notify(message) {
    clearTimeout(toastTimer);
    $("#toast").textContent = message;
    $("#toast").classList.add("visible");
    toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2600);
  }
  const makeId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const validTime = value => Number.isFinite(value) && value >= 0 && value <= 8640000000000000;
  const isDeleted = task => Boolean(task?.deletedAt > 0);
  function normalize(raw) {
    if (!raw || raw.version !== 2 || !Array.isArray(raw.groups) || !Array.isArray(raw.tasks)) throw new Error("保存数据格式不正确");
    const groups = [];
    const groupIds = new Set();
    const names = new Set();
    for (const group of raw.groups) {
      if (!group || typeof group.id !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(group.id) || !validGroupName(group.name) || groupIds.has(group.id) || names.has(group.name.toLowerCase())) continue;
      groups.push({ id: group.id, name: group.name });
      groupIds.add(group.id);
      names.add(group.name.toLowerCase());
    }
    const ids = new Set();
    const tasks = raw.tasks.filter(task => {
      if (!task || typeof task.id !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(task.id) || ids.has(task.id) || typeof task.title !== "string" || (task.content !== undefined && typeof task.content !== "string") || !(task.title.trim() || task.content?.trim()) || !validTime(task.createdAt)) return false;
      ids.add(task.id);
      return true;
    }).map(task => {
      const completed = task.completed === true;
      const reviews = completed && Array.isArray(task.reviews) && task.reviews.length === 4 && task.reviews.every(validTime) ? task.reviews.slice() : [0, 0, 0, 0];
      const attachmentIds = new Set();
      const attachments = (Array.isArray(task.attachments) ? task.attachments : []).filter(attachment => {
        if (!rules.validAttachment(attachment) || attachmentIds.has(attachment.id)) return false;
        attachmentIds.add(attachment.id);
        return true;
      }).slice(0, rules.MAX_ATTACHMENTS_PER_TASK).map(attachment => ({ id: attachment.id, name: attachment.name, size: attachment.size, ext: attachment.ext.toLowerCase() }));
      return { id: task.id, title: task.content === undefined ? "" : task.title.trim().slice(0, 120), content: (task.content === undefined ? task.title : task.content).trim().slice(0, 5000), collapsed: task.collapsed === true, dueDate: rules.validDueDate(task.dueDate) ? task.dueDate : null, priority: task.priority === "urgent" ? "urgent" : "normal", homework: task.homework === true, longTerm: task.longTerm === true, completed, completedAt: completed && validTime(task.completedAt) ? task.completedAt : 0, deletedAt: validTime(task.deletedAt) ? task.deletedAt : 0, reviews, attachments, createdAt: task.createdAt, pinnedAt: validTime(task.pinnedAt) ? task.pinnedAt : 0, groupId: groupIds.has(task.groupId) ? task.groupId : null };
    });
    const dailyIds = new Set();
    const dailyTasks = (Array.isArray(raw.dailyTasks) ? raw.dailyTasks : []).filter(task => {
      if (!task || typeof task.id !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(task.id) || dailyIds.has(task.id) || typeof task.title !== "string" || !task.title.trim()) return false;
      dailyIds.add(task.id);
      return true;
    }).slice(0, 500).map(task => ({ id: task.id, title: task.title.trim().slice(0, 200), completedOn: rules.validDueDate(task.completedOn) ? task.completedOn : null }));
    return { version: 2, modifiedAt: validTime(raw.modifiedAt) ? raw.modifiedAt : Date.now(), groups, tasks, dailyTasks };
  }
  function validGroupName(name) {
    return typeof name === "string" && name.length > 0 && name.length <= 60 && name === name.trim() && !/[<>:"/\\|?*\u0000-\u001f]/.test(name) && !/[. ]$/.test(name) && !/^\./.test(name) && !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i.test(name) && !["全部待办", "未分组"].includes(name);
  }
  function readBrowser() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) state = normalize(JSON.parse(saved));
      else {
        const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "[]");
        if (Array.isArray(legacy) && legacy.length) state = normalize({ version: 2, modifiedAt: Date.now(), groups: [], tasks: legacy });
      }
    } catch {
      browserAvailable = false;
      notify("浏览器保存不可用，请使用本地保存");
    }
  }
  function writeBrowser() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      browserAvailable = true;
    } catch { browserAvailable = false; }
  }
  const SAVE_CHANGE_LIMIT = 30;
  const cloneWorkspace = value => JSON.parse(JSON.stringify(value));
  const emptyWorkspace = () => ({ version: 2, modifiedAt: 0, groups: [], tasks: [], dailyTasks: [] });
  function saveChangeLabel(task) {
    const label = (task.title || (task.content || "").split(/\r?\n/)[0] || "").replace(/\s+/g, " ").trim();
    return label.length > 32 ? `${label.slice(0, 32)}…` : label || "（无标题）";
  }
  function groupLabelOf(workspace, groupId) {
    return workspace.groups.find(group => group.id === groupId)?.name || "未分组";
  }
  function collectSaveChanges() {
    if (!diskState) return [];
    const changes = [];
    const groupsBefore = new Map(diskState.groups.map(group => [group.id, group]));
    const groupsAfter = new Map(state.groups.map(group => [group.id, group]));
    for (const group of state.groups) {
      const before = groupsBefore.get(group.id);
      if (!before) changes.push({ kind: "add", text: `新建分组「${group.name}」` });
      else if (before.name !== group.name) changes.push({ kind: "update", text: `分组「${before.name}」重命名为「${group.name}」` });
    }
    for (const group of diskState.groups) if (!groupsAfter.has(group.id)) changes.push({ kind: "remove", text: `删除分组「${group.name}」` });

    const tasksBefore = new Map(diskState.tasks.map(task => [task.id, task]));
    const tasksAfter = new Map(state.tasks.map(task => [task.id, task]));
    for (const task of state.tasks) {
      const before = tasksBefore.get(task.id);
      const label = saveChangeLabel(task);
      if (!before) { changes.push({ kind: "add", text: `新增待办「${label}」` }); continue; }
      if (!isDeleted(before) && isDeleted(task)) changes.push({ kind: "remove", text: `移入已删除待办「${label}」` });
      if (isDeleted(before) && !isDeleted(task)) changes.push({ kind: "add", text: `恢复待办「${label}」` });
      if (before.completed !== task.completed) changes.push({ kind: task.completed ? "complete" : "update", text: `${task.completed ? "完成" : "取消完成"}待办「${label}」` });
      if (before.groupId !== task.groupId) changes.push({ kind: "update", text: `移动待办「${label}」：${groupLabelOf(diskState, before.groupId)} → ${groupLabelOf(state, task.groupId)}` });
      if (before.pinnedAt !== task.pinnedAt) changes.push({ kind: "update", text: `${task.pinnedAt ? "置顶" : "取消置顶"}待办「${label}」` });
      const fields = [];
      if (before.title !== task.title) fields.push("标题");
      if (before.content !== task.content) fields.push("正文");
      if (before.dueDate !== task.dueDate) fields.push(task.dueDate ? `截止日期改为 ${task.dueDate}` : "清除截止日期");
      if (before.priority !== task.priority) fields.push(`优先级改为${task.priority === "urgent" ? "紧迫" : "一般"}`);
      if (before.homework !== task.homework) fields.push(task.homework ? "加入作业" : "移出作业");
      if (before.longTerm !== task.longTerm) fields.push(task.longTerm ? "标为长期事项" : "取消长期事项");
      if (before.collapsed !== task.collapsed) fields.push(task.collapsed ? "折叠卡片" : "展开卡片");
      if (JSON.stringify(before.attachments || []) !== JSON.stringify(task.attachments || [])) fields.push("附件");
      if (fields.length) changes.push({ kind: "update", text: `修改待办「${label}」：${fields.join("、")}` });
    }
    for (const task of diskState.tasks) if (!tasksAfter.has(task.id)) changes.push({ kind: "remove", text: `彻底删除待办「${saveChangeLabel(task)}」` });

    const dailyBefore = new Map(diskState.dailyTasks.map(task => [task.id, task]));
    const dailyAfter = new Map(state.dailyTasks.map(task => [task.id, task]));
    for (const task of state.dailyTasks) {
      const before = dailyBefore.get(task.id);
      const label = saveChangeLabel(task);
      if (!before) { changes.push({ kind: "add", text: `新增每日任务「${label}」` }); continue; }
      const fields = [];
      if (before.title !== task.title) fields.push("文字");
      if (before.completedOn !== task.completedOn) fields.push(task.completedOn ? "今日已勾选" : "取消今日勾选");
      if (fields.length) changes.push({ kind: "update", text: `修改每日任务「${label}」：${fields.join("、")}` });
    }
    for (const task of diskState.dailyTasks) if (!dailyAfter.has(task.id)) changes.push({ kind: "remove", text: `删除每日任务「${saveChangeLabel(task)}」` });
    return changes;
  }
  function updateSaveStatus() {
    const status = $("#save-status");
    const localChanges = localAvailable && !saving && diskState ? collectSaveChanges() : [];
    const hasLocalChanges = localChanges.length > 0;
    const statusText = saving ? "正在保存…" : !browserAvailable ? "浏览器保存不可用" : localAvailable ? (hasLocalChanges ? "有待保存的更改" : "已保存到本地") : "浏览器自动保存";
    status.textContent = statusText;
    const pending = statusText === "有待保存的更改";
    const changes = pending ? localChanges : [];
    const popover = $("#save-changes-popover");
    const hasChanges = changes.length > 0;
    status.dataset.pending = String(hasChanges);
    if (hasChanges) {
      status.tabIndex = 0;
      status.setAttribute("aria-describedby", "save-changes-popover");
      $("#save-changes-count").textContent = `${changes.length} 项`;
      const items = changes.slice(0, SAVE_CHANGE_LIMIT).map(change => element("li", `save-change-${change.kind}`, change.text));
      if (changes.length > SAVE_CHANGE_LIMIT) items.push(element("li", "save-change-more", `另有 ${changes.length - SAVE_CHANGE_LIMIT} 项更改未展开`));
      $("#save-changes-list").replaceChildren(...items);
      popover.hidden = false;
    } else {
      status.removeAttribute("tabindex");
      status.removeAttribute("aria-describedby");
      $("#save-changes-list").replaceChildren();
      popover.hidden = true;
    }
    $("#daily-save").disabled = saving;
  }
  function commit(message, focusTarget) {
    state.modifiedAt = Math.max(Date.now(), state.modifiedAt + 1);
    writeBrowser();
    render(focusTarget);
    if (message) notify(message);
  }
  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#icon-${name}`);
    svg.append(use);
    return svg;
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(action, label, iconName) {
    const node = element("button", `icon-button ${action}-button`);
    node.type = "button";
    node.dataset.action = action;
    node.title = label;
    node.setAttribute("aria-label", label);
    node.append(icon(iconName));
    return node;
  }
  function groupName(groupId) { return state.groups.find(group => group.id === groupId)?.name || "未分组"; }
  function parseText(heading, rawContent) {
    let title = heading.trim();
    let content = rawContent.trim();
    // 未单独填写标题时，正文开头的 **…** 仍可作为标题标记；已填写标题时正文保留 Markdown。
    if (!title) {
      const marker = /^\*\*([^\r\n]*?)(?:\*\*|(?=\r?\n|$))/.exec(content);
      if (marker && marker[1].trim()) {
        title = marker[1].trim();
        content = content.slice(marker[0].length).trim();
      }
    }
    return { title, content };
  }
  function taskLabel(task) { return task.title || task.content.split(/\r?\n/)[0]; }
  function visibleTaskCards() {
    return [...document.querySelectorAll("#task-list .task-card, #completed-list .task-card, #pinned-list .task-card, #urgent-list .task-card")]
      .filter(card => !card.classList.contains("is-leaving") && card.getClientRects().length > 0);
  }
  function cardToggleState() {
    const cards = visibleTaskCards();
    const tasks = [...new Set(cards.map(card => card.dataset.id))]
      .map(id => state.tasks.find(task => task.id === id))
      .filter(Boolean);
    return { tasks, allCollapsed: tasks.length > 0 && tasks.every(task => task.collapsed) };
  }
  function syncCardsToggles() {
    const doneView = activeGroup === "done";
    const deletedView = activeGroup === "deleted";
    const { tasks, allCollapsed } = cardToggleState();
    const action = allCollapsed ? "expand" : "collapse";
    const label = action === "expand" ? "全部展开" : "全部折叠";
    const ariaLabel = action === "expand" ? "展开全部卡片" : "折叠全部卡片";
    const title = action === "expand" ? "一键展开当前页的所有卡片" : "一键折叠当前页的所有卡片";
    for (const button of [toggleCards, toggleCompletedCards]) {
      button.dataset.action = action;
      button.querySelector("span").textContent = label;
      button.setAttribute("aria-label", ariaLabel);
      button.title = title;
      button.disabled = tasks.length === 0;
    }
    toggleCards.hidden = doneView || deletedView || tasks.length === 0;
    toggleCompletedCards.hidden = !doneView || deletedView || tasks.length === 0;
  }
  function toggleAllCards() {
    const { tasks, allCollapsed } = cardToggleState();
    if (!tasks.length) return;
    for (const task of tasks) task.collapsed = !allCollapsed;
    commit(allCollapsed ? "已展开全部卡片" : "已折叠全部卡片");
  }
  for (const button of [toggleCards, toggleCompletedCards]) button.addEventListener("click", toggleAllCards);
  function rootFor(area) { return area === "urgent" ? urgentList : area === "pinned" ? pinnedList : area === "completed" ? completedList : list; }
  function urgentTasks() {
    return state.tasks.filter(task => !isDeleted(task) && !task.completed && rules.isUrgent(task)).sort((a, b) => (rules.deadline(a) ?? Infinity) - (rules.deadline(b) ?? Infinity) || b.createdAt - a.createdAt);
  }
  function getPrioritySignature() { return state.tasks.map(task => `${task.id}:${task.deletedAt}:${rules.isUrgent(task)}:${rules.urgentReason(task)}:${dueTier(task)}`).join("|"); }
  let urgentSlide = null;
  function settleUrgentSlide() {
    const slide = urgentSlide;
    if (!slide) return;
    urgentSlide = null;
    slide.animations.forEach(animation => animation.cancel());
    releasePreviews(slide.outgoing);
    slide.outgoing.remove();
    slide.incoming.style.removeProperty("grid-area");
    urgentList.style.removeProperty("height");
  }
  function renderUrgent(animate = false, direction = 1) {
    const tasks = urgentTasks();
    let index = tasks.findIndex(task => task.id === urgentId);
    if (index < 0) index = 0;
    urgentId = tasks[index]?.id || null;
    settleUrgentSlide();
    const cards = tasks.length ? [taskCard(tasks[index], "urgent")] : [];
    const previous = urgentList.firstElementChild;
    if (animate && cards.length && previous && previous.dataset.id !== urgentId && !reducedMotion.matches) {
      // 非线性缓动的双卡滑动：旧卡片滑出、新卡片滑入，同时进行。
      const incoming = cards[0];
      const easing = "cubic-bezier(0.65, 0, 0.35, 1)";
      const duration = 520;
      const oldHeight = previous.offsetHeight;
      previous.classList.add("is-leaving");
      previous.setAttribute("aria-hidden", "true");
      previous.style.gridArea = "1 / 1";
      incoming.style.gridArea = "1 / 1";
      urgentList.append(incoming);
      incoming.querySelectorAll(".collapsed-preview").forEach(preview => previewObserver.observe(preview));
      const newHeight = incoming.offsetHeight;
      const animations = [
        incoming.animate([{ transform: `translateX(${direction > 0 ? "100%" : "-100%"})`, opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration, easing }),
        previous.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${direction > 0 ? "-100%" : "100%"})`, opacity: 0 }], { duration, easing, fill: "forwards" })
      ];
      if (oldHeight !== newHeight) {
        urgentList.style.height = `${oldHeight}px`;
        animations.push(urgentList.animate([{ height: `${oldHeight}px` }, { height: `${newHeight}px` }], { duration, easing, fill: "forwards" }));
      }
      const slide = { incoming, outgoing: previous, animations };
      urgentSlide = slide;
      const finish = () => { if (urgentSlide === slide) settleUrgentSlide(); };
      animations[0].onfinish = finish;
      animations[0].oncancel = finish;
    } else {
      replaceCards(urgentList, cards);
    }
    $("#urgent-count").textContent = String(tasks.length);
    $("#urgent-empty").hidden = tasks.length > 0;
    $("#urgent-controls").hidden = tasks.length < 2;
    $("#urgent-pause").hidden = tasks.length < 2;
    $("#urgent-pause").textContent = urgentPaused ? "继续轮播" : "暂停轮播";
    $("#urgent-pause").setAttribute("aria-pressed", String(urgentPaused));
    $("#urgent-position").textContent = tasks.length ? `${index + 1} / ${tasks.length}` : "0 / 0";
  }
  function advanceUrgent(direction) {
    const tasks = urgentTasks();
    if (tasks.length < 2) return;
    const index = Math.max(0, tasks.findIndex(task => task.id === urgentId));
    urgentId = tasks[(index + direction + tasks.length) % tasks.length].id;
    renderUrgent(true, direction);
  }
  function folder(id, name, count, iconName) {
    const active = workspaceView === "todo" && activeGroup === id;
    const node = element("button", `folder-button${active ? " active" : ""}`);
    node.type = "button";
    node.dataset.groupId = id;
    node.setAttribute("aria-current", active ? "page" : "false");
    node.title = id === "all" ? "查看全部待办" : id === "done" ? "查看所有已完成的待办" : id === "deleted" ? "查看已删除的待办，可恢复或彻底删除" : `${name} · 可将待办拖入此分组`;
    node.append(icon(iconName), element("span", "folder-name", name), element("span", "folder-count", count));
    return node;
  }
  function customGroupRow(group, count) {
    const row = element("div", "custom-group-row");
    const remove = button("group-delete", `删除分组：${group.name}`, "trash");
    remove.dataset.deleteGroup = group.id;
    row.append(folder(group.id, group.name, count, "folder"), remove);
    return row;
  }
  function renderFolders() {
    const activeTasks = state.tasks.filter(task => !isDeleted(task));
    $("#system-groups").replaceChildren(folder("all", "全部待办", activeTasks.filter(task => !task.longTerm).length, "grid"), folder("ungrouped", "未分组", activeTasks.filter(task => !task.groupId).length, "inbox"), ...specialGroups.map(group => folder(group.id, group.name, activeTasks.filter(task => task[group.field]).length, group.icon)), folder("done", "已完成", activeTasks.filter(task => task.completed).length, "check"), folder("deleted", "已删除", state.tasks.filter(isDeleted).length, "trash"));
    $("#custom-groups").replaceChildren(...state.groups.map(group => customGroupRow(group, activeTasks.filter(task => task.groupId === group.id).length)));
    $("#group-empty-hint").hidden = state.groups.length > 0;
  }
  function dueTier(task, now = Date.now()) {
    if (!rules.validDueDate(task.dueDate)) return 1;
    const current = new Date(now);
    const due = parseDateKey(task.dueDate);
    const todayStart = new Date(current.getFullYear(), current.getMonth(), current.getDate());
    const gap = Math.round((due.getTime() - todayStart.getTime()) / 86400000);
    return gap <= 3 ? 3 : gap <= 7 ? 2 : 1;
  }
  function taskCard(task, area) {
    const deleted = isDeleted(task);
    const urgent = !deleted && !task.completed && rules.isUrgent(task);
    const tier = dueTier(task);
    const card = element("li", `task-card${task.pinnedAt ? " is-pinned" : ""}${task.completed ? " is-completed" : ""}${deleted ? " is-deleted" : ""}${task.collapsed ? " is-collapsed" : ""}${urgent ? " is-urgent" : ""}${task.completed || deleted ? "" : ` due-tier-${tier}`}`);
    card.draggable = !deleted;
    card.dataset.id = task.id;
    card.dataset.area = area;
    card.dataset.dueTier = String(tier);
    if (area === "main" && !deleted) {
      card.style.setProperty("--card-ratio", String(cardRatio(task.id)));
      if (!reducedMotion.matches) card.classList.add("reveal-pending");
      else card.classList.add("is-revealed");
    }
    const top = element("div", "card-top");
    const tag = element("div", "card-tag");
    tag.append(icon(task.groupId ? "folder" : "inbox"), element("span", "", groupName(task.groupId)));
    const grip = icon("grip");
    grip.classList.add("card-grip");
    const topActions = element("div", "card-top-actions");
    const fold = button("fold", `${task.collapsed ? "展开" : "折叠"}：${taskLabel(task)}`, "fold");
    const contentId = `task-content-${area}-${task.id}`;
    fold.setAttribute("aria-expanded", String(!task.collapsed));
    fold.setAttribute("aria-controls", contentId);
    if (!deleted) topActions.append(grip);
    topActions.append(fold);
    top.append(tag, topActions);
    const metadata = element("div", "task-metadata");
    if (deleted) {
      const badge = element("span", "deleted-badge");
      badge.append(icon("trash"), element("span", "", "已删除"));
      metadata.append(badge);
    }
    if (task.completed) metadata.append(element("span", "completed-badge", "已完成"));
    else if (!deleted) {
      const badge = element("span", `priority-badge${urgent ? " urgent-badge" : ""}`, urgent ? "紧迫" : "一般");
      badge.title = urgent ? rules.urgentReason(task) : "一般优先级";
      metadata.append(badge);
    }
    for (const group of specialGroups) if (task[group.field]) metadata.append(element("span", "special-badge", group.name));
    if (task.dueDate) {
      const due = element("time", "due-date", `${task.dueDate.slice(5).replace("-", "/")} 截止`);
      due.dateTime = task.dueDate;
      due.title = `${task.dueDate} 23:59 截止`;
      if (!deleted && !task.completed && rules.deadline(task) < Date.now()) due.textContent = `${task.dueDate.slice(5).replace("-", "/")} 已逾期`;
      metadata.append(due);
    }
    if (task.attachments?.length) {
      const badge = element("span", "attachment-badge");
      badge.append(icon("paperclip"), element("span", "", String(task.attachments.length)));
      badge.setAttribute("role", "img");
      badge.setAttribute("aria-label", `附件 ${task.attachments.length} 个`);
      badge.title = `附件（${task.attachments.length}）：${task.attachments.map(attachment => attachment.name).join("、")}`;
      metadata.append(badge);
    }
    const content = element("div", "task-content");
    content.id = contentId;
    let title;
    if (task.title) {
      title = element("h3", "task-title has-heading");
      title.innerHTML = markdown.renderInline(task.title);
    } else if (!task.collapsed && markdown.hasMarkdown(task.content)) {
      title = element("div", "task-title markdown-body");
      title.innerHTML = markdown.render(task.content);
    } else {
      title = element("p", "task-title", task.collapsed ? taskLabel(task) : task.content);
    }
    content.append(title);
    if (task.title && task.content) {
      const description = element("div", "task-description");
      if (markdown.hasMarkdown(task.content)) {
        description.classList.add("markdown-body");
        description.innerHTML = markdown.render(task.content);
      } else {
        description.textContent = task.content;
      }
      description.hidden = task.collapsed;
      content.append(description);
    }
    if (task.collapsed && task.content) content.append(collapsedPreview(task.content));
    const bottom = element("div", "card-bottom");
    const time = element("time", "task-time");
    const timeValue = deleted ? task.deletedAt : task.createdAt;
    time.dateTime = new Date(timeValue).toISOString();
    time.textContent = deleted
      ? `删除于 ${new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric" }).format(timeValue)}`
      : new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric" }).format(timeValue);
    time.title = deleted ? `删除于 ${new Date(timeValue).toLocaleString("zh-CN")}` : new Date(timeValue).toLocaleString("zh-CN");
    const actions = element("div", "task-actions");
    const completeRow = element("div", "complete-row");
    if (deleted) {
      const restore = element("button", "restore-button");
      restore.type = "button";
      restore.dataset.action = "restore";
      restore.title = `恢复待办：${taskLabel(task)}`;
      restore.setAttribute("aria-label", restore.title);
      restore.append(icon("undo"), element("span", "", "恢复待办"));
      completeRow.append(restore);
      actions.append(button("purge", `彻底删除：${taskLabel(task)}`, "trash"));
    } else {
      const complete = element("button", "icon-button complete-button");
      complete.type = "button";
      complete.dataset.action = "complete";
      complete.title = `${task.completed ? "取消完成" : "完成"}：${taskLabel(task)}`;
      complete.setAttribute("aria-label", complete.title);
      complete.setAttribute("aria-pressed", String(Boolean(task.completed)));
      if (task.completed) {
        complete.classList.add("is-undo");
        complete.append(icon("undo"));
      } else {
        complete.textContent = "√";
      }
      const pin = button("pin", `${task.pinnedAt ? "取消置顶" : "置顶"}：${taskLabel(task)}`, "pin");
      pin.setAttribute("aria-pressed", String(Boolean(task.pinnedAt)));
      actions.append(button("edit", `编辑：${taskLabel(task)}`, "edit"), pin, button("attach", `添加附件：${taskLabel(task)}`, "paperclip"), button("delete", `删除：${taskLabel(task)}`, "trash"));
      completeRow.append(complete);
    }
    const bottomRow = element("div", "card-bottom-row");
    bottomRow.append(time, actions);
    bottom.append(completeRow, bottomRow);
    card.append(top, metadata, content, bottom);
    if (!deleted) {
      const select = element("select", "move-select");
      select.setAttribute("aria-label", `移动分组：${taskLabel(task)}`);
      for (const group of [{ id: "", name: "未分组" }, ...state.groups]) {
        const option = element("option", "", `移动到：${group.name}`);
        option.value = group.id;
        select.append(option);
      }
      select.value = task.groupId || "";
      select.hidden = task.collapsed;
      card.append(select);
    }
    return card;
  }
  function motionToken(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }
  const sourceDialogMotions = new WeakMap();
  function sourceDialogState(dialog) {
    let state = sourceDialogMotions.get(dialog);
    if (!state) {
      state = { source: null, animation: null, closing: false };
      sourceDialogMotions.set(dialog, state);
    }
    return state;
  }
  function sourceDialogRects(dialog, source) {
    if (!source?.isConnected) return null;
    const sourceRect = source.getBoundingClientRect();
    const panelRect = dialog.getBoundingClientRect();
    if (!sourceRect.width || !sourceRect.height || !panelRect.width || !panelRect.height) return null;
    return { sourceRect, panelRect };
  }
  function animateSourceDialogOpen(dialog, source) {
    const state = sourceDialogState(dialog);
    state.source = source?.isConnected ? source : null;
    state.closing = false;
    state.animation?.cancel();
    state.animation = null;
    dialog.classList.remove("is-closing");
    if (reducedMotion.matches) return;
    const rects = sourceDialogRects(dialog, state.source);
    if (!rects) return;
    const { sourceRect, panelRect } = rects;
    const dx = sourceRect.left + sourceRect.width / 2 - (panelRect.left + panelRect.width / 2);
    const dy = sourceRect.top + sourceRect.height / 2 - (panelRect.top + panelRect.height / 2);
    const sx = Math.max(.18, Math.min(1, sourceRect.width / panelRect.width));
    const sy = Math.max(.18, Math.min(1, sourceRect.height / panelRect.height));
    const animation = dialog.animate([
      { transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, opacity: .35, filter: "blur(12px)" },
      { transform: `translate(${(dx * .08).toFixed(2)}px, ${(dy * .08).toFixed(2)}px) scale(${(sx + (1 - sx) * .9).toFixed(4)}, ${(sy + (1 - sy) * .9).toFixed(4)})`, opacity: 1, filter: "blur(0px)", offset: .72 },
      { transform: "translate(0, 0) scale(1.012, 1.012)", opacity: 1, filter: "blur(0px)", offset: .88 },
      { transform: "translate(0, 0) scale(1, 1)", opacity: 1, filter: "blur(0px)" }
    ], { duration: 480, easing: motionToken("--spring-soft", "cubic-bezier(.22,1.18,.34,1)") });
    state.animation = animation;
    animation.finished.then(() => { if (state.animation === animation) state.animation = null; }).catch(() => {});
  }
  function closeSourceDialog(dialog, fallbackSource = null) {
    const state = sourceDialogState(dialog);
    if (!dialog.open || state.closing) return;
    state.closing = true;
    state.animation?.cancel();
    state.animation = null;
    const source = state.source?.isConnected ? state.source : fallbackSource?.isConnected ? fallbackSource : null;
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      state.animation?.cancel();
      state.animation = null;
      state.closing = false;
      dialog.classList.remove("is-closing");
      if (dialog.open) dialog.close();
    };
    if (reducedMotion.matches) { finish(); return; }
    const rects = sourceDialogRects(dialog, source);
    if (!rects) { finish(); return; }
    const { sourceRect, panelRect } = rects;
    const dx = sourceRect.left + sourceRect.width / 2 - (panelRect.left + panelRect.width / 2);
    const dy = sourceRect.top + sourceRect.height / 2 - (panelRect.top + panelRect.height / 2);
    const sx = Math.max(.15, Math.min(1, sourceRect.width / panelRect.width));
    const sy = Math.max(.15, Math.min(1, sourceRect.height / panelRect.height));
    dialog.classList.add("is-closing");
    const animation = dialog.animate([
      { transform: "translate(0, 0) scale(1, 1)", opacity: 1, filter: "blur(0px)" },
      { transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, opacity: 0, filter: "blur(10px)" }
    ], { duration: 280, easing: motionToken("--ease-soft", "cubic-bezier(.22,.61,.36,1)"), fill: "forwards" });
    state.animation = animation;
    animation.finished.then(finish).catch(finish);
  }
  function clearSourceDialogMotion(dialog) {
    const state = sourceDialogMotions.get(dialog);
    if (!state) return;
    state.animation?.cancel();
    state.animation = null;
    state.closing = false;
    dialog.classList.remove("is-closing");
  }
  function renderTaskPreview(task) {
    const deleted = isDeleted(task);
    previewGroup.replaceChildren(icon(task.groupId ? "folder" : "inbox"), element("span", "", groupName(task.groupId)));
    previewMeta.replaceChildren();
    if (deleted) previewMeta.append(element("span", "deleted-badge", "已删除"));
    if (task.completed) previewMeta.append(element("span", "completed-badge", "已完成"));
    else if (!deleted) {
      const urgent = rules.isUrgent(task);
      const badge = element("span", `priority-badge${urgent ? " urgent-badge" : ""}`, urgent ? "紧迫" : "一般");
      badge.title = urgent ? rules.urgentReason(task) : "一般优先级";
      previewMeta.append(badge);
    }
    for (const group of specialGroups) if (task[group.field]) previewMeta.append(element("span", "special-badge", group.name));
    if (task.dueDate) {
      const due = element("time", "due-date", `${task.dueDate.slice(5).replace("-", "/")} 截止`);
      due.dateTime = task.dueDate;
      due.title = `${task.dueDate} 23:59 截止`;
      if (!deleted && !task.completed && rules.deadline(task) < Date.now()) due.textContent = `${task.dueDate.slice(5).replace("-", "/")} 已逾期`;
      previewMeta.append(due);
    }
    const created = element("span", "task-preview-created", `创建于 ${new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "numeric", day: "numeric" }).format(task.createdAt)}${deleted ? ` · 删除于 ${new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "numeric", day: "numeric" }).format(task.deletedAt)}` : ""}`);
    created.title = deleted
      ? `创建于 ${new Date(task.createdAt).toLocaleString("zh-CN")}，删除于 ${new Date(task.deletedAt).toLocaleString("zh-CN")}`
      : new Date(task.createdAt).toLocaleString("zh-CN");
    previewMeta.append(created);
    previewTitle.innerHTML = task.title ? markdown.renderInline(task.title) : "";
    previewTitle.hidden = !task.title;
    if (task.content && markdown.hasMarkdown(task.content)) {
      previewContent.classList.add("markdown-body");
      previewContent.innerHTML = markdown.render(task.content);
    } else {
      previewContent.classList.remove("markdown-body");
      previewContent.textContent = task.content;
    }
    previewContent.hidden = !task.content;
    previewDialog.setAttribute("aria-label", `待办详情：${taskLabel(task)}`);
    previewCopy.textContent = "复制内容";
    previewCopy.classList.remove("is-copied");
    previewHint.textContent = "选中文字即可复制";
    renderAttachments(task);
    clearTimeout(copyFeedbackTimer);
  }
  function attachmentTypeInfo(attachment) {
    return rules.ATTACHMENT_TYPES[attachment.ext] || { label: String(attachment.ext || "").toUpperCase() };
  }
  function formatAttachmentSize(bytes) {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(bytes >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
    if (bytes >= 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${bytes} B`;
  }
  function attachmentActions(attachment, readOnly = false) {
    const actions = element("div", "attachment-actions");
    const download = element("button", "attachment-download", "下载");
    download.type = "button";
    download.dataset.attachmentId = attachment.id;
    download.title = `下载附件：${attachment.name}`;
    download.setAttribute("aria-label", download.title);
    actions.append(download);
    if (readOnly) return actions;
    const remove = element("button", "attachment-remove", "移除");
    remove.type = "button";
    remove.dataset.attachmentId = attachment.id;
    remove.title = `移除附件：${attachment.name}`;
    remove.setAttribute("aria-label", remove.title);
    actions.append(remove);
    return actions;
  }
  function renderAttachments(task) {
    const attachments = task.attachments || [];
    const images = attachments.filter(attachment => rules.ATTACHMENT_TYPES[attachment.ext]?.image);
    const files = attachments.filter(attachment => !rules.ATTACHMENT_TYPES[attachment.ext]?.image);
    const readOnly = isDeleted(task);
    previewAttachmentsCount.textContent = String(attachments.length);
    previewAttachmentsEmpty.hidden = attachments.length > 0;
    previewAttachButton.hidden = readOnly;
    previewAttachButton.disabled = attachments.length >= rules.MAX_ATTACHMENTS_PER_TASK;
    previewAttachButton.title = previewAttachButton.disabled ? `每个待办最多 ${rules.MAX_ATTACHMENTS_PER_TASK} 个附件` : "添加文档或图片附件";
    previewAttachmentGallery.hidden = images.length === 0;
    previewAttachmentGallery.replaceChildren(...images.map(attachment => {
      const card = element("figure", "attachment-image-card");
      const frame = element("div", "attachment-image-frame");
      const image = element("img", "attachment-image-preview");
      image.alt = attachment.name;
      image.loading = "lazy";
      image.decoding = "async";
      if (saveToken) image.src = `/api/attachments/${encodeURIComponent(task.id)}/${encodeURIComponent(attachment.id)}.${attachment.ext}?token=${encodeURIComponent(saveToken)}`;
      else frame.classList.add("is-unavailable");
      image.addEventListener("error", () => frame.classList.add("is-unavailable"));
      frame.append(image);
      const caption = element("figcaption", "attachment-image-caption");
      const copy = element("div", "attachment-image-meta");
      copy.append(element("strong", "attachment-image-name", attachment.name), element("span", "attachment-image-detail", `${attachmentTypeInfo(attachment).label} · ${formatAttachmentSize(attachment.size)}`));
      caption.append(copy, attachmentActions(attachment, readOnly));
      card.append(frame, caption);
      return card;
    }));
    previewAttachmentsList.hidden = files.length === 0;
    previewAttachmentsList.replaceChildren(...files.map(attachment => {
      const item = element("li", "attachment-item");
      const type = element("span", `attachment-type is-${attachment.ext}`, attachmentTypeInfo(attachment).label);
      const copy = element("div", "attachment-copy");
      copy.append(element("strong", "attachment-name", attachment.name), element("span", "attachment-meta", `${formatAttachmentSize(attachment.size)} · 本地附件`));
      item.append(type, copy, attachmentActions(attachment, readOnly));
      return item;
    }));
  }
  async function ensureAttachmentService() {
    if (!["http:", "https:"].includes(location.protocol)) {
      notify("附件需要本地保存服务，请通过「启动待办.cmd」打开页面");
      return false;
    }
    if (!localAvailable) await connectLocal();
    if (!localAvailable || !saveToken) {
      notify("附件需要本地保存服务，请先运行「启动待办.cmd」");
      return false;
    }
    return true;
  }
  function openAttachmentPicker(taskId) {
    const task = state.tasks.find(item => item.id === taskId);
    if (!task) return;
    if (isDeleted(task)) { notify("已删除的待办不能修改附件，请先恢复"); return; }
    if ((task.attachments || []).length >= rules.MAX_ATTACHMENTS_PER_TASK) {
      notify(`每个待办最多添加 ${rules.MAX_ATTACHMENTS_PER_TASK} 个附件`);
      return;
    }
    attachmentTaskId = taskId;
    attachmentInput.value = "";
    attachmentInput.click();
  }
  async function uploadAttachmentFile(taskId, file) {
    const response = await fetch("/api/attachments", {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/octet-stream",
        "X-Todo-Token": saveToken,
        "X-Task-Id": taskId,
        "X-File-Name": encodeURIComponent(file.name)
      },
      body: file,
      signal: AbortSignal.timeout(30000)
    });
    let result = {};
    try { result = await response.json(); } catch { /* The error status still carries the useful failure. */ }
    if (!response.ok) {
      if (response.status === 404 || response.status === 405) throw new Error("本地服务版本较旧，请重启「启动待办.cmd」后再添加附件");
      throw new Error(result.error || `附件上传失败（${response.status}）`);
    }
    if (!result.attachment || !rules.validAttachment(result.attachment)) throw new Error("服务器返回的附件信息无效");
    return { id: result.attachment.id, name: result.attachment.name, size: result.attachment.size, ext: result.attachment.ext.toLowerCase() };
  }
  async function addAttachments(taskId, files) {
    const task = state.tasks.find(item => item.id === taskId);
    if (!task) { notify("待办不存在，无法添加附件"); return; }
    if (isDeleted(task)) { notify("已删除的待办不能修改附件，请先恢复"); return; }
    const remaining = Math.max(0, rules.MAX_ATTACHMENTS_PER_TASK - (task.attachments || []).length);
    if (!remaining) { notify(`每个待办最多添加 ${rules.MAX_ATTACHMENTS_PER_TASK} 个附件`); return; }
    if (!await ensureAttachmentService()) return;
    const candidates = [];
    const errors = [];
    for (const file of files) {
      if (candidates.length >= remaining) { errors.push(`每个待办最多添加 ${rules.MAX_ATTACHMENTS_PER_TASK} 个附件`); break; }
      const ext = rules.attachmentExtension(file.name);
      if (!ext || !rules.validAttachmentName(file.name)) { errors.push(`${file.name}：仅支持文档或常用图片`); continue; }
      if (!file.size) { errors.push(`${file.name}：文件为空`); continue; }
      if (file.size > rules.MAX_ATTACHMENT_BYTES) { errors.push(`${file.name}：超过 ${rules.MAX_ATTACHMENT_BYTES / (1024 * 1024)} MB`); continue; }
      candidates.push({ file, ext });
    }
    if (!candidates.length) { notify(errors.join("；") || "没有可添加的附件"); return; }
    notify(`正在添加附件（${candidates.length}）…`);
    const uploaded = [];
    for (const { file } of candidates) {
      try { uploaded.push(await uploadAttachmentFile(taskId, file)); }
      catch (error) { errors.push(`${file.name}：${error.message}`); }
    }
    if (!uploaded.length) { notify(errors.join("；") || "附件添加失败"); return; }
    const latest = state.tasks.find(item => item.id === taskId);
    if (!latest) { notify("待办已被删除，附件未能关联"); return; }
    const existingIds = new Set((latest.attachments || []).map(attachment => attachment.id));
    const fresh = uploaded.filter(attachment => !existingIds.has(attachment.id));
    latest.attachments = [...(latest.attachments || []), ...fresh].slice(0, rules.MAX_ATTACHMENTS_PER_TASK);
    commit(`已添加 ${fresh.length} 个附件，点击「本地保存」写入本地文件`);
    if (errors.length) notify(`部分附件未添加：${errors.slice(0, 2).join("；")}`);
  }
  async function downloadAttachment(taskId, attachment) {
    if (!attachment || !rules.validAttachment(attachment)) {
      notify("附件信息无效，无法下载");
      return;
    }
    if (!await ensureAttachmentService()) return;
    const url = `/api/attachments/${encodeURIComponent(taskId)}/${encodeURIComponent(attachment.id)}.${encodeURIComponent(attachment.ext)}`;
    const request = () => fetch(url, { cache: "no-store", headers: { "X-Todo-Token": saveToken } });
    try {
      let response = await request();
      if (response.status === 403) {
        await connectLocal();
        if (localAvailable) response = await request();
      }
      if (!response.ok) {
        let result = {};
        try { result = await response.json(); } catch { /* Use the status fallback below. */ }
        throw new Error(result.error || `下载失败（${response.status}）`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = attachment.name;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      notify(`开始下载「${attachment.name}」`);
    } catch (error) {
      notify(`附件下载失败：${error.message}`);
    }
  }
  function removeAttachment(taskId, attachmentId) {
    const task = state.tasks.find(item => item.id === taskId);
    if (!task) return;
    if (isDeleted(task)) { notify("已删除的待办不能修改附件，请先恢复"); return; }
    const attachment = (task.attachments || []).find(item => item.id === attachmentId);
    if (!attachment) return;
    task.attachments = task.attachments.filter(item => item.id !== attachmentId);
    commit(`已移除附件「${attachment.name}」，点击「本地保存」后清理本地文件`);
  }
  attachmentInput.addEventListener("change", async () => {
    const files = [...(attachmentInput.files || [])];
    const taskId = attachmentTaskId;
    attachmentTaskId = "";
    attachmentInput.value = "";
    if (!taskId || !files.length) return;
    await addAttachments(taskId, files);
  });
  previewAttachButton.addEventListener("click", () => {
    if (previewTaskId) openAttachmentPicker(previewTaskId);
  });
  previewAttachmentsSection.addEventListener("click", event => {
    const action = event.target.closest("button[data-attachment-id]");
    if (!action) return;
    const task = state.tasks.find(item => item.id === previewTaskId);
    const attachment = task?.attachments?.find(item => item.id === action.dataset.attachmentId);
    if (!task || !attachment) return;
    if (action.classList.contains("attachment-download")) downloadAttachment(task.id, attachment);
    else if (action.classList.contains("attachment-remove")) removeAttachment(task.id, attachment.id);
  });
  function openTaskPreview(task, card) {
    if (previewDialog.open) return;
    previewTaskId = task.id;
    previewSourceCard = card;
    previewClosing = false;
    previewDialog.classList.remove("is-closing");
    renderTaskPreview(task);
    previewDialog.showModal();
    previewBody.scrollTop = 0;
    if (reducedMotion.matches || !card?.isConnected) return;
    const cardRect = card.getBoundingClientRect();
    const panelRect = previewDialog.getBoundingClientRect();
    if (!cardRect.width || !panelRect.width || !panelRect.height) return;
    const dx = cardRect.left + cardRect.width / 2 - (panelRect.left + panelRect.width / 2);
    const dy = cardRect.top + cardRect.height / 2 - (panelRect.top + panelRect.height / 2);
    const sx = Math.max(.18, Math.min(1, cardRect.width / panelRect.width));
    const sy = Math.max(.18, Math.min(1, cardRect.height / panelRect.height));
    previewAnimation?.cancel();
    const animation = previewDialog.animate([
      { transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, opacity: .35, filter: "blur(12px)" },
      { transform: `translate(${(dx * .08).toFixed(2)}px, ${(dy * .08).toFixed(2)}px) scale(${(sx + (1 - sx) * .9).toFixed(4)}, ${(sy + (1 - sy) * .9).toFixed(4)})`, opacity: 1, filter: "blur(0px)", offset: .72 },
      { transform: "translate(0, 0) scale(1.012, 1.012)", opacity: 1, filter: "blur(0px)", offset: .88 },
      { transform: "translate(0, 0) scale(1, 1)", opacity: 1, filter: "blur(0px)" }
    ], { duration: 480, easing: motionToken("--spring-soft", "cubic-bezier(.22,1.18,.34,1)") });
    previewAnimation = animation;
    animation.finished.then(() => { if (previewAnimation === animation) previewAnimation = null; }).catch(() => {});
  }
  function closeTaskPreview() {
    if (!previewDialog.open || previewClosing) return;
    previewClosing = true;
    previewAnimation?.cancel();
    previewAnimation = null;
    const source = previewSourceCard?.isConnected ? previewSourceCard : [...document.querySelectorAll(".task-card")].find(card => card.dataset.id === previewTaskId);
    const finish = () => {
      previewDialog.classList.remove("is-closing");
      previewClosing = false;
      if (previewDialog.open) previewDialog.close();
    };
    if (reducedMotion.matches || !source) { finish(); return; }
    const cardRect = source.getBoundingClientRect();
    const panelRect = previewDialog.getBoundingClientRect();
    if (!cardRect.width || !panelRect.width || !panelRect.height) { finish(); return; }
    const dx = cardRect.left + cardRect.width / 2 - (panelRect.left + panelRect.width / 2);
    const dy = cardRect.top + cardRect.height / 2 - (panelRect.top + panelRect.height / 2);
    const sx = Math.max(.15, Math.min(1, cardRect.width / panelRect.width));
    const sy = Math.max(.15, Math.min(1, cardRect.height / panelRect.height));
    previewDialog.classList.add("is-closing");
    const animation = previewDialog.animate([
      { transform: "translate(0, 0) scale(1, 1)", opacity: 1, filter: "blur(0px)" },
      { transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, opacity: 0, filter: "blur(10px)" }
    ], { duration: 280, easing: motionToken("--ease-soft", "cubic-bezier(.22,.61,.36,1)"), fill: "forwards" });
    previewAnimation = animation;
    animation.finished.then(finish).catch(finish);
  }
  async function copyTaskText(text) {
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch { /* Fall back to the selection copy path. */ }
    try {
      const area = document.createElement("textarea");
      area.className = "clipboard-fallback";
      area.value = text;
      area.setAttribute("readonly", "");
      document.body.append(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    } catch { return false; }
  }
  function syncTaskPreview() {
    if (!previewDialog.open || previewClosing) return;
    const task = state.tasks.find(item => item.id === previewTaskId);
    if (!task) {
      previewDialog.close();
      return;
    }
    renderTaskPreview(task);
  }
  previewDialog.addEventListener("cancel", event => { event.preventDefault(); closeTaskPreview(); });
  previewDialog.addEventListener("click", event => { if (event.target === previewDialog) closeTaskPreview(); });
  previewDialog.addEventListener("close", () => {
    previewAnimation?.cancel();
    previewAnimation = null;
    previewClosing = false;
    previewDialog.classList.remove("is-closing");
    previewTaskId = "";
    previewSourceCard = null;
    clearTimeout(copyFeedbackTimer);
    previewCopy.textContent = "复制内容";
    previewCopy.classList.remove("is-copied");
    previewHint.textContent = "选中文字即可复制";
  });
  $("#task-preview-close").addEventListener("click", closeTaskPreview);
  previewCopy.addEventListener("click", async () => {
    const task = state.tasks.find(item => item.id === previewTaskId);
    if (!task) return;
    const text = [task.title, task.content].filter(value => value && value.trim()).join("\n\n");
    const copied = await copyTaskText(text);
    previewCopy.textContent = copied ? "已复制" : "复制失败";
    previewCopy.classList.toggle("is-copied", copied);
    previewHint.textContent = copied ? "已复制到剪贴板" : "请选中文字后按 Ctrl+C 复制";
    clearTimeout(copyFeedbackTimer);
    copyFeedbackTimer = setTimeout(() => {
      previewCopy.textContent = "复制内容";
      previewCopy.classList.remove("is-copied");
      previewHint.textContent = "选中文字即可复制";
    }, 1600);
  });
  function openEditor(task, area, source = null) {
    editing = { id: task.id, area, action: "edit", title: task.title, content: task.content, dueDate: task.dueDate, priority: task.priority, homework: task.homework, longTerm: task.longTerm };
    $("#edit-title").value = task.title;
    $("#edit-content").value = task.content;
    $("#edit-due-date").value = task.dueDate || "";
    $("#edit-priority").value = task.priority;
    specialGroups.forEach(group => { $(`#edit-${group.field}`).checked = Boolean(task[group.field]); });
    $("#edit-error").textContent = "";
    editDialog.showModal();
    animateSourceDialogOpen(editDialog, source);
    $("#edit-title").focus();
  }
  function closeEditDialog() {
    if (editDialog.classList.contains("is-closing")) return;
    closeSourceDialog(editDialog);
  }
  function render(focusTarget) {
    if (!["all", "ungrouped", "done", "deleted"].includes(activeGroup) && !specialGroup(activeGroup) && !state.groups.some(group => group.id === activeGroup)) activeGroup = "all";
    renderFolders();
    const special = specialGroup(activeGroup);
    const doneView = activeGroup === "done";
    const deletedView = activeGroup === "deleted";
    const hideCompleted = activeGroup === "all" || deletedView;
    const name = activeGroup === "all" ? "全部待办" : activeGroup === "ungrouped" ? "未分组" : doneView ? "已完成" : deletedView ? "已删除" : special?.name || groupName(activeGroup);
    $("#breadcrumb-current").textContent = name;
    $("#page-title").replaceChildren(document.createTextNode(name), element("span", "heading-dot", "."));
    $("#page-description").textContent = doneView ? "完成的事都收在这里，原分组依然保留。" : deletedView ? "删除的待办会先放在这里，可以恢复，也可以彻底清除。" : special ? (special.field === "longTerm" ? "给需要时间的事，留一个专属位置。" : "把每一份作业安排好，一件件完成。") : activeGroup === "all" ? "把脑海里的事记下来，把今天安排好。" : activeGroup === "ungrouped" ? "还没找到位置的事，先放在这里。" : "属于这个分组的每件事，都在这里。";
    $("#add-destination").textContent = `新待办的文件位置：「${["all", "ungrouped"].includes(activeGroup) || special ? "未分组" : name}」`;
    for (const selector of ["#add-form", "#title-syntax-hint", "#task-options", "#add-special-options", "#input-caption"]) $(selector).hidden = doneView || deletedView;
    const scoped = deletedView
      ? state.tasks.filter(isDeleted)
      : state.tasks.filter(task => !isDeleted(task) && (doneView ? task.completed : activeGroup === "all" ? !task.longTerm : special ? task[special.field] : activeGroup === "ungrouped" ? !task.groupId : task.groupId === activeGroup));
    const filtered = deletedView
      ? scoped.slice().sort((a, b) => b.deletedAt - a.deletedAt || b.createdAt - a.createdAt)
      : scoped.filter(task => !task.completed).sort((a, b) => Number(rules.isUrgent(b)) - Number(rules.isUrgent(a)) || b.createdAt - a.createdAt);
    const completed = deletedView ? [] : scoped.filter(task => task.completed).sort((a, b) => b.completedAt - a.completedAt || b.createdAt - a.createdAt);
    const pinned = deletedView ? [] : state.tasks.filter(task => !isDeleted(task) && task.pinnedAt && !task.longTerm && !task.completed).sort((a, b) => b.pinnedAt - a.pinnedAt);
    replaceCards(list, filtered.map(task => taskCard(task, deletedView ? "deleted" : "main")));
    replaceCards(completedList, completed.map(task => taskCard(task, "completed")));
    replaceCards(pinnedList, pinned.map(task => taskCard(task, "pinned")));
    if (!hideCompleted && focusTarget?.action === "complete" && focusTarget.area === "completed") landCard(completedList, focusTarget.id);
    if (focusTarget?.action === "pin") landCard(pinnedList, focusTarget.id);
    renderUrgent();
    prioritySignature = getPrioritySignature();
    todoView.classList.toggle("is-trash-view", deletedView);
    pinnedPanel.hidden = deletedView;
    listHeading.textContent = deletedView ? "已删除" : "待办事项";
    clearTrashButton.hidden = !deletedView;
    clearTrashButton.disabled = filtered.length === 0;
    $("#task-count").textContent = String(filtered.length);
    $("#completed-count").textContent = String(completed.length);
    $("#completed-section").hidden = hideCompleted || completed.length === 0;
    $("#completed-hint").textContent = doneView ? "来自所有分组，原分组保持不变" : "原分组保持不变，可随时取消完成";
    $("#list-toolbar").hidden = doneView;
    $("#pinned-count").textContent = String(pinned.length);
    const emptyVisible = filtered.length === 0 && (hideCompleted || completed.length === 0);
    $("#empty-state").hidden = !emptyVisible;
    $("#pinned-empty").hidden = pinned.length > 0;
    startButton.hidden = doneView || deletedView;
    emptyIconUse.setAttribute("href", deletedView ? "#icon-trash" : "#icon-inbox");
    emptyIconPlus.hidden = deletedView;
    $("#empty-title").textContent = deletedView ? "已删除区域是空的" : doneView ? "还没有完成的事" : activeGroup === "all" ? "给今天一个轻盈的开始" : "这个分组还没有待办";
    $("#empty-description").textContent = deletedView ? "删除的待办会先放在这里，确认不再需要后再彻底清除。" : doneView ? "点击待办卡片上的 √，完成的事会收在这里，原分组保持不变。" : activeGroup === "all" ? "添加第一件待办，慢慢来，也很好。" : special ? "新建时勾选此分组，或编辑已有待办加入。" : "添加一件新待办，或把卡片拖到左侧分组。";
    $("#list-summary").textContent = deletedView ? `${filtered.length} 件已删除 · 可恢复或彻底清除` : doneView ? `${completed.length} 件已完成 · 来自所有分组` : `${filtered.length} 件待办${!hideCompleted && completed.length ? ` · ${completed.length} 件已完成` : ""}${activeGroup !== "all" ? ` · ${name}` : ""}`;
    updateSaveStatus();
    renderPortalSummary();
    if (previewDialog.open) syncTaskPreview();
    if (workspaceView === "calendar") renderCalendar();
    syncWorkspaceChrome();
    syncCardsToggles();
    if (appView === "learning" && learningView === "review") renderReview();
    if (appView === "learning" && learningView === "focus") syncFocusSetup();
    if (focusTarget) {
      if (focusTarget.area === "calendar") {
        const agenda = [...$("#calendar-agenda-list").querySelectorAll("[data-task-id]")].find(node => node.dataset.taskId === focusTarget.id);
        (agenda || $("#calendar-grid .calendar-day-number[tabindex='0']"))?.focus({ preventScroll: true });
      } else {
        const root = rootFor(focusTarget.area);
        const card = [...root.children].find(item => item.dataset.id === focusTarget.id);
        let target = card?.querySelector(focusTarget.action === "move" ? "select" : `[data-action="${focusTarget.action}"]`);
        if (hideCompleted && focusTarget.area === "completed") target = document.querySelector('#system-groups [data-group-id="done"]');
        target = target || (input.offsetParent !== null ? input : document.querySelector(`#system-groups [data-group-id="${activeGroup}"]`));
        target?.focus({ preventScroll: true });
      }
    }
  }
  function openPurgeDialog(kind, taskId = "") {
    const deletedTasks = state.tasks.filter(isDeleted);
    let attachmentCount = 0;
    if (kind === "task") {
      const task = deletedTasks.find(item => item.id === taskId);
      if (!task) return;
      attachmentCount = (task.attachments || []).length;
      purgeTitle.textContent = "彻底删除待办";
      purgeDescription.textContent = `「${saveChangeLabel(task)}」将从本地待办中永久移除，不再出现在已删除区域。`;
      purgeConfirm.textContent = "彻底删除";
      pendingPurge = { kind, taskId };
    } else {
      if (!deletedTasks.length) return;
      attachmentCount = deletedTasks.reduce((total, task) => total + (task.attachments?.length || 0), 0);
      purgeTitle.textContent = "清空已删除";
      purgeDescription.textContent = `已删除区域中的 ${deletedTasks.length} 件待办将被永久移除。`;
      purgeConfirm.textContent = "清空已删除";
      pendingPurge = { kind: "all", taskId: "" };
    }
    purgeWarning.textContent = attachmentCount
      ? `其中包含 ${attachmentCount} 个附件。彻底删除后无法恢复；若使用本地服务，附件文件会在下次「本地保存」时一并清理。`
      : "彻底删除后无法恢复。若使用本地服务，相关文件和附件会在下次「本地保存」时一并清理。";
    purgeDialog.showModal();
    purgeCancel.focus({ preventScroll: true });
  }
  function closePurgeDialog() {
    pendingPurge = null;
    if (purgeDialog.open) purgeDialog.close();
  }
  function confirmPurge() {
    const pending = pendingPurge;
    if (!pending) return;
    pendingPurge = null;
    purgeDialog.close();
    if (pending.kind === "task") {
      const card = [...list.children].find(item => item.dataset.id === pending.taskId);
      const neighbor = card?.nextElementSibling || card?.previousElementSibling;
      const task = state.tasks.find(item => item.id === pending.taskId);
      if (!task) return;
      state.tasks = state.tasks.filter(item => item.id !== task.id);
      commit(`已彻底删除「${saveChangeLabel(task)}」`, neighbor ? { id: neighbor.dataset.id, area: "deleted", action: "purge" } : { id: "", area: "deleted", action: "purge" });
    } else {
      const count = state.tasks.filter(isDeleted).length;
      state.tasks = state.tasks.filter(task => !isDeleted(task));
      commit(`已清空 ${count} 件已删除待办`, { id: "", area: "deleted", action: "purge" });
    }
  }
  purgeCancel.addEventListener("click", closePurgeDialog);
  purgeConfirm.addEventListener("click", confirmPurge);
  purgeDialog.addEventListener("cancel", event => { event.preventDefault(); closePurgeDialog(); });
  purgeDialog.addEventListener("click", event => { if (event.target === purgeDialog) closePurgeDialog(); });
  purgeDialog.addEventListener("close", () => {
    pendingPurge = null;
    purgeDescription.textContent = "";
  });
  clearTrashButton.addEventListener("click", () => openPurgeDialog("all"));
  function moveTask(id, groupId, focusTarget) {
    const task = state.tasks.find(item => item.id === id);
    if (!task || (groupId && !state.groups.some(group => group.id === groupId))) return;
    if (task.groupId === groupId) return;
    task.groupId = groupId;
    commit(`已移至「${groupName(groupId)}」`, focusTarget);
  }
  for (const nav of [$("#system-groups"), $("#custom-groups")]) {
    nav.addEventListener("click", event => {
      const remove = event.target.closest("button[data-action='group-delete']");
      if (remove) {
        openGroupDeleteDialog(remove.dataset.deleteGroup, remove);
        return;
      }
      const target = event.target.closest("button[data-group-id]");
      if (!target) return;
      activeGroup = target.dataset.groupId;
      workspaceView = "todo";
      resetSpecialFields();
      render();
      [...nav.querySelectorAll("button[data-group-id]")].find(item => item.dataset.groupId === activeGroup)?.focus({ preventScroll: true });
    });
    nav.addEventListener("dragover", event => {
      const target = event.target.closest("button[data-group-id]");
      if (!target || ["all", "done", "deleted"].includes(target.dataset.groupId) || !draggingId) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      target.classList.add("drag-over");
    });
    nav.addEventListener("dragleave", event => {
      const target = event.target.closest("button[data-group-id]");
      if (target && !target.contains(event.relatedTarget)) target.classList.remove("drag-over");
    });
    nav.addEventListener("drop", event => {
      const target = event.target.closest("button[data-group-id]");
      if (!target || ["all", "done", "deleted"].includes(target.dataset.groupId) || !draggingId) return;
      event.preventDefault();
      const id = event.dataTransfer.getData("application/x-yijian-task");
      if (id !== draggingId) return;
      draggingId = null;
      target.classList.remove("drag-over");
      const special = specialGroup(target.dataset.groupId);
      if (special) {
        const task = state.tasks.find(item => item.id === id);
        if (task && !task[special.field]) { task[special.field] = true; commit(`已加入「${special.name}」，原分组保持不变`); }
      } else moveTask(id, target.dataset.groupId === "ungrouped" ? null : target.dataset.groupId);
    });
  }
  for (const root of [list, completedList, pinnedList, urgentList]) {
    root.addEventListener("dragstart", event => {
      const card = event.target.closest(".task-card");
      if (!card || event.target.closest("button,select,option")) { event.preventDefault(); return; }
      draggingId = card.dataset.id;
      event.dataTransfer.setData("application/x-yijian-task", draggingId);
      event.dataTransfer.setData("text/plain", draggingId);
      event.dataTransfer.effectAllowed = "move";
      card.classList.add("dragging");
    });
    root.addEventListener("dragend", () => {
      draggingId = null;
      lastDragEndAt = Date.now();
      document.querySelectorAll(".dragging,.drag-over").forEach(node => node.classList.remove("dragging", "drag-over"));
    });
    root.addEventListener("click", event => {
      const target = event.target.closest("button[data-action]");
      if (!target) return;
      const card = target.closest(".task-card");
      const task = state.tasks.find(item => item.id === card.dataset.id);
      if (!task) return;
      if (target.dataset.action === "edit") {
        if (!isDeleted(task)) openEditor(task, card.dataset.area, card);
      } else if (target.dataset.action === "fold") {
        task.collapsed = !task.collapsed;
        commit(null, { id: task.id, area: card.dataset.area, action: "fold" });
      } else if (target.dataset.action === "pin") {
        if (isDeleted(task)) return;
        task.pinnedAt = task.pinnedAt ? 0 : state.tasks.reduce((latest, item) => Math.max(latest, item.pinnedAt + 1), Date.now());
        commit(task.pinnedAt ? task.longTerm ? "已记录置顶状态，长期事项不在右侧置顶区展示" : task.completed ? "已记录置顶状态，取消完成后会回到右侧" : "已置顶，切换分组也能看见" : "已取消置顶", { id: task.id, area: card.dataset.area, action: "pin" });
      } else if (target.dataset.action === "attach") {
        openAttachmentPicker(task.id);
      } else if (target.dataset.action === "complete") {
        if (isDeleted(task)) return;
        const nextCompleted = !task.completed;
        task.completedAt = nextCompleted ? state.tasks.reduce((latest, item) => Math.max(latest, item.completedAt + 1), Date.now()) : 0;
        task.completed = nextCompleted;
        commit(nextCompleted ? "已完成，仍保留在原分组" : "已恢复待办，回到原分组", { id: task.id, area: nextCompleted ? "completed" : "main", action: "complete" });
      } else if (target.dataset.action === "delete") {
        if (isDeleted(task)) return;
        const neighbor = card.nextElementSibling || card.previousElementSibling;
        task.deletedAt = state.tasks.reduce((latest, item) => Math.max(latest, item.deletedAt || 0), Date.now());
        commit("已移入已删除，可在左侧恢复", neighbor ? { id: neighbor.dataset.id, area: card.dataset.area, action: "delete" } : { id: "", action: "delete" });
      } else if (target.dataset.action === "restore") {
        if (!isDeleted(task)) return;
        task.deletedAt = 0;
        commit("已恢复待办，回到原分组", { id: task.id, area: "deleted", action: "restore" });
      } else if (target.dataset.action === "purge") {
        openPurgeDialog("task", task.id);
      }
    });
    root.addEventListener("change", event => {
      if (!event.target.matches(".move-select")) return;
      const card = event.target.closest(".task-card");
      moveTask(card.dataset.id, event.target.value || null, { id: card.dataset.id, area: card.dataset.area, action: "move" });
    });
    root.addEventListener("click", event => {
      if (event.target.closest("button,select,option,a,input,textarea,label")) return;
      if (draggingId || Date.now() - lastDragEndAt < 400) return;
      const card = event.target.closest(".task-card");
      if (!card || !root.contains(card)) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && selection.toString().trim()) return;
      const task = state.tasks.find(item => item.id === card.dataset.id);
      if (!task) return;
      openTaskPreview(task, card);
    });
  }
  input.addEventListener("compositionstart", () => { composing = true; });
  input.addEventListener("compositionend", () => { composing = false; });
  input.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    if (event.isComposing || composing || event.keyCode === 229) { event.preventDefault(); return; }
    if (!event.shiftKey) { event.preventDefault(); $("#add-form").requestSubmit(); }
  });
  input.addEventListener("input", () => input.setCustomValidity(""));
  headingInput.addEventListener("input", () => input.setCustomValidity(""));
  headingInput.addEventListener("keydown", event => { if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) event.preventDefault(); });
  $("#add-form").addEventListener("submit", event => {
    event.preventDefault();
    if (composing) return;
    const text = parseText(headingInput.value, input.value);
    if (!text.title && !text.content) { input.setCustomValidity("标题和正文至少填写一项"); input.reportValidity(); return; }
    if (text.title.length > 120) { input.setCustomValidity("标题最多 120 个字，请将其余内容换行写入正文"); input.reportValidity(); return; }
    const dueDate = $("#task-due-date").value || null;
    if (dueDate && !rules.validDueDate(dueDate)) { notify("请选择有效的截止日期"); return; }
    const categories = readSpecialFields("task");
    state.tasks.push({ id: makeId(), ...text, ...categories, collapsed: false, dueDate, priority: $("#task-priority").value, completed: false, completedAt: 0, deletedAt: 0, attachments: [], createdAt: Date.now(), pinnedAt: 0, groupId: ["all", "ungrouped"].includes(activeGroup) || specialGroup(activeGroup) ? null : activeGroup });
    input.value = "";
    headingInput.value = "";
    $("#task-due-date").value = "";
    $("#task-priority").value = "normal";
    resetSpecialFields();
    commit(categories.longTerm && activeGroup === "all" ? "已添加到「长期事项」，可从首页卡片查看" : "已添加待办");
    input.focus();
  });
  $("#start-button").addEventListener("click", () => input.focus());
  function todayKey() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  function renderDaily() {
    dailyDate = todayKey();
    $("#daily-date").textContent = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date());
    $("#daily-list").replaceChildren(...state.dailyTasks.map(task => {
      const row = element("li", `daily-item${task.completedOn === dailyDate ? " is-done" : ""}`);
      row.dataset.id = task.id;
      const checkbox = element("input", "daily-checkbox");
      checkbox.type = "checkbox";
      checkbox.checked = task.completedOn === dailyDate;
      checkbox.setAttribute("aria-label", `完成每日任务：${task.title}`);
      const title = element("input", "daily-item-title");
      title.type = "text";
      title.value = task.title;
      title.maxLength = 200;
      title.setAttribute("aria-label", "编辑每日任务内容");
      row.append(checkbox, title, button("daily-delete", `删除每日任务：${task.title}`, "trash"));
      return row;
    }));
    const completed = state.dailyTasks.filter(task => task.completedOn === dailyDate).length;
    $("#daily-summary").textContent = `今天已完成 ${completed} / ${state.dailyTasks.length}`;
    $("#daily-progress").max = Math.max(1, state.dailyTasks.length);
    $("#daily-progress").value = completed;
    $("#daily-empty").hidden = state.dailyTasks.length > 0;
  }
  function openDaily() {
    renderDaily();
    const dialog = $("#daily-dialog");
    if (!dialog.open) {
      dialog.showModal();
      animateSourceDialogOpen(dialog, $("#daily-button"));
    }
    $("#daily-done").focus();
  }
  function closeDailyDialog() {
    closeSourceDialog($("#daily-dialog"), $("#daily-button"));
  }
  $("#daily-button").addEventListener("click", openDaily);
  $("#daily-save").addEventListener("click", async () => {
    writeBrowser();
    if (["http:", "https:"].includes(location.protocol)) {
      await saveLocal();
      $("#daily-save-hint").textContent = localAvailable && diskRevision && diskModifiedAt === state.modifiedAt ? "每日任务已保存到本地，以后每天沿用这份清单，需要时再修改。" : "本地保存未成功，请查看页面提示；更改仍保留在浏览器中。";
    } else {
      $("#daily-save-hint").textContent = browserAvailable ? "每日任务已保存在当前浏览器，以后每天沿用。写入电脑文件夹请通过启动待办.cmd 打开。" : "浏览器保存不可用，请通过启动待办.cmd 打开后保存到本地。";
      notify(browserAvailable ? "每日任务已保存，以后每天沿用" : "浏览器保存不可用");
    }
  });
  for (const id of ["#daily-close", "#daily-done"]) $(id).addEventListener("click", closeDailyDialog);
  $("#daily-dialog").addEventListener("cancel", event => { event.preventDefault(); closeDailyDialog(); });
  $("#daily-dialog").addEventListener("close", () => { clearSourceDialogMotion($("#daily-dialog")); $("#daily-button").focus({ preventScroll: true }); });
  $("#daily-add-form").addEventListener("submit", event => {
    event.preventDefault();
    const title = $("#daily-input").value.trim();
    if (!title) { $("#daily-input").setCustomValidity("请输入每日任务内容"); $("#daily-input").reportValidity(); return; }
    if (state.dailyTasks.length >= 500) { notify("每日任务最多添加 500 项"); return; }
    state.dailyTasks.push({ id: makeId(), title, completedOn: null });
    $("#daily-input").value = "";
    commit();
    renderDaily();
    $("#daily-input").focus();
  });
  $("#daily-input").addEventListener("input", () => $("#daily-input").setCustomValidity(""));
  $("#daily-input").addEventListener("keydown", event => { if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) event.preventDefault(); });
  $("#daily-list").addEventListener("input", event => {
    if (!event.target.matches(".daily-item-title")) return;
    const task = state.dailyTasks.find(item => item.id === event.target.closest("li").dataset.id);
    if (!task) return;
    const title = event.target.value.trim();
    if (!title) { $("#daily-save-hint").textContent = "任务内容不能为空，清空后会保留上次保存的内容。"; return; }
    task.title = title;
    event.target.closest("li").querySelector(".daily-checkbox").setAttribute("aria-label", `完成每日任务：${title}`);
    commit();
    $("#daily-save-hint").textContent = "清单自动保留在浏览器，点击「保存每日任务」可写入本地。";
  });
  $("#daily-list").addEventListener("focusout", event => {
    if (!event.target.matches(".daily-item-title")) return;
    const task = state.dailyTasks.find(item => item.id === event.target.closest("li").dataset.id);
    if (task) event.target.value = task.title;
  });
  $("#daily-list").addEventListener("keydown", event => {
    if (event.target.matches(".daily-item-title") && event.key === "Enter" && !event.isComposing && event.keyCode !== 229) { event.preventDefault(); event.target.blur(); }
  });
  $("#daily-list").addEventListener("change", event => {
    if (!event.target.matches(".daily-checkbox")) return;
    const task = state.dailyTasks.find(item => item.id === event.target.closest("li").dataset.id);
    if (!task) return;
    task.completedOn = event.target.checked ? todayKey() : null;
    const id = task.id;
    commit();
    renderDaily();
    [...$("#daily-list").children].find(row => row.dataset.id === id)?.querySelector(".daily-checkbox").focus();
  });
  $("#daily-list").addEventListener("click", event => {
    const target = event.target.closest(".daily-delete-button");
    if (!target) return;
    state.dailyTasks = state.dailyTasks.filter(task => task.id !== target.closest("li").dataset.id);
    commit("已删除每日任务");
    renderDaily();
    $("#daily-input").focus();
  });
  $("#cancel-edit").addEventListener("click", closeEditDialog);
  editDialog.addEventListener("cancel", event => { event.preventDefault(); closeEditDialog(); });
  editDialog.addEventListener("close", () => {
    clearSourceDialogMotion(editDialog);
    const previous = editing;
    editing = null;
    if (!previous) return;
    if (previous.area === "calendar") {
      const agenda = [...$("#calendar-agenda-list").querySelectorAll("[data-task-id]")].find(node => node.dataset.taskId === previous.id);
      (agenda || $("#calendar-grid .calendar-day-number[tabindex='0']"))?.focus({ preventScroll: true });
      return;
    }
    const root = rootFor(previous.area);
    [...root.children].find(card => card.dataset.id === previous.id)?.querySelector(".edit-button")?.focus({ preventScroll: true });
  });
  for (const field of [$("#edit-title"), $("#edit-content")]) {
    field.addEventListener("input", () => { $("#edit-error").textContent = ""; });
    field.addEventListener("keydown", event => {
      if (event.key !== "Enter") return;
      if (event.isComposing || event.keyCode === 229) { if (field.id === "edit-title" || event.ctrlKey || event.metaKey) event.preventDefault(); return; }
      if (event.ctrlKey || event.metaKey) { event.preventDefault(); $("#edit-form").requestSubmit(); }
    });
  }
  $("#edit-form").addEventListener("submit", event => {
    event.preventDefault();
    if (editDialog.classList.contains("is-closing")) return;
    const text = parseText($("#edit-title").value, $("#edit-content").value);
    if (!text.title && !text.content) { $("#edit-error").textContent = "标题和正文至少填写一项。"; return; }
    if (text.title.length > 120) { $("#edit-error").textContent = "标题最多 120 个字，请将其余内容换行写入正文。"; return; }
    const task = state.tasks.find(item => item.id === editing?.id);
    if (!task) { $("#edit-error").textContent = "这条待办已被删除，请关闭编辑窗口。"; return; }
    if (task.title !== editing.title || task.content !== editing.content || task.dueDate !== editing.dueDate || task.priority !== editing.priority || task.homework !== editing.homework || task.longTerm !== editing.longTerm) { $("#edit-error").textContent = "这条待办已在其他页面修改，请关闭后重新编辑。"; return; }
    const dueDate = $("#edit-due-date").value || null;
    if (dueDate && !rules.validDueDate(dueDate)) { $("#edit-error").textContent = "请选择有效的截止日期。"; return; }
    const target = editing;
    Object.assign(task, text, readSpecialFields("edit"), { dueDate, priority: $("#edit-priority").value });
    closeEditDialog();
    commit("已保存修改", target);
  });
  $("#add-group-button").addEventListener("click", () => { $("#group-form").reset(); $("#group-error").textContent = ""; dialog.showModal(); groupInput.focus(); });
  $("#cancel-group").addEventListener("click", () => dialog.close());
  groupInput.addEventListener("input", () => { $("#group-error").textContent = ""; });
  groupInput.addEventListener("keydown", event => { if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) event.preventDefault(); });
  $("#group-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = groupInput.value.trim();
    if (!validGroupName(name)) { $("#group-error").textContent = "请输入有效文件夹名，勿使用斜杠、特殊符号或系统保留名称。"; return; }
    if (state.groups.some(group => group.name.toLowerCase() === name.toLowerCase())) { $("#group-error").textContent = "这个分组已经存在，换个名字吧。"; return; }
    const group = { id: makeId(), name };
    state.groups.push(group);
    activeGroup = group.id;
    workspaceView = "todo";
    resetSpecialFields();
    dialog.close();
    commit(`已创建「${name}」`);
    input.focus();
  });
  function focusCurrentGroup() {
    const target = [...document.querySelectorAll("#system-groups button[data-group-id], #custom-groups button[data-group-id]")].find(item => item.dataset.groupId === activeGroup);
    (target || $("#add-group-button")).focus({ preventScroll: true });
  }
  function openGroupDeleteDialog(groupId, source) {
    const group = state.groups.find(item => item.id === groupId);
    if (!group) return;
    pendingGroupDelete = groupId;
    const count = state.tasks.filter(task => task.groupId === groupId).length;
    groupDeleteDescription.textContent = count
      ? `「${group.name}」分组中的 ${count} 件待办会移入「未分组」，待办本身不会被删除。`
      : `「${group.name}」分组中没有待办。`;
    groupDeleteWarning.textContent = count
      ? "完成、置顶、已删除状态和附件都会保留；删除后可以重新创建同名分组。"
      : "删除后分组会从左侧移除，可以随时重新创建。";
    groupDeleteDialog.showModal();
    animateSourceDialogOpen(groupDeleteDialog, source);
    groupDeleteCancel.focus({ preventScroll: true });
  }
  function closeGroupDeleteDialog() {
    pendingGroupDelete = null;
    if (groupDeleteDialog.open) closeSourceDialog(groupDeleteDialog);
  }
  function confirmGroupDelete() {
    const groupId = pendingGroupDelete;
    const group = state.groups.find(item => item.id === groupId);
    if (!group) { closeGroupDeleteDialog(); return; }
    const count = state.tasks.filter(task => task.groupId === groupId).length;
    pendingGroupDelete = null;
    closeSourceDialog(groupDeleteDialog);
    state.groups = state.groups.filter(item => item.id !== groupId);
    for (const task of state.tasks) if (task.groupId === groupId) task.groupId = null;
    if (activeGroup === groupId) activeGroup = "all";
    commit(count ? `已删除分组「${group.name}」，${count} 件待办移至未分组` : `已删除分组「${group.name}」`);
    focusCurrentGroup();
  }
  groupDeleteCancel.addEventListener("click", closeGroupDeleteDialog);
  groupDeleteConfirm.addEventListener("click", confirmGroupDelete);
  groupDeleteDialog.addEventListener("cancel", event => { event.preventDefault(); closeGroupDeleteDialog(); });
  groupDeleteDialog.addEventListener("click", event => { if (event.target === groupDeleteDialog) closeGroupDeleteDialog(); });
  groupDeleteDialog.addEventListener("close", () => {
    clearSourceDialogMotion(groupDeleteDialog);
    pendingGroupDelete = null;
    focusCurrentGroup();
  });

  const calendarView = $("#calendar-view");
  const todoView = $("#todo-view");
  const calendarGrid = $("#calendar-grid");
  const calendarTooltip = $("#calendar-tooltip");
  const workspaceButtons = [...document.querySelectorAll("#workspace-switcher [data-workspace]")];
  const CALENDAR_WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  let calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let calendarSelected = todayKey();
  let calendarDueIndex = new Map();
  let calendarTodayKey = todayKey();
  const CAL_SHAPE_KEY = "yijian.calShape";
  const shapeButtons = [...document.querySelectorAll(".calendar-shape-toggle [data-shape]")];
  function readCalendarShape() {
    try { const value = localStorage.getItem(CAL_SHAPE_KEY); return value === "rounded" ? "rounded" : "circle"; } catch { return "circle"; }
  }
  function setCalendarShape(shape, persist = true) {
    const next = shape === "rounded" ? "rounded" : "circle";
    calendarView.dataset.shape = next;
    for (const button of shapeButtons) button.setAttribute("aria-pressed", String(button.dataset.shape === next));
    if (persist) { try { localStorage.setItem(CAL_SHAPE_KEY, next); } catch { /* 存储不可用时仅本次页面生效 */ } }
  }
  for (const button of shapeButtons) button.addEventListener("click", () => setCalendarShape(button.dataset.shape));
  setCalendarShape(readCalendarShape(), false);
  const CAL_SIZE_KEY = "yijian.calSize";
  const sizeInput = $("#calendar-size");
  const sizeValue = $("#calendar-size-value");
  function readCalendarSize() {
    try { const value = parseFloat(localStorage.getItem(CAL_SIZE_KEY)); return Number.isFinite(value) ? Math.min(1.5, Math.max(0.7, value)) : 1; } catch { return 1; }
  }
  function setCalendarSize(scale, persist = true) {
    const next = Math.min(1.5, Math.max(0.7, Number(scale) || 1));
    calendarView.style.setProperty("--cal-num-scale", String(next));
    sizeInput.value = String(next);
    sizeValue.textContent = `${Math.round(next * 100)}%`;
    if (persist) { try { localStorage.setItem(CAL_SIZE_KEY, String(next)); } catch { /* 存储不可用时仅本次页面生效 */ } }
  }
  sizeInput.addEventListener("input", () => setCalendarSize(sizeInput.value));
  setCalendarSize(readCalendarSize(), false);
  function localDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  function parseDateKey(key) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  function addCalendarDays(date, amount) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
  }
  function daysInMonth(date) {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  }
  function syncWorkspaceChrome() {
    document.querySelector(".app-shell").dataset.workspace = workspaceView;
    todoView.hidden = workspaceView !== "todo";
    calendarView.hidden = workspaceView !== "calendar";
    for (const item of workspaceButtons) {
      const active = item.dataset.workspace === workspaceView;
      item.classList.toggle("active", active);
      item.setAttribute("aria-current", active ? "page" : "false");
    }
    if (workspaceView === "calendar") $("#breadcrumb-current").textContent = "计划日历";
    if (appView !== "todo") return;
    if (workspaceView === "calendar") document.title = "计划日历 · 一件";
    else document.title = "一件 · 我的待办";
    const pageKey = workspaceView === "calendar" ? "calendar" : `todo:${activeGroup}`;
    if (lastPageKey !== pageKey) {
      lastPageKey = pageKey;
      playPageTransition();
    }
  }
  function setWorkspace(view) {
    const next = ["todo", "calendar"].includes(view) ? view : "todo";
    if (next === workspaceView) { syncWorkspaceChrome(); return; }
    workspaceView = next;
    hideCalendarTooltip();
    if (workspaceView === "calendar") {
      syncWorkspaceChrome();
      renderFolders();
      renderCalendar();
    } else {
      render();
    }
  }
  for (const item of workspaceButtons) item.addEventListener("click", () => setWorkspace(item.dataset.workspace));
  function appViewFromHash() {
    if (location.hash.startsWith("#learning")) return "learning";
    if (location.hash === "#todo" || location.hash.startsWith("#transfer=")) return "todo";
    return "portal";
  }
  function learningViewFromHash() {
    if (location.hash === "#learning-timetable") return "timetable";
    if (location.hash === "#learning-knowledge") return "knowledge";
    if (location.hash === "#learning-review") return "review";
    if (location.hash === "#learning-focus") return "focus";
    return "overview";
  }
  function syncShellVisibility() {
    portalView.hidden = appView !== "portal";
    appShell.hidden = appView !== "todo";
    learningShell.hidden = appView !== "learning";
    document.body.dataset.appView = appView;
  }
  function renderPortalSummary() {
    const activeTasks = state.tasks.filter(task => !isDeleted(task));
    const pending = activeTasks.filter(task => !task.completed).length;
    const completed = activeTasks.length - pending;
    portalTodoSummary.textContent = activeTasks.length
      ? `${pending} 件待办 · ${completed} 件已完成`
      : "还没有待办，从第一件开始";
  }
  function syncLearningChrome() {
    const labels = { overview: "学习总览", timetable: "课表", knowledge: "知识内容", review: "艾宾浩斯", focus: "专注钟" };
    learningOverview.hidden = learningView !== "overview";
    timetableView.hidden = learningView !== "timetable";
    knowledgeView.hidden = learningView !== "knowledge";
    reviewView.hidden = learningView !== "review";
    focusView.hidden = learningView !== "focus";
    for (const item of learningNavItems) {
      const active = item.dataset.learningView === learningView;
      item.classList.toggle("active", active);
      item.setAttribute("aria-current", active ? "page" : "false");
      const state = item.querySelector(".learning-nav-state");
      if (state) state.textContent = active ? "当前" : item.dataset.learningView === "overview" ? "总览" : "已接入";
    }
    learningBreadcrumbCurrent.textContent = labels[learningView];
    if (learningView === "timetable") document.title = "课表 · 学习系统 · 一件";
    else if (learningView === "knowledge") document.title = "知识内容 · 学习系统 · 一件";
    else if (learningView === "review") document.title = "艾宾浩斯 · 学习系统 · 一件";
    else if (learningView === "focus") { if (!focusActive) document.title = "专注钟 · 学习系统 · 一件"; }
    else document.title = "学习系统 · 一件";
  }
  function showLearningView(view) {
    if (!["overview", "timetable", "knowledge", "review", "focus"].includes(view)) view = "overview";
    if (focusActive && view !== "focus") return;
    const changed = learningView !== view;
    learningView = view;
    syncLearningChrome();
    if (view === "timetable") {
      renderTimetable();
    } else if (view === "knowledge") {
      renderKnowledge();
    } else if (view === "review") {
      reviewChartNeedsAnimation = true;
      renderReview();
    } else if (view === "focus") {
      syncFocusSetup();
    }
    if (changed) window.scrollTo(0, 0);
  }
  for (const item of learningNavItems) item.addEventListener("click", () => {
    const route = LEARNING_ROUTES[item.dataset.learningView];
    if (location.hash === route) showLearningView(item.dataset.learningView);
    else location.hash = route;
  });
  function showAppView(view) {
    if (!["portal", "todo", "learning"].includes(view)) view = "portal";
    if (focusActive && view !== "learning") return;
    const changed = appView !== view;
    appView = view;
    syncShellVisibility();
    if (view === "todo") {
      if (workspaceView === "calendar") {
        renderFolders();
        renderCalendar();
      } else {
        render();
      }
      syncWorkspaceChrome();
    } else {
      clearPageTransition();
      lastPageKey = "";
      if (view === "learning") {
        showLearningView(learningViewFromHash());
      } else {
        document.title = "一件 · 总主页";
        renderPortalSummary();
      }
    }
    if (changed) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", () => {
    if (focusActive) { history.replaceState(null, "", "#learning-focus"); return; }
    showAppView(appViewFromHash());
  });
  function buildCalendarDueIndex() {
    const index = new Map();
    for (const task of state.tasks) {
      if (isDeleted(task) || !rules.validDueDate(task.dueDate)) continue;
      const tasks = index.get(task.dueDate);
      if (tasks) tasks.push(task);
      else index.set(task.dueDate, [task]);
    }
    for (const tasks of index.values()) tasks.sort((a, b) => Number(a.completed) - Number(b.completed) || Number(rules.isUrgent(b)) - Number(rules.isUrgent(a)) || a.createdAt - b.createdAt);
    return index;
  }
  function calendarTaskMeta(task) {
    const parts = [groupName(task.groupId)];
    if (task.homework) parts.push("作业");
    if (task.longTerm) parts.push("长期事项");
    if (task.completed) parts.push("已完成");
    else if (rules.isUrgent(task)) parts.push(rules.urgentReason(task));
    else parts.push("一般");
    return parts.join(" · ");
  }
  function renderCalendar(animateDirection = null) {
    calendarDueIndex = buildCalendarDueIndex();
    calendarTodayKey = todayKey();
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    $("#calendar-month-title").replaceChildren(document.createTextNode(`${year} 年 ${month + 1} 月`), element("span", "heading-dot", "."));
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - ((first.getDay() + 6) % 7));
    const selectedDate = parseDateKey(calendarSelected);
    const fragment = document.createDocumentFragment();
    let dueDays = 0, dueTasks = 0;
    for (let week = 0; week < 6; week++) {
      const row = element("div", "calendar-week");
      row.setAttribute("role", "row");
      for (let column = 0; column < 7; column++) {
        const date = addCalendarDays(start, week * 7 + column);
        const key = localDateKey(date);
        const tasks = calendarDueIndex.get(key) || [];
        const pending = tasks.filter(task => !task.completed);
        const outside = date.getMonth() !== month;
        const selected = key === calendarSelected;
        const cell = element("div", "calendar-day");
        cell.dataset.date = key;
        cell.setAttribute("role", "gridcell");
        cell.setAttribute("aria-selected", String(selected));
        cell.classList.toggle("is-outside", outside);
        cell.classList.toggle("is-selected", selected);
        cell.classList.toggle("is-today", key === calendarTodayKey);
        cell.classList.toggle("is-weekend", date.getDay() === 0 || date.getDay() === 6);
        cell.classList.toggle("has-due", pending.length > 0);
        if (!outside && pending.length) { dueDays += 1; dueTasks += pending.length; }
        const number = element("button", "calendar-day-number", String(date.getDate()));
        number.type = "button";
        number.dataset.date = key;
        number.tabIndex = selected ? 0 : -1;
        number.setAttribute("aria-label", `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日，${CALENDAR_WEEKDAYS[date.getDay()]}${tasks.length ? `，${pending.length} 件未完成、共 ${tasks.length} 件截止待办` : "，没有待办截止"}`);
        cell.append(number);
        row.append(cell);
      }
      fragment.append(row);
    }
    calendarGrid.replaceChildren(fragment);
    $("#calendar-month-summary").textContent = dueDays ? `本月 ${dueDays} 天有截止 · ${dueTasks} 件未完成` : "本月暂无待办截止";
    $("#calendar-agenda-title").textContent = `${selectedDate.getFullYear()} 年 ${selectedDate.getMonth() + 1} 月 ${selectedDate.getDate()} 日 · ${CALENDAR_WEEKDAYS[selectedDate.getDay()]}`;
    renderCalendarAgenda();
    hideCalendarTooltip();
    if (typeof animateDirection === "number") playPageTransition();
  }
  function renderCalendarAgenda() {
    const tasks = calendarDueIndex.get(calendarSelected) || [];
    $("#calendar-agenda-count").textContent = String(tasks.length);
    $("#calendar-agenda-list").replaceChildren(...tasks.map((task, index) => {
      const item = element("li", `calendar-agenda-item${task.completed ? " is-done" : ""}`);
      item.dataset.taskId = task.id;
      item.style.setProperty("--agenda-index", String(Math.min(index, 10)));
      const open = element("button", "calendar-agenda-open");
      open.type = "button";
      open.dataset.taskId = task.id;
      const top = element("div", "calendar-agenda-top");
      top.append(element("strong", "", taskLabel(task)), element("span", `calendar-agenda-status${!task.completed && rules.isUrgent(task) ? " is-urgent" : ""}`, task.completed ? "已完成" : rules.isUrgent(task) ? rules.urgentReason(task) : "待办"));
      open.append(top);
      if (task.content && task.content !== taskLabel(task)) open.append(element("p", "calendar-agenda-content", task.content));
      open.append(element("span", "calendar-agenda-meta", `${calendarTaskMeta(task)} · 截止 ${task.dueDate}`));
      item.append(open);
      return item;
    }));
    $("#calendar-agenda-empty").hidden = tasks.length > 0;
  }
  function normalizeTimetableWeeks(value) {
    if (!Array.isArray(value)) throw new Error("课程周次无效");
    const weeks = new Set();
    for (const entry of value) {
      if (Number.isInteger(entry) && entry >= 1 && entry <= 30) { weeks.add(entry); continue; }
      if (Array.isArray(entry) && entry.length === 2 && entry.every(number => Number.isInteger(number) && number >= 1 && number <= 30) && entry[0] <= entry[1]) {
        for (let week = entry[0]; week <= entry[1]; week++) weeks.add(week);
        continue;
      }
      throw new Error("课程周次无效");
    }
    const sorted = [...weeks].sort((a, b) => a - b);
    if (!sorted.length) throw new Error("课程缺少周次");
    return sorted;
  }
  function normalizeTimetable(raw) {
    if (!raw || raw.format !== TIMETABLE_FORMAT || typeof raw.term !== "string" || !raw.term.trim() || !Array.isArray(raw.courses)) throw new Error("不是有效的课表文件");
    if (raw.courses.length > 300) throw new Error("课程安排超过 300 条");
    const text = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
    const ids = new Set();
    const courses = raw.courses.map(course => {
      if (!course || typeof course.name !== "string" || !course.name.trim()) throw new Error("课程名称不能为空");
      const weekday = Number(course.weekday);
      const slot = Number(course.slot);
      if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7) throw new Error(`「${course.name}」的星期无效`);
      if (!Number.isInteger(slot) || slot < 1 || slot > 5) throw new Error(`「${course.name}」的节次无效`);
      let id = typeof course.id === "string" && /^[a-zA-Z0-9-]{1,100}$/.test(course.id) ? course.id : makeId();
      while (ids.has(id)) id = makeId();
      ids.add(id);
      const color = typeof course.color === "string" && TIMETABLE_COLORS.includes(course.color) ? course.color : "";
      return {
        id,
        name: course.name.trim().slice(0, 120),
        code: text(course.code, 80),
        teacher: text(course.teacher, 60),
        location: text(course.location, 80),
        weekday,
        slot,
        periods: text(course.periods, 20),
        weeks: normalizeTimetableWeeks(course.weeks),
        color
      };
    });
    if (!courses.length) throw new Error("课表里还没有课程");
    return { format: TIMETABLE_FORMAT, term: raw.term.trim().slice(0, 60), title: text(raw.title, 60) || "我的课表", courses };
  }
  function readTimetable() {
    try {
      const raw = localStorage.getItem(TIMETABLE_KEY);
      return raw ? normalizeTimetable(JSON.parse(raw)) : null;
    } catch { return null; }
  }
  function writeTimetable() {
    try {
      localStorage.setItem(TIMETABLE_KEY, JSON.stringify(timetableData));
      return true;
    } catch {
      notify("课表保存失败，当前数据仅在本次会话有效");
      return false;
    }
  }
  function formatTimetableWeeks(weeks) {
    const parts = [];
    for (let index = 0; index < weeks.length; index++) {
      const start = weeks[index];
      let end = start;
      while (index + 1 < weeks.length && weeks[index + 1] === end + 1) end = weeks[++index];
      parts.push(start === end ? String(start) : `${start}-${end}`);
    }
    return `${parts.join("、")}周`;
  }
  function timetableTone(course) {
    if (course.color) return course.color;
    let hash = 0;
    for (const character of course.name) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
    return TIMETABLE_COLORS[hash % TIMETABLE_COLORS.length];
  }
  function timetableCourseCard(course, mobile = false) {
    const hasNote = Boolean(studyNoteFor(courseStudyKey(course)));
    const card = element("article", `timetable-course${mobile ? " is-mobile" : ""}${hasNote ? " has-note" : ""}`);
    card.dataset.tone = timetableTone(course);
    card.dataset.courseId = course.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `${course.name}，查看学习明细${hasNote ? "，今日已记录" : ""}`);
    card.title = `${course.name}${course.teacher ? ` · ${course.teacher}` : ""}${course.location ? ` · ${course.location}` : ""}；点击记录今天的学习内容`;
    const activate = () => openStudyDialog(course, card);
    card.addEventListener("click", activate);
    card.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      activate();
    });
    const top = element("div", "timetable-course-top");
    top.append(element("strong", "timetable-course-name", course.name));
    if (mobile) top.append(element("span", "timetable-course-period", course.periods || TIMETABLE_PERIODS[course.slot - 1].detail));
    card.append(top);
    if (course.code) card.append(element("span", "timetable-course-code", course.code));
    if (course.teacher || course.location) {
      const meta = element("p", "timetable-course-meta");
      if (course.teacher) meta.append(element("span", "", course.teacher));
      if (course.location) meta.append(element("span", "", course.location));
      card.append(meta);
    }
    const foot = element("div", "timetable-course-foot");
    foot.append(element("span", "", formatTimetableWeeks(course.weeks)));
    if (!mobile) foot.append(element("span", "", course.periods || TIMETABLE_PERIODS[course.slot - 1].detail));
    card.append(foot);
    return card;
  }
  function renderTimetableGrid(courses) {
    const today = new Date().getDay() || 7;
    const cells = [];
    const corner = element("div", "timetable-corner", "节次");
    corner.setAttribute("role", "columnheader");
    cells.push(corner);
    TIMETABLE_DAYS.forEach((name, index) => {
      const day = index + 1;
      const head = element("div", `timetable-day-head${day === today ? " is-today" : ""}`);
      head.setAttribute("role", "columnheader");
      head.append(element("strong", "", name), element("span", "", `${courses.filter(course => course.weekday === day).length} 项`));
      cells.push(head);
    });
    for (const period of TIMETABLE_PERIODS) {
      const label = element("div", "timetable-period");
      label.setAttribute("role", "rowheader");
      label.append(element("strong", "", period.label), element("span", "", `（${period.detail}）`), element("time", "", period.time));
      cells.push(label);
      for (let day = 1; day <= 7; day++) {
        const cell = element("div", `timetable-cell${day === today ? " is-today" : ""}`);
        cell.setAttribute("role", "cell");
        const matches = courses.filter(course => course.weekday === day && course.slot === period.slot);
        if (matches.length) cell.append(...matches.map(course => timetableCourseCard(course)));
        else cell.append(element("span", "timetable-cell-empty", "—"));
        cells.push(cell);
      }
    }
    timetableGrid.replaceChildren(...cells);
  }
  function renderTimetableMobile(courses) {
    const counts = new Map(TIMETABLE_DAYS.map((name, index) => [index + 1, courses.filter(course => course.weekday === index + 1).length]));
    if (!counts.get(timetableSelectedDay) && courses.length) timetableSelectedDay = [...counts.entries()].find(([, count]) => count > 0)?.[0] || 1;
    const today = new Date().getDay() || 7;
    const tabs = TIMETABLE_DAYS.map((name, index) => {
      const day = index + 1;
      const active = day === timetableSelectedDay;
      const tab = element("button", `timetable-day-tab${active ? " active" : ""}${day === today ? " is-today" : ""}`);
      tab.type = "button";
      tab.dataset.day = String(day);
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(active));
      tab.append(element("strong", "", name.replace("周", "")), element("span", "", String(counts.get(day) || 0)));
      return tab;
    });
    timetableDayTabs.replaceChildren(...tabs);
    const dayCourses = courses.filter(course => course.weekday === timetableSelectedDay).sort((a, b) => a.slot - b.slot || a.name.localeCompare(b.name, "zh-CN"));
    if (!dayCourses.length) {
      const empty = element("div", "timetable-day-empty");
      empty.append(icon("calendar"), element("strong", "", `${TIMETABLE_DAYS[timetableSelectedDay - 1]}没有课程`), element("span", "", "切换星期或调整查看周次。"));
      timetableDayList.replaceChildren(empty);
      return;
    }
    timetableDayList.replaceChildren(...dayCourses.map(course => {
      const row = element("div", "timetable-mobile-row");
      row.append(element("time", "timetable-mobile-time", TIMETABLE_PERIODS[course.slot - 1].time), timetableCourseCard(course, true));
      return row;
    }));
  }
  function renderTimetable() {
    if (!timetableData) {
      timetableEmpty.hidden = false;
      timetableContent.hidden = true;
      timetableTerm.hidden = true;
      return;
    }
    timetableEmpty.hidden = true;
    timetableContent.hidden = false;
    timetableTerm.hidden = false;
    timetableTerm.textContent = timetableData.term;
    const weekValues = [...new Set(timetableData.courses.flatMap(course => course.weeks))].sort((a, b) => a - b);
    if (timetableWeek !== "all" && !weekValues.includes(Number(timetableWeek))) timetableWeek = "all";
    const options = [element("option", "", "全部周次")];
    options[0].value = "all";
    for (const week of weekValues) {
      const option = element("option", "", `第 ${week} 周`);
      option.value = String(week);
      options.push(option);
    }
    timetableWeekSelect.replaceChildren(...options);
    timetableWeekSelect.value = String(timetableWeek);
    const courses = timetableWeek === "all" ? timetableData.courses : timetableData.courses.filter(course => course.weeks.includes(Number(timetableWeek)));
    const uniqueCourses = new Set(timetableData.courses.map(course => course.name)).size;
    timetableSummary.textContent = timetableWeek === "all" ? `${uniqueCourses} 门课程 · ${timetableData.courses.length} 个安排` : `第 ${timetableWeek} 周 · ${courses.length} 个安排`;
    timetableSubtitle.textContent = `${timetableData.term} · ${timetableData.title}`;
    renderTimetableGrid(courses);
    renderTimetableMobile(courses);
  }
  async function prepareTimetableImport(file) {
    try {
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) throw new Error("课表文件不能超过 2MB");
      const text = await file.text();
      let raw;
      try { raw = JSON.parse(text); } catch { throw new Error("文件不是有效的 JSON"); }
      const next = normalizeTimetable(raw);
      timetableData = next;
      timetableWeek = "all";
      timetableSelectedDay = new Date().getDay() || 7;
      writeTimetable();
      renderTimetable();
      notify(`课表已导入：${new Set(next.courses.map(course => course.name)).size} 门课程 · ${next.courses.length} 个安排`);
    } catch (error) {
      notify(`课表导入失败：${error.message}`);
    } finally {
      timetableFile.value = "";
    }
  }
  $("#timetable-import").addEventListener("click", () => { timetableFile.value = ""; timetableFile.click(); });
  $("#timetable-import-empty").addEventListener("click", () => { timetableFile.value = ""; timetableFile.click(); });
  timetableFile.addEventListener("change", async () => {
    const file = timetableFile.files?.[0];
    if (file) await prepareTimetableImport(file);
  });
  timetableWeekSelect.addEventListener("change", () => {
    timetableWeek = timetableWeekSelect.value;
    renderTimetable();
  });
  timetableDayTabs.addEventListener("click", event => {
    const tab = event.target.closest(".timetable-day-tab");
    if (!tab) return;
    timetableSelectedDay = Number(tab.dataset.day);
    const courses = timetableWeek === "all" ? timetableData?.courses || [] : (timetableData?.courses || []).filter(course => course.weeks.includes(Number(timetableWeek)));
    renderTimetableMobile(courses);
  });

  function studyDateLabel(dateKey) {
    const date = parseDateKey(dateKey);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
  function studyNoteTitle(note) {
    return `${note.courseName} · ${studyDateLabel(note.date)}`;
  }
  function courseStudyKey(course) {
    return course.name.trim().slice(0, 120);
  }
  function normalizeStudyNotes(raw) {
    if (!Array.isArray(raw)) return [];
    const ids = new Set();
    const noteKeys = new Set();
    return raw.slice(0, 2000).map(note => {
      if (!note || typeof note.id !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(note.id) || ids.has(note.id)) return null;
      const courseKey = typeof note.courseKey === "string" ? note.courseKey.trim().slice(0, 120) : typeof note.courseId === "string" ? note.courseId.trim().slice(0, 120) : "";
      if (!courseKey) return null;
      if (typeof note.courseName !== "string" || !note.courseName.trim()) return null;
      if (typeof note.date !== "string" || !rules.validDueDate(note.date)) return null;
      const content = typeof note.content === "string" ? note.content.trim().slice(0, 5000) : "";
      if (!content) return null;
      const noteKey = `${courseKey}|${note.date}`;
      if (noteKeys.has(noteKey)) return null;
      noteKeys.add(noteKey);
      ids.add(note.id);
      const text = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
      return {
        id: note.id,
        courseKey,
        courseName: note.courseName.trim().slice(0, 120),
        courseCode: text(note.courseCode, 80),
        teacher: text(note.teacher, 60),
        location: text(note.location, 80),
        periods: text(note.periods, 20),
        date: note.date,
        content,
        memoryId: typeof note.memoryId === "string" && /^[a-zA-Z0-9-]{1,100}$/.test(note.memoryId) ? note.memoryId : "",
        createdAt: validTime(note.createdAt) ? note.createdAt : Date.now(),
        updatedAt: validTime(note.updatedAt) ? note.updatedAt : validTime(note.createdAt) ? note.createdAt : Date.now()
      };
    }).filter(Boolean);
  }
  function readStudyNotes() {
    try {
      const raw = localStorage.getItem(STUDY_NOTES_KEY);
      return raw ? normalizeStudyNotes(JSON.parse(raw)) : [];
    } catch { return []; }
  }
  function writeStudyNotes() {
    try {
      localStorage.setItem(STUDY_NOTES_KEY, JSON.stringify(studyNotes));
      return true;
    } catch {
      notify("学习记录保存失败，当前更改仅在本页生效");
      return false;
    }
  }
  function studyNoteFor(courseKey, date = todayKey()) {
    return studyNotes.find(note => note.courseKey === courseKey && note.date === date) || null;
  }
  function syncStudyNoteMemory(note) {
    let memory = note.memoryId ? learningReviews.find(item => item.id === note.memoryId) : null;
    const title = studyNoteTitle(note);
    if (!memory) {
      memory = { id: makeId(), title, content: note.content, createdAt: Date.now(), reviews: [0, 0, 0, 0] };
      learningReviews.push(memory);
      note.memoryId = memory.id;
    } else {
      memory.title = title;
      memory.content = note.content;
    }
    return writeLearningReviews();
  }
  function closeStudyDialog() {
    studyError.textContent = "";
    studyCourse = null;
    closeSourceDialog(studyDialog);
  }
  function openStudyDialog(course, sourceCard = null) {
    studyCourse = course;
    const note = studyNoteFor(courseStudyKey(course));
    studyCourseCode.textContent = course.code || "无课程代码";
    studyCourseName.textContent = course.name;
    studyCourseTeacher.textContent = `${course.teacher || "教师未填写"} · ${formatTimetableWeeks(course.weeks)}`;
    studyCourseLocation.textContent = course.location || "未填写";
    studyCoursePeriod.textContent = course.periods || TIMETABLE_PERIODS[course.slot - 1].detail;
    studyDate.textContent = studyDateLabel(todayKey());
    studyContent.value = note?.content || "";
    studySyncHint.textContent = note ? "今天已记录过这门课，保存会更新原内容并同步到知识内容与艾宾浩斯；复习进度保持不变。" : "保存后会同步到「知识内容」，并生成「艾宾浩斯」中的记忆条目。";
    studyError.textContent = "";
    studyDialog.showModal();
    animateSourceDialogOpen(studyDialog, sourceCard);
    studyContent.focus();
  }
  function renderKnowledge() {
    knowledgeRecordCount.textContent = String(studyNotes.length);
    knowledgeCourseCount.textContent = String(new Set(studyNotes.map(note => note.courseKey)).size);
    let reviewing = 0;
    for (const note of studyNotes) {
      const memory = note.memoryId ? learningReviews.find(item => item.id === note.memoryId) : null;
      if (memory && memory.reviews.some(value => !value)) reviewing += 1;
    }
    knowledgeReviewCount.textContent = String(reviewing);
    const sorted = studyNotes.slice().sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt);
    knowledgeEmpty.hidden = sorted.length > 0;
    knowledgeList.hidden = sorted.length === 0;
    knowledgeSummary.textContent = sorted.length ? `${sorted.length} 条记录 · 最近更新 ${studyDateLabel(sorted[0].date)}` : "还没有记录";
    knowledgeList.replaceChildren(...sorted.map(note => {
      const item = element("li", "knowledge-card");
      item.dataset.noteId = note.id;
      const head = element("div", "knowledge-card-head");
      const title = element("div", "knowledge-card-title");
      title.append(element("span", "knowledge-card-course", note.courseName), element("time", "knowledge-card-date", studyDateLabel(note.date)));
      head.append(title);
      const memory = note.memoryId ? learningReviews.find(entry => entry.id === note.memoryId) : null;
      const done = memory ? memory.reviews.filter(Boolean).length : 0;
      const complete = Boolean(memory && memory.reviews.every(Boolean));
      const status = element("span", `knowledge-memory-state${complete ? " is-complete" : memory ? " is-active" : ""}`, complete ? `已完成 ${done}/4` : memory ? `复习中 ${done}/4` : "待同步");
      head.append(status);
      item.append(head);
      if (note.courseCode) item.append(element("span", "knowledge-card-code", note.courseCode));
      item.append(element("p", "knowledge-card-content", note.content));
      const foot = element("div", "knowledge-card-foot");
      const meta = element("span", "knowledge-card-meta");
      meta.append(document.createTextNode(note.teacher || "教师未填写"));
      if (note.location) meta.append(document.createTextNode(` · ${note.location}`));
      foot.append(meta);
      const link = element("a", "knowledge-review-link", complete ? "查看记忆" : "去复习");
      link.href = "#learning-review";
      foot.append(link);
      item.append(foot);
      return item;
    }));
  }
  studyForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!studyCourse) return;
    const content = studyContent.value.trim();
    if (!content) {
      studyError.textContent = "请先写下今天的学习内容";
      studyContent.focus();
      return;
    }
    const date = todayKey();
    const courseKey = courseStudyKey(studyCourse);
    const existing = studyNoteFor(courseKey, date);
    let note;
    if (existing) {
      Object.assign(existing, {
        courseName: studyCourse.name,
        courseCode: studyCourse.code || "",
        teacher: studyCourse.teacher || "",
        location: studyCourse.location || "",
        periods: studyCourse.periods || TIMETABLE_PERIODS[studyCourse.slot - 1].detail,
        content,
        updatedAt: Date.now()
      });
      note = existing;
    } else {
      note = {
        id: makeId(),
        courseKey,
        courseName: studyCourse.name,
        courseCode: studyCourse.code || "",
        teacher: studyCourse.teacher || "",
        location: studyCourse.location || "",
        periods: studyCourse.periods || TIMETABLE_PERIODS[studyCourse.slot - 1].detail,
        date,
        content,
        memoryId: "",
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      studyNotes.push(note);
    }
    const memorySaved = syncStudyNoteMemory(note);
    const notesSaved = writeStudyNotes();
    closeStudyDialog();
    if (appView === "learning" && learningView === "timetable") renderTimetable();
    renderKnowledge();
    if (appView === "learning" && learningView === "review") renderReview();
    if (notesSaved && memorySaved) notify(existing ? "学习记录已更新，知识内容与艾宾浩斯已同步" : "学习记录已保存，知识内容与艾宾浩斯已同步");
  });
  studyContent.addEventListener("input", () => { studyError.textContent = ""; });
  document.querySelector("#study-close").addEventListener("click", closeStudyDialog);
  document.querySelector("#study-cancel").addEventListener("click", closeStudyDialog);
  studyDialog.addEventListener("cancel", event => { event.preventDefault(); closeStudyDialog(); });
  studyDialog.addEventListener("click", event => { if (event.target === studyDialog) closeStudyDialog(); });
  studyDialog.addEventListener("close", () => { clearSourceDialogMotion(studyDialog); studyCourse = null; studyError.textContent = ""; });

  function readLearningReviews() {
    try {
      const raw = JSON.parse(localStorage.getItem(LEARNING_REVIEWS_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      const ids = new Set();
      return raw.slice(0, 500).map(item => {
        if (!item || typeof item.id !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(item.id) || ids.has(item.id)) return null;
        if (typeof item.title !== "string" || !item.title.trim() || !validTime(item.createdAt) || item.createdAt <= 0) return null;
        ids.add(item.id);
        const reviews = Array.isArray(item.reviews) && item.reviews.length === 4 && item.reviews.every(validTime) ? item.reviews.slice() : [0, 0, 0, 0];
        return { id: item.id, title: item.title.trim().slice(0, 200), content: typeof item.content === "string" ? item.content.trim().slice(0, 5000) : "", createdAt: item.createdAt, reviews };
      }).filter(Boolean);
    } catch { return []; }
  }
  function writeLearningReviews() {
    try {
      localStorage.setItem(LEARNING_REVIEWS_KEY, JSON.stringify(learningReviews));
      return true;
    } catch {
      notify("独立记忆数据保存失败，当前更改仅在本页生效");
      return false;
    }
  }
  function reviewDayNumber(value) {
    const date = new Date(value);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  }
  function reviewDays(item, now = Date.now()) {
    if (!item.createdAt) return 0;
    return Math.max(0, Math.round((reviewDayNumber(now) - reviewDayNumber(item.createdAt)) / 86400000));
  }
  function memoryRetention(days) {
    return 8 + 92 * Math.exp(-Math.max(0, days) / 3.4);
  }
  function reviewRecords(now = Date.now()) {
    return learningReviews.filter(item => item.reviews.some(value => !value))
      .map(item => {
        const days = reviewDays(item, now);
        const due = REVIEW_INTERVALS.map((interval, index) => !item.reviews[index] && days >= interval);
        return { item, days, done: item.reviews.filter(Boolean).length, due, dueIndexes: due.map((value, index) => value ? index : -1).filter(index => index >= 0) };
      })
      .sort((a, b) => a.item.createdAt - b.item.createdAt || a.item.title.localeCompare(b.item.title, "zh-CN"));
  }
  function nextReviewText(records) {
    let soonest = Infinity;
    for (const record of records) {
      REVIEW_INTERVALS.forEach((interval, index) => {
        if (!record.item.reviews[index]) {
          const remaining = interval - record.days;
          if (remaining > 0) soonest = Math.min(soonest, remaining);
        }
      });
    }
    return Number.isFinite(soonest) ? `下一次复习在 ${soonest} 天后` : "";
  }
  function reviewCard(record) {
    const { item, days, done, due, dueIndexes } = record;
    const card = element("li", "review-card");
    card.dataset.id = item.id;
    const top = element("div", "review-card-top");
    const tag = element("div", "review-card-tag");
    tag.append(icon("memory"), element("span", "", "记忆条目"));
    top.append(tag, element("span", "review-card-days", days === 0 ? "今天加入" : `已记忆 ${days} 天`));
    const title = element("h3", "review-card-title", item.title);
    card.append(top, title);
    if (item.content && item.content !== item.title) card.append(element("p", "review-card-preview", item.content));
    const progress = element("div", "review-progress");
    const progressText = element("span");
    progressText.append(document.createTextNode("复习进度 "), element("strong", "", `${done}/4`));
    progress.append(progressText, element("span", "", `今日应打卡：${dueIndexes.map(index => `${REVIEW_INTERVALS[index]}天`).join("、")}`));
    card.append(progress);
    const row = element("div", "review-check-row");
    REVIEW_INTERVALS.forEach((interval, index) => {
      const state = item.reviews[index] ? "done" : due[index] ? "due" : "locked";
      const check = element("button", `review-check is-${state}`, state === "done" ? `✓ ${interval}天` : `${interval}天`);
      check.type = "button";
      check.dataset.index = String(index);
      check.disabled = state !== "due";
      if (state === "done") check.setAttribute("aria-pressed", "true");
      check.title = state === "due" ? `完成第 ${interval} 天复习打卡` : state === "done" ? `第 ${interval} 天复习已完成` : `第 ${interval} 天复习还没到`;
      check.setAttribute("aria-label", `${check.title}：${item.title}`);
      row.append(check);
    });
    card.append(row);
    return card;
  }
  function reviewCompletedAt(item) {
    return Math.max(0, ...item.reviews);
  }
  function reviewCompletedDateLabel(value) {
    if (!Number.isFinite(value) || value <= 0) return "已完成";
    const date = new Date(value);
    const options = { month: "long", day: "numeric" };
    if (date.getFullYear() !== new Date().getFullYear()) options.year = "numeric";
    return new Intl.DateTimeFormat("zh-CN", options).format(date);
  }
  function reviewCompletedCard(item) {
    const completedAt = reviewCompletedAt(item) || item.createdAt;
    const card = element("li", "review-completed-card");
    card.dataset.id = item.id;
    const top = element("div", "review-completed-top");
    const status = element("span", "review-completed-status");
    status.append(icon("check"), document.createTextNode("已完成 4/4"));
    const date = element("time", "review-completed-date", `完成于 ${reviewCompletedDateLabel(completedAt)}`);
    date.dateTime = new Date(completedAt).toISOString();
    top.append(status, date);
    card.append(top, element("h3", "review-completed-title", item.title));
    if (item.content && item.content !== item.title) card.append(element("p", "review-completed-preview", item.content));
    const nodes = element("div", "review-completed-nodes");
    for (const interval of REVIEW_INTERVALS) nodes.append(element("span", "review-completed-node", `✓ ${interval}天`));
    card.append(nodes);
    return card;
  }
  function renderReviewCompleted(completedRecords) {
    reviewCompletedBadge.textContent = String(completedRecords.length);
    reviewCompletedList.hidden = completedRecords.length === 0;
    reviewCompletedEmpty.hidden = completedRecords.length > 0;
    reviewCompletedList.replaceChildren(...completedRecords.map(reviewCompletedCard));
  }
  function renderReviewDueList(records, dueRecords) {
    reviewDueBadge.textContent = String(dueRecords.length);
    reviewDueList.hidden = dueRecords.length === 0;
    reviewEmpty.hidden = dueRecords.length > 0;
    reviewDueList.replaceChildren(...dueRecords.map(reviewCard));
    if (dueRecords.length) return;
    const next = nextReviewText(records);
    reviewEmptyTitle.textContent = records.length ? "今天没有需要复习的记忆条目" : "还没有独立记忆条目";
    reviewEmptyDescription.textContent = records.length ? `${next ? `${next}。` : ""}还有 ${records.length} 条记忆在周期中。` : "在课表点击课程并保存学习内容后，会自动生成记忆条目。";
  }
  function svgNode(tag, attributes = {}, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function renderReviewChart(records) {
    const hostWidth = reviewChartHost.clientWidth;
    if (!hostWidth) return;
    const width = Math.max(200, Math.floor(hostWidth));
    const height = width < 360 ? 270 : width < 620 ? 330 : 390;
    const compact = width < 360;
    const left = compact ? 30 : 42;
    const right = compact ? 12 : 22;
    const top = compact ? 30 : 34;
    const bottom = compact ? 38 : 42;
    const plotWidth = Math.max(80, width - left - right);
    const plotHeight = Math.max(120, height - top - bottom);
    const bottomY = top + plotHeight;
    const maxDays = records.length ? Math.max(...records.map(record => record.days)) : 15;
    const domainMax = Math.max(15, Math.ceil(maxDays / 5) * 5);
    const xScale = day => left + Math.min(1, Math.max(0, day / domainMax)) * plotWidth;
    const yScale = retention => top + (1 - retention / 100) * plotHeight;
    const dueCount = records.filter(record => record.dueIndexes.length).length;
    const svg = svgNode("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": `艾宾浩斯遗忘曲线，${records.length} 条记忆参与复习，${dueCount} 条今日待复习`,
      preserveAspectRatio: "xMidYMid meet"
    });
    const defs = svgNode("defs");
    const gradient = svgNode("linearGradient", { id: "review-area-gradient", x1: "0", x2: "0", y1: "0", y2: "1" });
    gradient.append(svgNode("stop", { offset: "0%", class: "review-area-top" }), svgNode("stop", { offset: "100%", class: "review-area-bottom" }));
    defs.append(gradient);
    svg.append(defs);
    const frame = svgNode("g", { class: "review-chart-frame" });
    svg.append(frame);
    for (const value of [0, 25, 50, 75, 100]) {
      const y = yScale(value);
      frame.append(svgNode("line", { x1: left, x2: left + plotWidth, y1: y, y2: y, class: "review-grid-line" }));
      if (value === 0 || value === 50 || value === 100) frame.append(svgNode("text", { x: left - 8, y: y + 3, "text-anchor": "end", class: "review-axis-label" }, `${value}%`));
    }
    frame.append(svgNode("line", { x1: left, x2: left, y1: top, y2: bottomY, class: "review-axis-line" }));
    frame.append(svgNode("line", { x1: left, x2: left + plotWidth, y1: bottomY, y2: bottomY, class: "review-axis-line" }));
    const ticks = [0, 1, 3, 7, 15].filter(value => value <= domainMax);
    if (domainMax > 15) ticks.push(domainMax);
    const labelTicks = compact ? ticks.filter(value => value === 0 || value === 7 || value === 15 || value === domainMax) : ticks;
    for (const value of ticks) {
      const x = xScale(value);
      frame.append(svgNode("line", { x1: x, x2: x, y1: bottomY, y2: bottomY + 4, class: "review-axis-line" }));
      if (labelTicks.includes(value)) frame.append(svgNode("text", { x, y: height - (compact ? 18 : 22), "text-anchor": "middle", class: "review-axis-label" }, value === domainMax && domainMax > 15 ? `${value}天` : String(value)));
    }
    frame.append(svgNode("text", { x: width - right, y: height - 5, "text-anchor": "end", class: "review-axis-title" }, "加入记忆后的天数"));
    const labelBoxes = [];
    REVIEW_INTERVALS.forEach((interval, index) => {
      if (interval > domainMax) return;
      const x = xScale(interval);
      frame.append(svgNode("line", { x1: x, x2: x, y1: top, y2: bottomY, class: "review-review-line" }));
      const labelY = top - 10 + (compact && index % 2 ? 11 : 0);
      frame.append(svgNode("text", { x, y: labelY, "text-anchor": "middle", class: "review-review-label" }, `${interval}天`));
      const labelWidth = interval >= 10 ? 30 : 22;
      labelBoxes.push({ x: x - labelWidth / 2, y: labelY - 10, width: labelWidth, height: 13 });
    });
    const curvePoints = [];
    const steps = 96;
    for (let index = 0; index <= steps; index++) {
      const day = domainMax * index / steps;
      curvePoints.push([xScale(day), yScale(memoryRetention(day))]);
    }
    const curvePath = curvePoints.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
    const area = `${curvePath} L ${curvePoints.at(-1)[0].toFixed(2)} ${bottomY} L ${curvePoints[0][0].toFixed(2)} ${bottomY} Z`;
    svg.append(svgNode("path", { d: area, class: "review-curve-area" }));
    svg.append(svgNode("path", { d: curvePath, class: "review-curve-path" }));
    const groups = new Map();
    for (const record of records) {
      if (!groups.has(record.days)) groups.set(record.days, []);
      groups.get(record.days).push(record);
    }
    const pointBoxes = [];
    const labelData = [];
    for (const [day, group] of [...groups.entries()].sort((a, b) => a[0] - b[0])) {
      const baseY = yScale(memoryRetention(day));
      const baseX = xScale(day);
      group.forEach((record, index) => {
        const spread = group.length > 1 ? (index - (group.length - 1) / 2) * 9 : 0;
        const x = Math.max(left + 5, Math.min(left + plotWidth - 5, baseX + spread));
        if (record.dueIndexes.length) svg.append(svgNode("circle", { cx: x, cy: baseY, r: 9, class: "review-point-halo" }));
        const point = svgNode("circle", { cx: x, cy: baseY, r: 4.5, class: `review-point${record.dueIndexes.length ? " is-due" : ""}`, tabindex: "0" });
        point.dataset.id = record.item.id;
        point.setAttribute("role", "img");
        point.setAttribute("aria-label", `${record.item.title}，加入记忆 ${day} 天，已复习 ${record.done}/4${record.dueIndexes.length ? `，今日应打卡 ${record.dueIndexes.map(index => `${REVIEW_INTERVALS[index]}天`).join("、")}` : ""}`);
        point.append(svgNode("title", {}, `${record.item.title} · 加入记忆 ${day} 天 · 已复习 ${record.done}/4${record.dueIndexes.length ? " · 今日待复习" : ""}`));
        svg.append(point);
        pointBoxes.push({ x: x - 10, y: baseY - 10, width: 20, height: 20 });
      });
      const fullLabel = group[0].item.title;
      const limit = compact ? 5 : 9;
      const labelText = `${[...fullLabel].slice(0, limit).join("")}${[...fullLabel].length > limit ? "…" : ""}${group.length > 1 ? ` +${group.length - 1}` : ""}`;
      const estimatedWidth = [...labelText].reduce((sum, char) => sum + (char.charCodeAt(0) > 255 ? 11 : 6), 0);
      labelData.push({ baseX, baseY, labelText, estimatedWidth });
    }
    const labels = [];
    for (const { baseX, baseY, labelText, estimatedWidth } of labelData) {
      const candidates = [
        [baseX + 10, baseY - 18], [baseX - estimatedWidth - 10, baseY - 18],
        [baseX + 10, baseY + 24], [baseX - estimatedWidth - 10, baseY + 24],
        [baseX + 10, baseY - 30], [baseX - estimatedWidth - 10, baseY - 30],
        [baseX + 10, baseY + 36], [baseX - estimatedWidth - 10, baseY + 36],
        [baseX + 10, baseY - 42], [baseX - estimatedWidth - 10, baseY - 42]
      ];
      for (const [labelX, labelY] of candidates) {
        if (labelX < left + 3 || labelX + estimatedWidth > left + plotWidth - 3) continue;
        if (labelY < top + 11 || labelY > bottomY - 4) continue;
        const overlaps = box => labelX < box.x + box.width + 4 && labelX + estimatedWidth + 4 > box.x && labelY - 11 < box.y + box.height + 3 && labelY + 3 > box.y - 3;
        if (labelBoxes.some(overlaps) || pointBoxes.some(overlaps)) continue;
        labelBoxes.push({ x: labelX, y: labelY - 10, width: estimatedWidth, height: 13 });
        labels.push(svgNode("text", { x: labelX, y: labelY, class: "review-point-label" }, labelText));
        break;
      }
    }
    for (const label of labels) svg.append(label);
    if (!records.length) svg.append(svgNode("text", { x: left + plotWidth / 2, y: top + plotHeight / 2.2, "text-anchor": "middle", class: "review-chart-empty-text" }, "独立记忆条目接入后，记忆点会出现在这里"));
    reviewChartHost.replaceChildren(svg);
    if (reviewChartNeedsAnimation) animateReviewChart(svg);
  }
  function animateReviewChart(svg) {
    reviewChartNeedsAnimation = false;
    if (reducedMotion.matches) return;
    const frame = svg.querySelector(".review-chart-frame");
    const area = svg.querySelector(".review-curve-area");
    const path = svg.querySelector(".review-curve-path");
    const points = [...svg.querySelectorAll(".review-point")];
    const halos = [...svg.querySelectorAll(".review-point-halo")];
    const labels = [...svg.querySelectorAll(".review-point-label")];
    const empty = svg.querySelector(".review-chart-empty-text");
    const width = Number((svg.getAttribute("viewBox") || "").split(" ")[2]) || 620;
    const easing = motionToken("--ease-soft", "cubic-bezier(.22,.61,.36,1)");
    const spring = motionToken("--spring-bounce", "cubic-bezier(.34,1.56,.64,1)");
    if (frame) frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 340, easing, fill: "both" });
    if (area) area.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 560, delay: 520, easing, fill: "both" });
    if (path) {
      const length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
      const draw = path.animate([{ strokeDashoffset: length }, { strokeDashoffset: 0 }], { duration: 900, delay: 540, easing, fill: "both" });
      draw.finished.then(() => {
        if (!path.isConnected) return;
        path.style.removeProperty("stroke-dasharray");
        path.style.removeProperty("stroke-dashoffset");
      }).catch(() => {});
    }
    const delayFor = x => 540 + Math.min(1, Math.max(0, x / width)) * 760;
    const animateDot = (node, x, scaleFrom) => {
      node.style.transformBox = "fill-box";
      node.style.transformOrigin = "center";
      node.animate([{ opacity: 0, transform: `scale(${scaleFrom})` }, { opacity: 1, transform: "scale(1)" }], { duration: 360, delay: delayFor(x), easing: spring, fill: "both" });
    };
    for (const halo of halos) animateDot(halo, Number(halo.getAttribute("cx")), .55);
    for (const point of points) animateDot(point, Number(point.getAttribute("cx")), .35);
    for (const label of labels) {
      const x = Number(label.getAttribute("x"));
      label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: delayFor(x) + 80, easing, fill: "both" });
    }
    if (empty) empty.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 900, easing, fill: "both" });
  }
  function renderReview() {
    reviewTodayKey = todayKey();
    const now = Date.now();
    const records = reviewRecords(now);
    const dueRecords = records.filter(record => record.dueIndexes.length);
    const completedRecords = learningReviews
      .filter(item => item.reviews.every(Boolean))
      .sort((a, b) => (reviewCompletedAt(b) || b.createdAt) - (reviewCompletedAt(a) || a.createdAt) || b.createdAt - a.createdAt);
    reviewActiveCount.textContent = String(records.length);
    reviewDueCount.textContent = String(dueRecords.length);
    reviewCompleteCount.textContent = String(completedRecords.length);
    renderReviewDueList(records, dueRecords);
    renderReviewCompleted(completedRecords);
    renderReviewChart(records);
  }
  reviewDueList.addEventListener("click", event => {
    const check = event.target.closest(".review-check");
    if (!check || check.disabled) return;
    const card = check.closest(".review-card");
    const item = learningReviews.find(entry => entry.id === card?.dataset.id);
    const index = Number(check.dataset.index);
    if (!item || !Number.isInteger(index) || index < 0 || index >= REVIEW_INTERVALS.length) return;
    if (item.reviews[index] || reviewDays(item) < REVIEW_INTERVALS[index]) return;
    item.reviews[index] = Date.now();
    const complete = item.reviews.every(Boolean);
    const saved = writeLearningReviews();
    renderReview();
    if (saved) notify(complete ? "艾宾浩斯复习完成，已完成本条记忆周期" : `已完成「${REVIEW_INTERVALS[index]}天」复习打卡`);
    if (appView === "learning" && learningView === "review") {
      const next = reviewDueList.querySelector(".review-check.is-due:not(:disabled)") || $("#review-due-title");
      next?.focus({ preventScroll: true });
    }
  });
  let reviewChartFrame = 0;
  let reviewChartNeedsAnimation = false;
  window.addEventListener("resize", () => {
    if (appView !== "learning" || learningView !== "review") return;
    cancelAnimationFrame(reviewChartFrame);
    reviewChartFrame = requestAnimationFrame(() => renderReviewChart(reviewRecords()));
  });
  function clampFocusMinutes(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(FOCUS_MINUTES_MAX, Math.max(FOCUS_MINUTES_MIN, Math.round(number))) : FOCUS_MINUTES_DEFAULT;
  }
  function readFocusMinutesSetting() {
    try {
      const raw = localStorage.getItem(FOCUS_MINUTES_KEY);
      return raw === null || raw === "" ? FOCUS_MINUTES_DEFAULT : clampFocusMinutes(raw);
    } catch { return FOCUS_MINUTES_DEFAULT; }
  }
  function readFocusTaskIdSetting() {
    try { return localStorage.getItem(FOCUS_TASK_KEY) || ""; } catch { return ""; }
  }
  function pendingFocusTasks() {
    return state.tasks.filter(task => !isDeleted(task) && !task.completed).sort((a, b) => groupName(a.groupId).localeCompare(groupName(b.groupId), "zh-CN") || taskLabel(a).localeCompare(taskLabel(b), "zh-CN"));
  }
  function focusTaskDueText(task) {
    return task.dueDate ? `${task.dueDate.slice(5).replace("-", "/")} 截止` : "";
  }
  function persistFocusTaskId() {
    try {
      if (focusTaskId) localStorage.setItem(FOCUS_TASK_KEY, focusTaskId);
      else localStorage.removeItem(FOCUS_TASK_KEY);
    } catch { /* 存储不可用时仅本次生效 */ }
  }
  function updateFocusTaskPreview() {
    const task = state.tasks.find(item => item.id === focusTaskId && !isDeleted(item) && !item.completed);
    focusTaskPreview.hidden = !task;
    if (!task) return;
    focusTaskPreviewGroup.textContent = groupName(task.groupId);
    const due = focusTaskDueText(task);
    focusTaskPreviewDue.textContent = due;
    focusTaskPreviewDue.hidden = !due;
    const hasTitle = Boolean(task.title);
    const content = task.content && task.content !== task.title ? task.content : "";
    focusTaskPreviewTitle.textContent = hasTitle ? task.title : "";
    focusTaskPreviewTitle.hidden = !hasTitle;
    focusTaskPreviewContent.textContent = content;
    focusTaskPreviewContent.hidden = !content;
  }
  function syncFocusTaskOptions() {
    const pending = pendingFocusTasks();
    const signature = `${pending.map(task => `${task.id}\u0000${taskLabel(task)}\u0000${task.groupId || ""}\u0000${task.dueDate || ""}\u0000${task.content.length}`).join("\u0001")}|${state.groups.map(group => `${group.id}:${group.name}`).join(",")}`;
    if (signature !== focusTaskSignature) {
      focusTaskSignature = signature;
      const grouped = new Map();
      for (const task of pending) {
        const key = task.groupId || "";
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(task);
      }
      const options = [element("option", "", pending.length ? "不关联待办" : "暂无可选待办")];
      options[0].value = "";
      for (const [id, name] of [["", "未分组"], ...state.groups.map(group => [group.id, group.name])]) {
        const tasks = grouped.get(id);
        if (!tasks?.length) continue;
        const group = element("optgroup");
        group.label = name;
        for (const task of tasks) {
          const option = element("option", "", `${taskLabel(task)}${task.dueDate ? ` · 截止 ${task.dueDate.slice(5).replace("-", "/")}` : ""}`);
          option.value = task.id;
          group.append(option);
        }
        options.push(group);
      }
      focusTaskSelect.replaceChildren(...options);
    }
    if (focusTaskId && !pending.some(task => task.id === focusTaskId)) {
      focusTaskId = "";
      persistFocusTaskId();
    }
    focusTaskSelect.disabled = pending.length === 0;
    focusTaskSelect.value = focusTaskId;
    updateFocusTaskPreview();
  }
  function renderFocusTaskOverlay(task) {
    focusOverlayTask.hidden = !task;
    if (!task) {
      focusOverlayTaskGroup.replaceChildren();
      focusOverlayTaskDue.hidden = true;
      focusOverlayTaskTitle.textContent = "";
      focusOverlayTaskContent.textContent = "";
      focusOverlayTaskContent.classList.remove("markdown-body");
      return;
    }
    focusOverlayTaskGroup.replaceChildren(icon(task.groupId ? "folder" : "inbox"), element("span", "", groupName(task.groupId)));
    const due = focusTaskDueText(task);
    focusOverlayTaskDue.textContent = due;
    focusOverlayTaskDue.hidden = !due;
    focusOverlayTaskTitle.innerHTML = task.title ? markdown.renderInline(task.title) : "";
    focusOverlayTaskTitle.hidden = !task.title;
    if (task.content && markdown.hasMarkdown(task.content)) {
      focusOverlayTaskContent.classList.add("markdown-body");
      focusOverlayTaskContent.innerHTML = markdown.render(task.content);
    } else {
      focusOverlayTaskContent.classList.remove("markdown-body");
      focusOverlayTaskContent.textContent = task.content;
    }
    focusOverlayTaskContent.hidden = !task.content || task.content === task.title;
    focusOverlayTask.setAttribute("aria-label", `当前专注待办：${taskLabel(task)}`);
    focusOverlayTask.scrollTop = 0;
    focusOverlayContent.scrollTop = 0;
  }
  function formatFocusClock(ms) {
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }
  function formatFocusElapsed(ms) {
    if (ms < 60000) return "不到 1 分钟";
    return `${Math.floor(ms / 60000)} 分钟`;
  }
  function updateFocusPreview() {
    focusDurationDisplay.textContent = `${String(focusMinutes).padStart(2, "0")}:00`;
    for (const button of focusPresetButtons) {
      const active = Number(button.dataset.minutes) === focusMinutes;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    }
  }
  function syncFocusSetup() {
    if (document.activeElement !== focusMinutesInput) focusMinutesInput.value = String(focusMinutes);
    focusStart.disabled = focusActive;
    updateFocusPreview();
    syncFocusTaskOptions();
  }
  function setFocusMinutes(value, persist = true) {
    focusMinutes = clampFocusMinutes(value);
    if (persist) { try { localStorage.setItem(FOCUS_MINUTES_KEY, String(focusMinutes)); } catch { /* 浏览器存储不可用时仅本次生效 */ } }
    syncFocusSetup();
  }
  function updateFocusClock() {
    if (!focusActive) return;
    const remaining = Math.max(0, focusEndAt - Date.now());
    const elapsed = Math.min(focusTotalMs, Math.max(0, focusTotalMs - remaining));
    focusCountdown.textContent = formatFocusClock(remaining);
    focusOverlayProgress.style.strokeDashoffset = String(FOCUS_RING_LENGTH * (focusTotalMs ? elapsed / focusTotalMs : 1));
    document.title = `${formatFocusClock(remaining)} · 专注中 · 一件`;
    if (remaining <= 0) finishFocus("complete");
  }
  function showFocusStatus(message) {
    if (!focusActive) return;
    focusOverlayStatus.textContent = message;
    focusOverlayStatus.hidden = false;
  }
  function hideFocusStatus() {
    focusOverlayStatus.hidden = true;
    focusOverlayStatus.textContent = "";
  }
  function lockFocusKeyboard() {
    try {
      const lock = navigator.keyboard?.lock?.(["Escape", "F11"]);
      lock?.catch?.(() => {});
    } catch { /* Keyboard Lock 不可用时仅依赖页面按键监听 */ }
  }
  function unlockFocusKeyboard() {
    try { navigator.keyboard?.unlock?.(); } catch { /* 忽略 */ }
  }
  async function requestFocusWakeLock() {
    if (!focusActive || document.hidden || !navigator.wakeLock?.request) return;
    try {
      focusWakeLock = await navigator.wakeLock.request("screen");
      focusWakeLock.addEventListener?.("release", () => { focusWakeLock = null; });
    } catch { focusWakeLock = null; }
  }
  function releaseFocusWakeLock() {
    try { focusWakeLock?.release?.(); } catch { /* 忽略 */ }
    focusWakeLock = null;
  }
  function requestFocusFullscreen() {
    if (!focusActive) return;
    if (!document.fullscreenEnabled || typeof document.documentElement.requestFullscreen !== "function") {
      showFocusStatus("浏览器不支持全屏，专注界面仍会保留。");
      focusReenter.hidden = true;
      return;
    }
    let request;
    try {
      request = document.documentElement.requestFullscreen({ navigationUI: "hide" });
    } catch {
      showFocusStatus("未进入浏览器全屏，专注界面仍会保留。");
      focusReenter.hidden = false;
      return;
    }
    Promise.resolve(request).then(() => {
      hideFocusStatus();
      focusReenter.hidden = true;
      lockFocusKeyboard();
    }).catch(() => {
      showFocusStatus("未进入浏览器全屏，专注界面仍会保留。");
      focusReenter.hidden = false;
    });
  }
  function cancelEscapeHold() {
    if (focusEscapeTimer) { clearTimeout(focusEscapeTimer); focusEscapeTimer = 0; }
    focusHoldHint.hidden = true;
  }
  function beginEscapeHold() {
    cancelEscapeHold();
    focusHoldHint.textContent = "继续按住 Esc 3 秒结束专注…";
    focusHoldHint.hidden = false;
    focusEscapeTimer = setTimeout(() => finishFocus("escape-hold"), 3000);
  }
  function cancelExitHold() {
    if (focusHoldTimer) { clearTimeout(focusHoldTimer); focusHoldTimer = 0; }
    focusExit.classList.remove("is-holding");
    focusExitLabel.textContent = "按住 3 秒结束专注";
  }
  function beginExitHold() {
    if (!focusActive) return;
    cancelExitHold();
    focusExit.classList.add("is-holding");
    focusExitLabel.textContent = "继续按住…";
    focusHoldTimer = setTimeout(() => finishFocus("hold"), 3000);
  }
  function startFocus() {
    if (focusActive) return;
    focusMinutes = clampFocusMinutes(focusMinutesInput.value);
    setFocusMinutes(focusMinutes);
    focusTotalMs = focusMinutes * 60000;
    focusStartAt = Date.now();
    focusEndAt = focusStartAt + focusTotalMs;
    focusActive = true;
    focusStart.disabled = true;
    focusSessionHint.textContent = "专注进行中";
    focusFeedback.textContent = "专注进行中…";
    focusHoldHint.hidden = true;
    focusOverlayStatus.hidden = true;
    focusReenter.hidden = true;
    cancelEscapeHold();
    cancelExitHold();
    focusCountdown.textContent = formatFocusClock(focusTotalMs);
    focusOverlayTotal.textContent = `${focusMinutes} 分钟专注`;
    focusOverlayProgress.style.strokeDashoffset = "0";
    const selectedTask = state.tasks.find(task => task.id === focusTaskId && !isDeleted(task) && !task.completed);
    if (focusTaskId && !selectedTask) {
      focusTaskId = "";
      persistFocusTaskId();
      focusTaskSelect.value = "";
    }
    renderFocusTaskOverlay(selectedTask);
    focusOverlay.hidden = false;
    focusOverlayTask.scrollTop = 0;
    focusOverlayContent.scrollTop = 0;
    document.body.classList.add("focus-locked");
    appShell.inert = true;
    learningShell.inert = true;
    focusOverlayContent.focus({ preventScroll: true });
    document.title = `${formatFocusClock(focusTotalMs)} · 专注中 · 一件`;
    focusTickTimer = setInterval(updateFocusClock, 250);
    requestFocusFullscreen();
    requestFocusWakeLock();
  }
  function finishFocus(reason) {
    if (!focusActive) return;
    focusActive = false;
    if (reason === "hold") focusClickShieldUntil = Date.now() + 500;
    const elapsed = Math.min(focusTotalMs, Math.max(0, Date.now() - focusStartAt));
    clearInterval(focusTickTimer);
    focusTickTimer = 0;
    clearTimeout(focusEscapeTimer);
    focusEscapeTimer = 0;
    clearTimeout(focusHoldTimer);
    focusHoldTimer = 0;
    focusHoldHint.hidden = true;
    focusExit.classList.remove("is-holding");
    focusExitLabel.textContent = "按住 3 秒结束专注";
    focusOverlay.hidden = true;
    focusOverlayStatus.hidden = true;
    focusReenter.hidden = true;
    document.body.classList.remove("focus-locked");
    appShell.inert = false;
    learningShell.inert = false;
    focusStart.disabled = false;
    releaseFocusWakeLock();
    unlockFocusKeyboard();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    const completed = reason === "complete";
    focusSessionHint.textContent = completed ? "专注完成" : "已结束本次专注";
    focusFeedback.textContent = completed ? `本次专注 ${focusMinutes} 分钟完成，休息一下。` : `本次专注 ${formatFocusElapsed(elapsed)}，已结束。`;
    if (appView === "learning") syncLearningChrome();
    else syncWorkspaceChrome();
    syncFocusSetup();
    focusStart.focus({ preventScroll: true });
    notify(completed ? "专注完成，辛苦了" : "已结束专注");
  }
  function isMetaEscape(event) {
    return event.key === "Escape" && (event.metaKey || event.getModifierState?.("Meta"));
  }
  function handleFocusKeydown(event) {
    if (!focusActive) return;
    if (event.key === "Escape") {
      if (isMetaEscape(event)) { event.preventDefault(); finishFocus("shortcut"); return; }
      event.preventDefault();
      if (!event.repeat) beginEscapeHold();
      return;
    }
    if (event.key === "F5" || event.key === "F11" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "r")) event.preventDefault();
  }
  function handleFocusKeyup(event) {
    if (focusActive && event.key === "Escape") cancelEscapeHold();
  }
  for (const button of focusPresetButtons) button.addEventListener("click", () => setFocusMinutes(button.dataset.minutes));
  focusMinutesInput.addEventListener("input", () => {
    const value = focusMinutesInput.valueAsNumber;
    if (!Number.isFinite(value)) return;
    focusMinutes = clampFocusMinutes(value);
    updateFocusPreview();
    try { localStorage.setItem(FOCUS_MINUTES_KEY, String(focusMinutes)); } catch { /* 忽略 */ }
  });
  focusMinutesInput.addEventListener("change", () => setFocusMinutes(focusMinutesInput.value));
  focusTaskSelect.addEventListener("change", () => {
    const selected = focusTaskSelect.value;
    focusTaskId = state.tasks.some(task => task.id === selected && !isDeleted(task) && !task.completed) ? selected : "";
    persistFocusTaskId();
    focusTaskSelect.value = focusTaskId;
    updateFocusTaskPreview();
  });
  focusStart.addEventListener("click", startFocus);
  focusReenter.addEventListener("click", requestFocusFullscreen);
  focusExit.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    beginExitHold();
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) focusExit.addEventListener(type, cancelExitHold);
  focusExit.addEventListener("keydown", event => {
    if ((event.key === " " || event.key === "Enter") && !event.repeat) { event.preventDefault(); beginExitHold(); }
  });
  focusExit.addEventListener("keyup", event => {
    if (event.key === " " || event.key === "Enter") { event.preventDefault(); cancelExitHold(); }
  });
  focusExit.addEventListener("blur", cancelExitHold);
  document.addEventListener("fullscreenchange", () => {
    if (!focusActive) return;
    if (document.fullscreenElement) { hideFocusStatus(); focusReenter.hidden = true; lockFocusKeyboard(); }
    else { showFocusStatus("已退出浏览器全屏，专注仍在继续。"); focusReenter.hidden = !document.fullscreenEnabled; }
  });
  window.addEventListener("keydown", handleFocusKeydown, true);
  window.addEventListener("keyup", handleFocusKeyup, true);
  document.addEventListener("click", event => {
    if (Date.now() >= focusClickShieldUntil) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  window.addEventListener("beforeunload", event => {
    if (!focusActive) return;
    event.preventDefault();
    event.returnValue = "";
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelEscapeHold(); cancelExitHold(); }
    else if (focusActive) { updateFocusClock(); requestFocusWakeLock(); }
  });
  window.addEventListener("blur", () => {
    if (!focusActive) return;
    cancelEscapeHold();
    cancelExitHold();
  });
  focusMinutes = readFocusMinutesSetting();
  focusTaskId = readFocusTaskIdSetting();
  focusOverlayProgress.style.strokeDasharray = String(FOCUS_RING_LENGTH);
  function positionCalendarTooltip(anchor) {
    const anchorRect = anchor.getBoundingClientRect();
    const tipRect = calendarTooltip.getBoundingClientRect();
    const margin = 12;
    let left = anchorRect.left + anchorRect.width / 2 - tipRect.width / 2;
    left = Math.max(margin, Math.min(left, innerWidth - tipRect.width - margin));
    let top = anchorRect.bottom + 10;
    if (top + tipRect.height > innerHeight - margin) top = anchorRect.top - tipRect.height - 10;
    if (top < margin) top = Math.max(margin, Math.min(innerHeight - tipRect.height - margin, anchorRect.bottom + 10));
    calendarTooltip.style.left = `${Math.round(left)}px`;
    calendarTooltip.style.top = `${Math.round(top)}px`;
  }
  let calendarTooltipAnchor = null;
  function showCalendarTooltip(anchor) {
    const key = anchor.dataset.date;
    if (!key) return;
    const date = parseDateKey(key);
    const tasks = calendarDueIndex.get(key) || [];
    const head = element("div", "calendar-tooltip-head");
    head.append(element("strong", "calendar-tooltip-date", `${date.getMonth() + 1} 月 ${date.getDate()} 日 · ${CALENDAR_WEEKDAYS[date.getDay()]}`), element("span", "calendar-tooltip-count", tasks.length ? `${tasks.length} 件截止` : "无截止待办"));
    const fragment = document.createDocumentFragment();
    fragment.append(head);
    if (!tasks.length) fragment.append(element("p", "calendar-tooltip-empty", "这一天没有待办截止。"));
    else {
      const list = element("div", "calendar-tooltip-list");
      for (const task of tasks) {
        const row = element("div", `calendar-tooltip-task${task.completed ? " is-done" : rules.isUrgent(task) ? " is-urgent" : ""}`);
        row.append(element("strong", "", taskLabel(task)));
        if (task.content && task.content !== taskLabel(task)) row.append(element("p", "", task.content));
        row.append(element("div", "calendar-tooltip-meta", calendarTaskMeta(task)));
        list.append(row);
      }
      fragment.append(list);
    }
    calendarTooltip.replaceChildren(fragment);
    calendarTooltip.dataset.date = key;
    calendarTooltip.hidden = false;
    calendarTooltipAnchor = anchor;
    positionCalendarTooltip(anchor);
  }
  function hideCalendarTooltip() {
    if (!calendarTooltip) return;
    calendarTooltip.hidden = true;
    calendarTooltipAnchor = null;
    delete calendarTooltip.dataset.date;
  }
  function syncCalendarTooltipPosition() {
    if (!calendarTooltip || calendarTooltip.hidden) return;
    const anchor = calendarTooltipAnchor;
    const rect = anchor?.getBoundingClientRect();
    if (!anchor?.isConnected || !rect || rect.bottom < 0 || rect.top > innerHeight || rect.right < 0 || rect.left > innerWidth) {
      hideCalendarTooltip();
      return;
    }
    positionCalendarTooltip(anchor);
  }
  function selectCalendarDate(key) {
    const date = parseDateKey(key);
    const monthChanged = date.getFullYear() !== calendarCursor.getFullYear() || date.getMonth() !== calendarCursor.getMonth();
    const direction = monthChanged ? (date < calendarCursor ? -1 : 1) : null;
    calendarSelected = key;
    calendarCursor = new Date(date.getFullYear(), date.getMonth(), 1);
    renderCalendar(direction);
    [...calendarGrid.querySelectorAll(".calendar-day-number")].find(node => node.dataset.date === key)?.focus({ preventScroll: true });
  }
  function shiftCalendarMonth(delta) {
    const selected = parseDateKey(calendarSelected);
    const cursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth() + delta, 1);
    calendarCursor = cursor;
    calendarSelected = localDateKey(new Date(cursor.getFullYear(), cursor.getMonth(), Math.min(selected.getDate(), daysInMonth(cursor))));
    renderCalendar(Math.sign(delta));
  }
  function goCalendarToday() {
    const today = new Date();
    const direction = Math.sign((today.getFullYear() * 12 + today.getMonth()) - (calendarCursor.getFullYear() * 12 + calendarCursor.getMonth()));
    calendarCursor = new Date(today.getFullYear(), today.getMonth(), 1);
    calendarSelected = todayKey();
    renderCalendar(direction);
    [...calendarGrid.querySelectorAll(".calendar-day-number")].find(node => node.dataset.date === calendarSelected)?.focus({ preventScroll: true });
  }
  $("#calendar-prev").addEventListener("click", () => shiftCalendarMonth(-1));
  $("#calendar-next").addEventListener("click", () => shiftCalendarMonth(1));
  $("#calendar-today").addEventListener("click", goCalendarToday);
  calendarGrid.addEventListener("click", event => {
    const cell = event.target.closest(".calendar-day");
    if (cell) selectCalendarDate(cell.dataset.date);
  });
  calendarGrid.addEventListener("pointerover", event => {
    const number = event.target.closest(".calendar-day-number");
    if (number) showCalendarTooltip(number);
  });
  calendarGrid.addEventListener("pointerout", event => {
    const number = event.target.closest(".calendar-day-number");
    if (!number || (event.relatedTarget && number.contains(event.relatedTarget))) return;
    hideCalendarTooltip();
  });
  calendarGrid.addEventListener("focusin", event => {
    const number = event.target.closest(".calendar-day-number");
    if (number) showCalendarTooltip(number);
  });
  calendarGrid.addEventListener("focusout", event => {
    if (event.target.closest(".calendar-day-number")) hideCalendarTooltip();
  });
  calendarGrid.addEventListener("keydown", event => {
    const number = event.target.closest(".calendar-day-number");
    if (!number) return;
    const date = parseDateKey(number.dataset.date);
    let next = null;
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (steps[event.key]) next = addCalendarDays(date, steps[event.key]);
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const targetMonth = new Date(date.getFullYear(), date.getMonth() + (event.key === "PageUp" ? -1 : 1), 1);
      next = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), Math.min(date.getDate(), daysInMonth(targetMonth)));
    } else if (event.key === "Home") next = parseDateKey(todayKey());
    else return;
    event.preventDefault();
    const monthChanged = next.getFullYear() !== date.getFullYear() || next.getMonth() !== date.getMonth();
    calendarSelected = localDateKey(next);
    calendarCursor = new Date(next.getFullYear(), next.getMonth(), 1);
    renderCalendar(monthChanged ? (next < date ? -1 : 1) : null);
    [...calendarGrid.querySelectorAll(".calendar-day-number")].find(node => node.dataset.date === calendarSelected)?.focus({ preventScroll: true });
  });
  $("#calendar-agenda-list").addEventListener("click", event => {
    const target = event.target.closest("[data-task-id]");
    if (!target) return;
    const task = state.tasks.find(item => item.id === target.dataset.taskId);
    if (task) openEditor(task, "calendar", target.closest(".calendar-agenda-item") || target);
  });
  window.addEventListener("scroll", syncCalendarTooltipPosition, { passive: true });
  window.addEventListener("resize", syncCalendarTooltipPosition);
  document.addEventListener("keydown", event => { if (event.key === "Escape") hideCalendarTooltip(); });
  async function connectLocal() {
    if (!["http:", "https:"].includes(location.protocol)) {
      showFileHelp();
      $("#connection-warning").hidden = false;
      return;
    }
    const before = state.modifiedAt;
    try {
      const response = await fetch("/api/workspace", { cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error("本地服务未连接");
      const data = await response.json();
      saveToken = data.token;
      diskRevision = data.revision;
      localAvailable = true;
      $("#save-path").textContent = data.path;
      $("#save-path").title = data.path;
      $("#connection-warning").hidden = true;
      if (data.state) {
        const disk = normalize(data.state);
        diskModifiedAt = disk.modifiedAt;
        diskState = cloneWorkspace(disk);
        if (state.modifiedAt === before && disk.modifiedAt >= state.modifiedAt) { state = disk; writeBrowser(); render(); }
      } else {
        diskModifiedAt = 0;
        diskState = emptyWorkspace();
      }
    } catch (error) {
      localAvailable = false;
      $("#connection-warning").textContent = `本地保存服务暂不可用：${error.message}。请通过「启动待办.cmd」打开；更改仍会保存在浏览器中。`;
      $("#connection-warning").hidden = false;
    }
    updateSaveStatus();
    if (previewDialog.open) syncTaskPreview();
  }
  function showFileHelp() {
    const link = element("a", "local-service-link", "打开本地保存页面（携带当前待办）↗");
    link.href = "http://127.0.0.1:4173/";
    link.target = "_blank";
    link.rel = "noopener";
    link.addEventListener("click", () => { link.href = `http://127.0.0.1:4173/#transfer=${encodeURIComponent(JSON.stringify(state))}`; });
    $("#connection-warning").replaceChildren(document.createTextNode("当前直接打开的是 HTML 文件。请先双击同目录的「启动待办.cmd」，再点击此处进入支持本地保存的页面："), link);
  }
  function receiveTransfer() {
    if (!location.hash.startsWith("#transfer=") || !["http:", "https:"].includes(location.protocol)) return;
    try {
      const incoming = normalize(JSON.parse(decodeURIComponent(location.hash.slice(10))));
      const groupMap = new Map();
      for (const group of incoming.groups) {
        const existing = state.groups.find(item => item.name.toLowerCase() === group.name.toLowerCase());
        if (existing) groupMap.set(group.id, existing.id);
        else {
          const id = state.groups.some(item => item.id === group.id) ? makeId() : group.id;
          state.groups.push({ id, name: group.name });
          groupMap.set(group.id, id);
        }
      }
      for (const task of incoming.tasks) {
        const imported = { ...task, groupId: groupMap.get(task.groupId) || null };
        const index = state.tasks.findIndex(item => item.id === task.id);
        if (index >= 0) state.tasks[index] = imported;
        else state.tasks.push(imported);
      }
      for (const task of incoming.dailyTasks) {
        const index = state.dailyTasks.findIndex(item => item.id === task.id);
        if (index >= 0) state.dailyTasks[index] = task;
        else if (state.dailyTasks.length < 500) state.dailyTasks.push(task);
      }
      history.replaceState(null, "", `${location.pathname}${location.search}#todo`);
      commit("已带入 HTML 页面的待办，点击「本地保存」即可存入文档文件夹");
    } catch { notify("待办导入失败，原 HTML 页面的数据仍在，请保留原页面"); }
  }
  async function saveLocal() {
    if (saving) return;
    if (!localAvailable) await connectLocal();
    if (!localAvailable) { notify("请先运行「启动待办.cmd」，再使用本地保存"); return; }
    const snapshot = JSON.stringify(state);
    saving = true;
    $("#save-button").disabled = true;
    updateSaveStatus();
    try {
      const response = await fetch("/api/workspace", { method: "PUT", headers: { "Content-Type": "application/json", "X-Todo-Token": saveToken }, body: JSON.stringify({ state: JSON.parse(snapshot), revision: diskRevision }), signal: AbortSignal.timeout(30000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "保存失败");
      diskRevision = result.revision;
      diskModifiedAt = JSON.parse(snapshot).modifiedAt;
      diskState = normalize(JSON.parse(snapshot));
      $("#connection-warning").hidden = true;
      notify(`已保存到 ${result.path}`);
      if (result.warnings?.length) {
        $("#connection-warning").textContent = result.warnings.join("；");
        $("#connection-warning").hidden = false;
      }
    } catch (error) {
      notify(`本地保存失败：${error.message}`);
      $("#connection-warning").textContent = `本地保存失败：${error.message}。当前更改仍保留在浏览器中。`;
      $("#connection-warning").hidden = false;
    } finally {
      saving = false;
      $("#save-button").disabled = false;
      updateSaveStatus();
    }
  }
  $("#save-button").addEventListener("click", saveLocal);
  document.addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") { event.preventDefault(); saveLocal(); } });

  function transferDateStamp() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  function exportWorkspaceData() {
    let attachmentCount = 0;
    const tasks = state.tasks.map(task => {
      const { attachments, ...rest } = task;
      if (attachments?.length) attachmentCount += attachments.length;
      return rest;
    });
    const payload = {
      format: "yijian.transfer.v1",
      app: "yijian-todo",
      exportedAt: new Date().toISOString(),
      excludedAttachments: attachmentCount,
      state: {
        version: 2,
        modifiedAt: state.modifiedAt,
        groups: state.groups.map(group => ({ ...group })),
        tasks,
        dailyTasks: state.dailyTasks.map(task => ({ ...task }))
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `一件待办-${transferDateStamp()}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1200);
    const deletedCount = state.tasks.filter(isDeleted).length;
    notify(`已导出 ${state.tasks.length} 件待办${deletedCount ? `（含 ${deletedCount} 件已删除）` : ""}${attachmentCount ? `（未包含 ${attachmentCount} 个附件文件）` : ""}`);
  }
  function renderImportSummary() {
    if (!pendingImport) {
      importSummary.replaceChildren();
      return;
    }
    const imported = pendingImport.state;
    const completed = imported.tasks.filter(task => task.completed).length;
    const deleted = imported.tasks.filter(isDeleted).length;
    const lines = [
      element("p", "import-file", `文件：${pendingImport.fileName}`),
      element("p", "import-counts", `将导入 ${imported.tasks.length} 件待办 · ${imported.groups.length} 个分组 · ${imported.dailyTasks.length} 条每日任务`),
      element("p", "import-counts", `其中已完成 ${completed} 件${deleted ? ` · 已删除 ${deleted} 件` : ""}`)
    ];
    if (pendingImport.attachmentCount) lines.push(element("p", "import-attachments", `检测到 ${pendingImport.attachmentCount} 个附件；本次只导入待办信息，附件文件不会包含。`));
    importSummary.replaceChildren(...lines);
    importError.textContent = "";
    importConfirm.disabled = false;
  }
  async function prepareWorkspaceImport(file) {
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("文件超过 20MB");
      const text = await file.text();
      let parsed;
      try { parsed = JSON.parse(text); } catch { throw new Error("文件不是有效的 JSON"); }
      let raw = null;
      if (parsed?.format === "yijian.transfer.v1" || parsed?.format === "yijian.workspace.v2") raw = parsed.state;
      else if (parsed && parsed.version === 2) raw = parsed;
      else throw new Error("不是「一件」的全部待办文件");
      if (!raw || raw.version !== 2 || !Array.isArray(raw.groups) || !Array.isArray(raw.tasks)) throw new Error("待办数据结构不正确");
      if (raw.dailyTasks !== undefined && !Array.isArray(raw.dailyTasks)) throw new Error("每日任务结构不正确");
      if (raw.groups.length > 500 || raw.tasks.length > 10000 || (raw.dailyTasks?.length || 0) > 500) throw new Error("待办数量超过限制");
      const dailyCount = Array.isArray(raw.dailyTasks) ? raw.dailyTasks.length : 0;
      const imported = normalize(raw);
      if (imported.groups.length !== raw.groups.length || imported.tasks.length !== raw.tasks.length || imported.dailyTasks.length !== dailyCount) throw new Error("文件含有无法识别的待办或分组，导入已取消");
      const attachmentCount = imported.tasks.reduce((total, task) => total + (task.attachments?.length || 0), 0);
      imported.tasks = imported.tasks.map(task => ({ ...task, attachments: [] }));
      imported.modifiedAt = Date.now();
      if (JSON.stringify(imported).length > 4_000_000) throw new Error("待办数据过大，无法保存到此浏览器");
      pendingImport = { state: imported, fileName: file.name || "待办.json", attachmentCount };
      renderImportSummary();
      importDialog.showModal();
      importCancel.focus({ preventScroll: true });
    } catch (error) {
      pendingImport = null;
      notify(`导入失败：${error.message}`);
    } finally {
      importFileInput.value = "";
    }
  }
  function closeImportDialog() {
    pendingImport = null;
    if (importDialog.open) importDialog.close();
    else importSummary.replaceChildren();
  }
  function applyWorkspaceImport() {
    if (!pendingImport) return;
    const imported = pendingImport.state;
    const count = imported.tasks.length;
    pendingImport = null;
    importDialog.close();
    workspaceView = "todo";
    activeGroup = "all";
    state = imported;
    commit(`已导入 ${count} 件待办`);
  }
  exportWorkspaceButton.addEventListener("click", exportWorkspaceData);
  importWorkspaceButton.addEventListener("click", () => {
    importFileInput.value = "";
    importFileInput.click();
  });
  importFileInput.addEventListener("change", async () => {
    const file = importFileInput.files?.[0];
    importFileInput.value = "";
    if (file) await prepareWorkspaceImport(file);
  });
  importCancel.addEventListener("click", closeImportDialog);
  importConfirm.addEventListener("click", applyWorkspaceImport);
  importDialog.addEventListener("cancel", event => { event.preventDefault(); closeImportDialog(); });
  importDialog.addEventListener("click", event => { if (event.target === importDialog) closeImportDialog(); });
  importDialog.addEventListener("close", () => {
    pendingImport = null;
    importSummary.replaceChildren();
    importError.textContent = "";
    importFileInput.value = "";
  });

  window.addEventListener("storage", event => {
    if (event.key === LEARNING_REVIEWS_KEY) {
      learningReviews = readLearningReviews();
      if (appView === "learning" && learningView === "review") renderReview();
      if (appView === "learning" && learningView === "knowledge") renderKnowledge();
      return;
    }
    if (event.key === STUDY_NOTES_KEY) {
      studyNotes = readStudyNotes();
      if (appView === "learning" && learningView === "knowledge") renderKnowledge();
      if (appView === "learning" && learningView === "timetable") renderTimetable();
      return;
    }
    if (event.key === TIMETABLE_KEY) {
      timetableData = readTimetable();
      if (appView === "learning" && learningView === "timetable") renderTimetable();
      return;
    }
    if (event.key === BACKGROUND_KEY) { applyBackground(event.newValue || ""); return; }
    if (event.key === CARD_BLUR_KEY) { cardBlur = event.newValue === null || event.newValue === "" ? CARD_BLUR_DEFAULT : normalizeCardBlur(event.newValue); syncBackgroundBlur(); return; }
    if (event.key === CARD_TRANSPARENCY_KEY) { cardTransparency = event.newValue === null || event.newValue === "" ? CARD_TRANSPARENCY_DEFAULT : normalizeCardTransparency(event.newValue); syncCardTransparency(); return; }
    if (event.key === BACKGROUND_BLUR_KEY) {
      backgroundBlur = event.newValue === null || event.newValue === "" ? BACKGROUND_BLUR_DEFAULT : normalizeBackgroundBlur(event.newValue);
      syncBackgroundBlur();
      return;
    }
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try { const latest = normalize(JSON.parse(event.newValue)); if (latest.modifiedAt >= state.modifiedAt) { state = latest; render(); if ($("#daily-dialog").open) renderDaily(); } } catch { /* Keep current data when another tab has invalid storage. */ }
  });
  const updateDate = () => {
    const now = new Date();
    $("#today-label").textContent = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(now);
    portalDate.textContent = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(now);
    portalDate.dateTime = todayKey();
  };
  function refreshPriorities() {
    if (prioritySignature !== getPrioritySignature()) {
      const focused = document.activeElement;
      const card = focused?.closest(".task-card");
      render(card ? { id: card.dataset.id, area: card.dataset.area, action: focused.dataset.action || "move" } : null);
    }
  }
  $("#urgent-prev").addEventListener("click", () => advanceUrgent(-1));
  $("#urgent-next").addEventListener("click", () => advanceUrgent(1));
  $("#urgent-pause").addEventListener("click", () => { urgentPaused = !urgentPaused; renderUrgent(); });
  $("#urgent-section").addEventListener("mouseenter", () => { urgentHovered = true; });
  $("#urgent-section").addEventListener("mouseleave", () => { urgentHovered = false; });
  setInterval(() => {
    if ($("#daily-dialog").open && dailyDate !== todayKey()) renderDaily();
    if (workspaceView === "calendar" && !document.hidden && todayKey() !== calendarTodayKey) renderCalendar();
    if (appView === "learning" && learningView === "review" && !document.hidden && todayKey() !== reviewTodayKey) renderReview();
    refreshPriorities();
    if (!document.hidden && !urgentPaused && !urgentHovered && !draggingId && !document.querySelector("dialog[open]") && !$("#urgent-section").contains(document.activeElement)) advanceUrgent(1);
  }, 3000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { refreshPriorities(); if (appView === "learning" && learningView === "review" && todayKey() !== reviewTodayKey) renderReview(); } });
  updateDate();
  window.addEventListener("focus", () => {
    updateDate();
    refreshPriorities();
    if (workspaceView === "calendar" && todayKey() !== calendarTodayKey) renderCalendar();
    if (appView === "learning" && learningView === "review" && todayKey() !== reviewTodayKey) renderReview();
  });
  syncShellVisibility();
  readBrowser();
  writeBrowser();
  learningReviews = readLearningReviews();
  studyNotes = readStudyNotes();
  timetableData = readTimetable();
  render();
  if (appView === "portal") document.title = "一件 · 总主页";
  else if (appView === "learning") showLearningView(learningView);
  connectLocal().then(receiveTransfer);
})();
