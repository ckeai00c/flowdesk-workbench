const STORAGE_KEY = "flowdesk.v5";

const STATUS = [
  { id: "todo", label: "待处理" },
  { id: "doing", label: "进行中" },
  { id: "waiting", label: "等待反馈" },
  { id: "done", label: "已完成" },
  { id: "paused", label: "暂缓" }
];

const PRIORITIES = ["P1", "P2", "P3"];

const TASK_CATEGORIES = [
  { id: "work", label: "工作推进" },
  { id: "client", label: "客户/外部" },
  { id: "meeting", label: "会议沟通" },
  { id: "admin", label: "行政杂项" },
  { id: "growth", label: "个人提升" }
];

const PROJECT_CATEGORIES = [
  { id: "client", label: "客户项目" },
  { id: "internal", label: "内部项目" },
  { id: "people", label: "团队/人员" },
  { id: "growth", label: "个人提升" }
];

const PROJECT_STATUS = [
  { id: "active", label: "进行中" },
  { id: "waiting", label: "等待反馈" },
  { id: "done", label: "已完成" },
  { id: "paused", label: "暂缓" }
];

const RESOURCE_CATEGORIES = [
  { id: "proposal", label: "方案资料" },
  { id: "template", label: "模板" },
  { id: "report", label: "周报/复盘" },
  { id: "learning", label: "学习资料" },
  { id: "other", label: "其他" }
];

const INBOX_TYPES = [
  { id: "thought", label: "想法/灵感" },
  { id: "task", label: "可能是任务" },
  { id: "resource", label: "资料线索" },
  { id: "followup", label: "待跟进" }
];

const WORK_TEMPLATES = [
  {
    id: "client-project",
    title: "客户项目启动",
    desc: "生成一个客户项目和方案、报价、评审、沟通、排期任务。",
    projectCategory: "client",
    tasks: ["梳理客户需求", "完成方案初稿", "确认报价口径", "内部评审方案", "同步客户交付排期"]
  },
  {
    id: "intern-brief",
    title: "实习生任务布置",
    desc: "生成适合实习生的任务拆解：目标、资料、初稿、反馈和复盘。",
    projectCategory: "people",
    tasks: ["明确任务目标和交付标准", "整理参考资料", "提交第一版初稿", "根据反馈修改", "记录本次任务复盘"]
  },
  {
    id: "weekly-report",
    title: "周报 / 周复盘",
    desc: "生成本周总结、项目进展、风险、下周计划等复盘任务。",
    projectCategory: "internal",
    tasks: ["汇总本周完成事项", "梳理项目推进进度", "列出风险和卡点", "确认下周 3 个重点", "发送周报"]
  },
  {
    id: "meeting-notes",
    title: "会议纪要",
    desc: "生成会议前准备、纪要整理、行动项分发和跟进任务。",
    projectCategory: "internal",
    tasks: ["准备会议议题", "整理会议纪要", "提取行动项", "分发给相关人员", "跟进未完成事项"]
  }
];

const sampleState = {
  ui: {
    todayFilter: "all",
    taskFilter: "all",
    projectFilter: "all"
  },
  people: [],
  projects: [],
  tasks: [],
  plans: [],
  resources: [],
  links: [],
  reviews: [],
  weeklyReviews: [],
  dailyStart: {},
  notes: [],
  inbox: [],
  importedDocs: []
};

let state = loadState();
let selectedMonth = new Date(today() + "T00:00:00");
let selectedDate = today();
let selectedLibraryFile = null;
let currentImportAnalysis = null;
let currentImportKind = "text";
let currentImportRows = [];
let focusSeconds = 25 * 60;
let focusTimerId = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

document.addEventListener("DOMContentLoaded", () => {
  initStatic();
  bindEvents();
  renderAll();
});

function initStatic() {
  $("#todayLabel").textContent = new Intl.DateTimeFormat("zh-CN", { dateStyle: "full" }).format(new Date());
  fillSelect($("#taskStatus"), STATUS);
  fillSelect($("#taskPriority"), PRIORITIES.map((p) => ({ id: p, label: p })));
  fillSelect($("#taskCategory"), TASK_CATEGORIES);
  fillSelect($("#inlineTaskCategory"), TASK_CATEGORIES);
  fillSelect($("#projectCategory"), PROJECT_CATEGORIES);
  fillSelect($("#projectStatus"), PROJECT_STATUS);
  fillSelect($("#importPriority"), PRIORITIES.map((p) => ({ id: p, label: p })));
  fillSelect($("#resourceCategory"), RESOURCE_CATEGORIES);
  fillSelect($("#inboxType"), INBOX_TYPES);
}

function bindEvents() {
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
  document.addEventListener("click", (event) => {
    const close = event.target.closest("[data-close-dialog]");
    if (close) $("#" + close.dataset.closeDialog).close();
    if (event.target.closest("[data-open-task]")) openTaskDialog();
    if (event.target.closest("[data-open-plan]")) openPlanDialog();
  });

  $("#openTaskBtn").addEventListener("click", () => openTaskDialog());
  $("#openProjectBtn").addEventListener("click", () => openProjectDialog());
  $("#addLinkBtn").addEventListener("click", () => openLinkDialog());
  $("#addPersonBtn").addEventListener("click", () => openPersonDialog());
  $("#autoRankBtn").addEventListener("click", autoRankTasks);
  $("#saveDailyStartBtn").addEventListener("click", saveDailyStart);
  $("#addInboxBtn").addEventListener("click", addInboxItem);
  $("#inlineTaskBtn").addEventListener("click", createInlineTask);
  $("#captureNoteBtn").addEventListener("click", captureNote);
  $("#captureTaskBtn").addEventListener("click", captureTask);
  $("#saveReviewBtn").addEventListener("click", saveReview);
  $("#saveWeekBtn").addEventListener("click", saveWeek);
  $("#exportBtn").addEventListener("click", exportData);
  $("#resetDemoBtn").addEventListener("click", resetDemo);
  $("#prevMonthBtn").addEventListener("click", () => shiftMonth(-1));
  $("#nextMonthBtn").addEventListener("click", () => shiftMonth(1));
  $("#libraryFile").addEventListener("change", readLibraryFile);
  $("#saveResourceBtn").addEventListener("click", saveResource);
  $("#importFile").addEventListener("change", readImportFile);
  $("#analyzeImportBtn").addEventListener("click", analyzeImport);
  $("#focusTaskSelect").addEventListener("change", () => {
    state.ui.focusTaskId = $("#focusTaskSelect").value;
    persist();
    renderFocus();
  });
  $("#startFocusBtn").addEventListener("click", startFocusTimer);
  $("#pauseFocusBtn").addEventListener("click", pauseFocusTimer);
  $("#resetFocusBtn").addEventListener("click", resetFocusTimer);

  $("#taskForm").addEventListener("submit", saveTask);
  $("#projectForm").addEventListener("submit", saveProject);
  $("#planForm").addEventListener("submit", savePlan);
  $("#linkForm").addEventListener("submit", saveLink);
  $("#personForm").addEventListener("submit", savePerson);
  $("#deleteTaskBtn").addEventListener("click", deleteCurrentTask);
  $("#deleteProjectBtn").addEventListener("click", deleteCurrentProject);
}

function renderAll() {
  refreshSelects();
  renderInbox();
  renderToday();
  renderTasks();
  renderFocus();
  renderProjects();
  renderCalendar();
  renderWeek();
  renderLibrary();
  renderTemplates();
  renderLinks();
  renderPeople();
  renderImportArchive();
  renderReviews();
}

function switchView(view) {
  $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  $$(".view").forEach((section) => section.classList.remove("active"));
  $("#" + view + "View").classList.add("active");
  $("#viewTitle").textContent = $("#" + view + "View").dataset.title;
}

function renderToday() {
  renderDailyStart();
  const openTasks = state.tasks.filter((task) => task.status !== "done");
  const dueToday = openTasks.filter((task) => daysUntil(task.due) === 0).length;
  const waiting = openTasks.filter((task) => task.status === "waiting").length;
  const p1 = openTasks.filter((task) => task.priority === "P1").length;
  $("#todayHeroTitle").textContent = dueToday ? `今天有 ${dueToday} 件事需要收口` : "先处理最高优先级";
  $("#todayHeroText").textContent = p1 ? "P1 事项会排在最前面，你也可以手动上移或下移。" : "今天先从一件明确的小任务开始。";
  $("#heroMetrics").innerHTML = [
    ["待推进", openTasks.length],
    ["P1", p1],
    ["今天到期", dueToday],
    ["等待反馈", waiting],
    ["收件箱", state.inbox.length]
  ].map(([label, value]) => metricTemplate(label, value)).join("");

  renderTabs("#todayTaskTabs", [
    ["all", "全部"],
    ["focus", "今日重点"],
    ["P1", "P1"],
    ["due", "今天到期"],
    ["waiting", "等待反馈"]
  ], state.ui.todayFilter, (id) => {
    state.ui.todayFilter = id;
    persist();
    renderToday();
  });

  const filtered = filterTasks(openTasks, state.ui.todayFilter).sort(taskSort);
  $("#priorityList").innerHTML = filtered.length ? filtered.map((task, index) => taskItemTemplate(task, index + 1, true)).join("") : empty("当前筛选下没有任务");
  bindTaskControls("#priorityList", filtered);

  renderTimeline(today(), "#todayTimeline");
  renderReminders();
  renderTodayProjects();
  renderWaitingList();
  renderNextActionAlerts();
}

function renderDailyStart() {
  const start = state.dailyStart[today()] || {};
  $("#startMust").value = start.must || "";
  $("#startHard").value = start.hard || "";
  $("#startWaiting").value = start.waiting || "";
  $("#dailyStartStatus").textContent = start.savedAt ? "已完成" : "未完成";
}

function saveDailyStart() {
  const start = {
    must: $("#startMust").value.trim(),
    hard: $("#startHard").value.trim(),
    waiting: $("#startWaiting").value.trim(),
    savedAt: new Date().toISOString()
  };
  state.dailyStart[today()] = start;
  const keywords = `${start.must} ${start.hard} ${start.waiting}`.split(/[\s,，。；;、]+/).filter((word) => word.length >= 2);
  const ranked = state.tasks
    .filter((task) => task.status !== "done")
    .map((task) => ({
      task,
      score: keywords.reduce((sum, word) => sum + (task.title.includes(word) || task.next.includes(word) ? 2 : 0), 0)
        + (task.priority === "P1" ? 3 : 0)
        + (daysUntil(task.due) === 0 ? 3 : 0)
    }))
    .sort((a, b) => b.score - a.score || taskSort(a.task, b.task))
    .map((item) => item.task.id);
  const picked = ranked.slice(0, 3);
  state.tasks = state.tasks.map((task) => {
    const rank = ranked.indexOf(task.id);
    return {
      ...task,
      isFocus: picked.includes(task.id),
      order: rank >= 0 ? (rank + 1) * 10 : task.order
    };
  });
  persistAndRender();
}

function metricTemplate(label, value) {
  return `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`;
}

function renderReminders() {
  const reminders = buildReminders().slice(0, 5);
  $("#reminderList").innerHTML = reminders.length ? reminders.map((item) => `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(item.title)}</strong><span class="badge ${item.kind}">${item.kindLabel}</span></div>
      <p>${escapeHtml(item.body)}</p>
    </article>
  `).join("") : empty("暂时没有紧急提醒");
}

function renderTodayProjects() {
  const activeProjects = state.projects.filter((project) => project.status !== "done").slice(0, 4);
  $("#projectFoldCount").textContent = `${activeProjects.length}`;
  $("#todayProjects").innerHTML = activeProjects.length ? activeProjects.map(projectMiniTemplate).join("") : empty("暂无项目推进");
}

function renderWaitingList() {
  const waiting = state.tasks.filter((task) => task.status === "waiting").sort(taskSort);
  $("#waitingFoldCount").textContent = `${waiting.length}`;
  $("#waitingList").innerHTML = waiting.length ? waiting.map((task, index) => taskItemTemplate(task, index + 1, false)).join("") : empty("没有等待反馈的任务");
  bindTaskControls("#waitingList", waiting);
}

function renderNextActionAlerts() {
  const alerts = buildNextActionAlerts();
  $("#nextActionCount").textContent = `${alerts.length}`;
  $("#nextActionAlerts").innerHTML = alerts.length ? alerts.map((item) => `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(item.task.title)}</strong><span class="badge ${item.kind}">${escapeHtml(item.label)}</span></div>
      <p>${escapeHtml(item.message)}</p>
      <button class="mini-button" data-edit-task="${item.task.id}" type="button">补充下一步</button>
    </article>
  `).join("") : empty("所有进行中任务都有明确下一步");
  $$("#nextActionAlerts [data-edit-task]").forEach((button) => button.addEventListener("click", () => openTaskDialog(getTask(button.dataset.editTask))));
}

function renderInbox() {
  $("#inboxList").innerHTML = state.inbox.length ? state.inbox.map((item) => `
    <article class="resource-card">
      <div class="card-row">
        <strong>${escapeHtml(item.text)}</strong>
        <span class="badge">${categoryLabel(INBOX_TYPES, item.type)}</span>
      </div>
      <p>${escapeHtml(item.date)}</p>
      <div class="split-actions">
        <button class="mini-button" data-inbox-task="${item.id}" type="button">转任务</button>
        <button class="mini-button" data-inbox-resource="${item.id}" type="button">转资料</button>
        <button class="mini-button" data-inbox-delete="${item.id}" type="button">清除</button>
      </div>
    </article>
  `).join("") : empty("收件箱已清空");
  $$("#inboxList [data-inbox-task]").forEach((button) => button.addEventListener("click", () => inboxToTask(button.dataset.inboxTask)));
  $$("#inboxList [data-inbox-resource]").forEach((button) => button.addEventListener("click", () => inboxToResource(button.dataset.inboxResource)));
  $$("#inboxList [data-inbox-delete]").forEach((button) => button.addEventListener("click", () => deleteInboxItem(button.dataset.inboxDelete)));
}

function renderTasks() {
  renderTabs("#taskFilters", [
    ["all", "全部"],
    ["P1", "P1"],
    ["P2", "P2"],
    ["P3", "P3"],
    ["todo", "待处理"],
    ["doing", "进行中"],
    ["waiting", "等待反馈"],
    ["done", "已完成"]
  ], state.ui.taskFilter, (id) => {
    state.ui.taskFilter = id;
    persist();
    renderTasks();
  });

  const filtered = filterTasks(state.tasks, state.ui.taskFilter).sort(taskSort);
  $("#taskPriorityBoard").innerHTML = PRIORITIES.map((priority) => {
    const tasks = filtered.filter((task) => task.priority === priority);
    return `
      <section class="lane">
        <div class="lane-head"><strong>${priority}</strong><span>${tasks.length}</span></div>
        ${tasks.length ? tasks.map((task, index) => taskItemTemplate(task, index + 1, true)).join("") : empty("暂无")}
      </section>
    `;
  }).join("");
  bindTaskControls("#taskPriorityBoard", filtered);
}

function taskItemTemplate(task, index, showRank) {
  const project = getProject(task.projectId);
  const owner = getPerson(task.ownerId);
  return `
    <article class="task-item">
      ${showRank ? `<span class="task-index">${index}</span>` : `<button class="task-check ${task.status === "done" ? "done" : ""}" data-done="${task.id}" type="button" aria-label="完成任务"></button>`}
      <div>
        <strong class="item-title ${task.status === "done" ? "done" : ""}">${escapeHtml(task.title)}</strong>
        <div class="meta-line">
          <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
          <span class="badge">${categoryLabel(TASK_CATEGORIES, task.category)}</span>
          <span>${escapeHtml(project?.name || "未归档")}</span>
          <span>${escapeHtml(owner?.name || "未分配")}</span>
          ${dueBadge(task)}
        </div>
      </div>
      <div class="task-actions">
        <button class="mini-button" data-move-up="${task.id}" type="button">上移</button>
        <button class="mini-button" data-move-down="${task.id}" type="button">下移</button>
        <button class="mini-button" data-edit-task="${task.id}" type="button">编辑</button>
      </div>
    </article>
  `;
}

function bindTaskControls(root, visibleTasks) {
  $$(root + " [data-edit-task]").forEach((button) => button.addEventListener("click", () => openTaskDialog(getTask(button.dataset.editTask))));
  $$(root + " [data-done]").forEach((button) => button.addEventListener("click", () => setTaskStatus(button.dataset.done, "done")));
  $$(root + " [data-move-up]").forEach((button) => button.addEventListener("click", () => moveTask(button.dataset.moveUp, -1, visibleTasks)));
  $$(root + " [data-move-down]").forEach((button) => button.addEventListener("click", () => moveTask(button.dataset.moveDown, 1, visibleTasks)));
}

function renderFocus() {
  const tasks = state.tasks.filter((task) => task.status !== "done").sort(taskSort);
  fillSelect($("#focusTaskSelect"), tasks.map((task) => ({ id: task.id, label: task.title })));
  if (!state.ui.focusTaskId || !tasks.some((task) => task.id === state.ui.focusTaskId)) {
    state.ui.focusTaskId = tasks[0]?.id || "";
  }
  $("#focusTaskSelect").value = state.ui.focusTaskId || "";
  const task = getTask(state.ui.focusTaskId);
  if (!task) {
    $("#focusTaskCard").innerHTML = empty("还没有可专注的任务");
    $("#focusResources").innerHTML = empty("选择任务后显示相关资料");
    return;
  }
  const project = getProject(task.projectId);
  $("#focusTaskCard").innerHTML = `
    <article class="project-card">
      <div class="card-row"><h3>${escapeHtml(task.title)}</h3><span class="badge ${task.priority.toLowerCase()}">${task.priority}</span></div>
      <p>下一步：${escapeHtml(task.next || "请先补充一个明确下一步")}</p>
      <div class="meta-line">
        <span>${escapeHtml(project?.name || "未归档")}</span>
        ${dueBadge(task)}
      </div>
      <div class="split-actions">
        <button class="secondary-button" data-edit-task="${task.id}" type="button">编辑任务</button>
        <button class="primary-button" data-focus-done="${task.id}" type="button">完成并记录</button>
      </div>
    </article>
  `;
  $("#focusTaskCard [data-edit-task]").addEventListener("click", () => openTaskDialog(task));
  $("#focusTaskCard [data-focus-done]").addEventListener("click", () => completeFocusTask(task.id));
  const resources = state.resources.filter((item) => item.taskId === task.id || item.projectId === task.projectId);
  $("#focusResources").innerHTML = resources.length ? resources.map(resourceCardTemplate).join("") : empty("暂无关联资料，可以在资料库里挂到这个项目或任务");
}

function renderProjects() {
  renderTabs("#projectFilters", [
    ["all", "全部"],
    ...PROJECT_CATEGORIES.map((category) => [category.id, category.label])
  ], state.ui.projectFilter, (id) => {
    state.ui.projectFilter = id;
    persist();
    renderProjects();
  });
  const projects = state.projects
    .filter((project) => state.ui.projectFilter === "all" || project.category === state.ui.projectFilter)
    .sort((a, b) => a.category.localeCompare(b.category) || b.progress - a.progress);
  $("#projectGrid").innerHTML = projects.length ? projects.map(projectCardTemplate).join("") : empty("当前分类下没有项目");
  $$("#projectGrid [data-edit-project]").forEach((button) => button.addEventListener("click", () => openProjectDialog(getProject(button.dataset.editProject))));
}

function projectCardTemplate(project) {
  const tasks = state.tasks.filter((task) => task.projectId === project.id).sort(taskSort);
  const openCount = tasks.filter((task) => task.status !== "done").length;
  const owner = getPerson(project.ownerId);
  const health = projectHealth(project);
  const resources = state.resources.filter((item) => item.projectId === project.id).slice(0, 3);
  return `
    <article class="project-card">
      <div class="project-top">
        <div>
          <h3>${escapeHtml(project.name)}</h3>
          <div class="meta-line">
            <span class="badge">${categoryLabel(PROJECT_CATEGORIES, project.category)}</span>
            <span class="badge ${project.status === "waiting" ? "waiting" : ""}">${projectStatusLabel(project.status)}</span>
            <span class="badge ${health.kind}">${escapeHtml(health.label)}</span>
            <span>${escapeHtml(owner?.name || "未分配")}</span>
          </div>
        </div>
        <span class="badge">${project.progress}%</span>
      </div>
      <p>${escapeHtml(project.goal || "暂未填写项目目标")}</p>
      <div class="progress-track"><div class="progress-fill" style="width:${project.progress}%"></div></div>
      <p>下一步：${escapeHtml(project.next || "待补充")}</p>
      ${resources.length ? `<details><summary>关联资料 ${resources.length}</summary><div class="project-task-list">${resources.map((item) => `<div class="mini-task"><span>${escapeHtml(item.title)}</span><span class="badge">${categoryLabel(RESOURCE_CATEGORIES, item.category)}</span></div>`).join("")}</div></details>` : ""}
      <details>
        <summary>${openCount} 个未完成任务</summary>
        <div class="project-task-list">
          ${tasks.length ? tasks.slice(0, 6).map((task) => `<div class="mini-task"><span>${escapeHtml(task.title)}</span><span class="badge ${task.priority.toLowerCase()}">${task.priority}</span></div>`).join("") : "<p>还没有关联任务</p>"}
        </div>
      </details>
      <button class="mini-button" data-edit-project="${project.id}" type="button">编辑项目</button>
    </article>
  `;
}

function projectMiniTemplate(project) {
  return `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(project.name)}</strong><span class="badge">${project.progress}%</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${project.progress}%"></div></div>
      <p>${escapeHtml(project.next || "待补充下一步")}</p>
    </article>
  `;
}

function renderCalendar() {
  $("#calendarMonthTitle").textContent = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long" }).format(selectedMonth);
  $("#selectedDateTitle").textContent = selectedDate;
  renderMonthGrid();
  renderTimeline(selectedDate, "#selectedDayAgenda");
}

function renderWeek() {
  const key = weekKey(new Date());
  const week = state.weeklyReviews.find((item) => item.week === key) || {};
  $("#weekTitle").textContent = `${key} 周计划 / 复盘`;
  $("#weekFocus").value = week.focus || "";
  $("#weekDone").value = week.done || "";
  $("#weekBlocked").value = week.blocked || "";
  $("#weekNext").value = week.next || "";
  const signals = buildWeekSignals();
  $("#weekSignals").innerHTML = signals.length ? signals.map((item) => `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(item.title)}</strong><span class="badge ${item.kind}">${escapeHtml(item.badge)}</span></div>
      <p>${escapeHtml(item.body)}</p>
    </article>
  `).join("") : empty("本周节奏平稳");
}

function renderMonthGrid() {
  const year = selectedMonth.getFullYear();
  const month = selectedMonth.getMonth();
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  const cells = weekdays.map((day) => `<div class="weekday">${day}</div>`);
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const key = formatDate(date);
    const count = dayItems(key).length;
    cells.push(`
      <button class="day-cell ${date.getMonth() !== month ? "outside" : ""} ${key === selectedDate ? "selected" : ""}" data-date="${key}" type="button">
        <span class="day-number">${date.getDate()}</span>
        ${count ? `<span class="badge">${count} 项</span>` : ""}
      </button>
    `);
  }
  $("#monthGrid").innerHTML = cells.join("");
  $$("#monthGrid [data-date]").forEach((button) => button.addEventListener("click", () => {
    selectedDate = button.dataset.date;
    renderCalendar();
  }));
}

function renderTimeline(date, root) {
  const plans = state.plans.filter((plan) => plan.date === date).sort((a, b) => a.start.localeCompare(b.start));
  const dueTasks = state.tasks.filter((task) => task.due === date && task.status !== "done").sort(taskSort);
  const rows = [
    ...plans.map((plan) => {
      const time = plan.end ? `${plan.start}-${plan.end}` : plan.start;
      return `<article class="time-row"><span class="time-label">${escapeHtml(time)}</span><div><strong>${escapeHtml(plan.title)}</strong></div><button class="mini-button" data-edit-plan="${plan.id}" type="button">编辑</button></article>`;
    }),
    ...dueTasks.map((task) => `<article class="time-row"><span class="time-label">截止</span><div><strong>${escapeHtml(task.title)}</strong><div class="meta-line"><span class="badge ${task.priority.toLowerCase()}">${task.priority}</span></div></div><button class="mini-button" data-edit-task="${task.id}" type="button">编辑</button></article>`)
  ];
  $(root).innerHTML = rows.length ? rows.join("") : empty("当天暂无安排");
  $$(root + " [data-edit-plan]").forEach((button) => button.addEventListener("click", () => openPlanDialog(getPlan(button.dataset.editPlan))));
  $$(root + " [data-edit-task]").forEach((button) => button.addEventListener("click", () => openTaskDialog(getTask(button.dataset.editTask))));
}

function renderLibrary() {
  $("#resourceGrid").innerHTML = state.resources.length ? state.resources.map(resourceCardTemplate).join("") : empty("还没有资料");
}

function resourceCardTemplate(item) {
  const project = getProject(item.projectId);
  const task = getTask(item.taskId);
  return `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(item.title)}</strong><span class="badge">${categoryLabel(RESOURCE_CATEGORIES, item.category)}</span></div>
      <p>${escapeHtml(item.fileName || "无文件名")}</p>
      <div class="meta-line">
        ${project ? `<span>${escapeHtml(project.name)}</span>` : ""}
        ${task ? `<span>${escapeHtml(task.title)}</span>` : ""}
      </div>
      <p>${escapeHtml(item.note || "未填写说明")}</p>
      ${item.textPreview ? `<details><summary>文本预览</summary><p>${escapeHtml(item.textPreview.slice(0, 400))}</p></details>` : ""}
    </article>
  `;
}

function renderTemplates() {
  $("#templateGrid").innerHTML = WORK_TEMPLATES.map((template) => `
    <article class="project-card">
      <div class="card-row"><h3>${escapeHtml(template.title)}</h3><span class="badge">${template.tasks.length} 项</span></div>
      <p>${escapeHtml(template.desc)}</p>
      <div class="project-task-list">
        ${template.tasks.slice(0, 4).map((task) => `<div class="mini-task"><span>${escapeHtml(task)}</span><span class="badge">模板</span></div>`).join("")}
      </div>
      <button class="primary-button" data-apply-template="${template.id}" type="button">使用模板</button>
    </article>
  `).join("");
  $$("#templateGrid [data-apply-template]").forEach((button) => button.addEventListener("click", () => applyTemplate(button.dataset.applyTemplate)));
}

function renderLinks() {
  $("#linkGrid").innerHTML = state.links.length ? state.links.map((link) => `
    <article class="link-card">
      <div class="card-row"><a href="${escapeAttr(normalizeUrl(link.url))}" target="_blank" rel="noreferrer">${escapeHtml(link.name)}</a><span class="badge">${escapeHtml(link.category || "常用")}</span></div>
      <p>${escapeHtml(link.url)}</p>
      <button class="mini-button" data-edit-link="${link.id}" type="button">编辑</button>
    </article>
  `).join("") : empty("还没有常用网站");
  $$("#linkGrid [data-edit-link]").forEach((button) => button.addEventListener("click", () => openLinkDialog(getLink(button.dataset.editLink))));
}

function renderPeople() {
  renderFeedbackList();
  $("#peopleGrid").innerHTML = state.people.length ? state.people.map((person) => {
    const assigned = state.tasks.filter((task) => task.ownerId === person.id && task.status !== "done");
    return `
      <article class="person-card">
        <div class="card-row"><div><h3>${escapeHtml(person.name)}</h3><p>${escapeHtml(person.role || "协作人员")}</p></div><span class="badge">${assigned.length} 项</span></div>
        <p>${escapeHtml(person.scope || "未填写负责方向")}</p>
        <div class="project-task-list">
          ${assigned.slice(0, 4).map((task) => `<div class="mini-task"><span>${escapeHtml(task.title)}</span><span class="badge ${task.priority.toLowerCase()}">${task.priority}</span></div>`).join("") || "<p>暂无分配任务</p>"}
        </div>
        <button class="mini-button" data-edit-person="${person.id}" type="button">编辑</button>
      </article>
    `;
  }).join("") : empty("还没有人员");
  $$("#peopleGrid [data-edit-person]").forEach((button) => button.addEventListener("click", () => openPersonDialog(getPerson(button.dataset.editPerson))));
}

function renderFeedbackList() {
  const items = state.tasks
    .filter((task) => task.status === "waiting" && task.ownerId)
    .sort(taskSort);
  $("#feedbackList").innerHTML = items.length ? items.map((task, index) => taskItemTemplate(task, index + 1, false)).join("") : empty("暂时没有需要你反馈的协作事项");
  bindTaskControls("#feedbackList", items);
}

function renderReviews() {
  const reviews = [...state.reviews].sort((a, b) => b.date.localeCompare(a.date));
  $("#reviewList").innerHTML = reviews.length ? reviews.map((review) => `
    <article class="resource-card">
      <strong>${review.date}</strong>
      <p>${escapeHtml(review.done || "未记录完成项")}</p>
      ${review.blocked ? `<p>卡点：${escapeHtml(review.blocked)}</p>` : ""}
      ${review.tomorrow ? `<p>明天：${escapeHtml(review.tomorrow)}</p>` : ""}
    </article>
  `).join("") : empty("还没有复盘记录");
}

function renderImportArchive() {
  $("#importArchive").innerHTML = state.importedDocs.length ? state.importedDocs.map((doc) => `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(doc.fileName)}</strong><span class="badge">${doc.createdAt}</span></div>
      <p>${escapeHtml(doc.summary?.[0] || "已保存整理记录")}</p>
      <div class="meta-line"><span>${doc.actions?.length || 0} 个行动项</span><span>${doc.risks?.length || 0} 个风险</span></div>
    </article>
  `).join("") : empty("还没有导入记录");
}

function openTaskDialog(task = {}) {
  refreshSelects();
  const isEdit = Boolean(task.id);
  $("#taskDialogTitle").textContent = isEdit ? "编辑任务" : "添加任务";
  $("#taskId").value = task.id || "";
  $("#taskTitle").value = task.title || "";
  $("#taskCategory").value = task.category || "work";
  $("#taskProject").value = task.projectId || "";
  $("#taskPriority").value = task.priority || "P2";
  $("#taskOwner").value = task.ownerId || "";
  $("#taskStatus").value = task.status || "todo";
  $("#taskDue").value = task.due || "";
  $("#taskNext").value = task.next || "";
  $("#taskNote").value = task.note || "";
  $("#deleteTaskBtn").style.visibility = isEdit ? "visible" : "hidden";
  $("#taskDialog").showModal();
}

function saveTask(event) {
  event.preventDefault();
  const id = $("#taskId").value || makeId("task");
  const old = getTask(id);
  const task = {
    id,
    title: $("#taskTitle").value.trim(),
    category: $("#taskCategory").value,
    projectId: $("#taskProject").value,
    ownerId: $("#taskOwner").value,
    status: $("#taskStatus").value,
    priority: $("#taskPriority").value,
    due: $("#taskDue").value,
    next: $("#taskNext").value.trim(),
    note: $("#taskNote").value.trim(),
    isFocus: old?.isFocus || false,
    order: old?.order ?? nextOrder(),
    createdAt: old?.createdAt || today(),
    updatedAt: today()
  };
  state.tasks = old ? state.tasks.map((item) => item.id === id ? task : item) : [task, ...state.tasks];
  persistAndRender();
  $("#taskDialog").close();
}

function deleteCurrentTask() {
  const id = $("#taskId").value;
  state.tasks = state.tasks.filter((task) => task.id !== id);
  state.plans = state.plans.map((plan) => plan.taskId === id ? { ...plan, taskId: "" } : plan);
  persistAndRender();
  $("#taskDialog").close();
}

function openProjectDialog(project = {}) {
  refreshSelects();
  const isEdit = Boolean(project.id);
  $("#projectDialogTitle").textContent = isEdit ? "编辑项目" : "添加项目";
  $("#projectId").value = project.id || "";
  $("#projectName").value = project.name || "";
  $("#projectCategory").value = project.category || "internal";
  $("#projectStatus").value = project.status || "active";
  $("#projectProgress").value = project.progress ?? 0;
  $("#projectOwner").value = project.ownerId || "";
  $("#projectGoal").value = project.goal || "";
  $("#projectNext").value = project.next || "";
  $("#projectRisk").value = project.risk || "";
  $("#deleteProjectBtn").style.visibility = isEdit ? "visible" : "hidden";
  $("#projectDialog").showModal();
}

function saveProject(event) {
  event.preventDefault();
  const id = $("#projectId").value || makeId("project");
  const old = getProject(id);
  const project = {
    id,
    name: $("#projectName").value.trim(),
    category: $("#projectCategory").value,
    status: $("#projectStatus").value,
    progress: clamp(Number($("#projectProgress").value || 0), 0, 100),
    ownerId: $("#projectOwner").value,
    goal: $("#projectGoal").value.trim(),
    next: $("#projectNext").value.trim(),
    risk: $("#projectRisk").value.trim(),
    updatedAt: today()
  };
  state.projects = old ? state.projects.map((item) => item.id === id ? project : item) : [project, ...state.projects];
  persistAndRender();
  $("#projectDialog").close();
}

function deleteCurrentProject() {
  const id = $("#projectId").value;
  state.projects = state.projects.filter((project) => project.id !== id);
  state.tasks = state.tasks.map((task) => task.projectId === id ? { ...task, projectId: "" } : task);
  persistAndRender();
  $("#projectDialog").close();
}

function openPlanDialog(plan = {}) {
  refreshSelects();
  $("#planId").value = plan.id || "";
  $("#planDate").value = plan.date || selectedDate || today();
  $("#planStart").value = plan.start || "";
  $("#planEnd").value = plan.end || "";
  $("#planTitle").value = plan.title || "";
  $("#planTask").value = plan.taskId || "";
  $("#planDialog").showModal();
}

function savePlan(event) {
  event.preventDefault();
  const id = $("#planId").value || makeId("plan");
  const old = getPlan(id);
  const plan = {
    id,
    date: $("#planDate").value,
    start: $("#planStart").value,
    end: $("#planEnd").value,
    title: $("#planTitle").value.trim(),
    taskId: $("#planTask").value
  };
  state.plans = old ? state.plans.map((item) => item.id === id ? plan : item) : [plan, ...state.plans];
  selectedDate = plan.date;
  persistAndRender();
  $("#planDialog").close();
}

function openLinkDialog(link = {}) {
  $("#linkId").value = link.id || "";
  $("#linkName").value = link.name || "";
  $("#linkUrl").value = link.url || "";
  $("#linkCategory").value = link.category || "";
  $("#linkDialog").showModal();
}

function saveLink(event) {
  event.preventDefault();
  const id = $("#linkId").value || makeId("link");
  const old = getLink(id);
  const link = { id, name: $("#linkName").value.trim(), url: $("#linkUrl").value.trim(), category: $("#linkCategory").value.trim() };
  state.links = old ? state.links.map((item) => item.id === id ? link : item) : [link, ...state.links];
  persistAndRender();
  $("#linkDialog").close();
}

function openPersonDialog(person = {}) {
  $("#personId").value = person.id || "";
  $("#personName").value = person.name || "";
  $("#personRole").value = person.role || "";
  $("#personScope").value = person.scope || "";
  $("#personNote").value = person.note || "";
  $("#personDialog").showModal();
}

function savePerson(event) {
  event.preventDefault();
  const id = $("#personId").value || makeId("person");
  const old = getPerson(id);
  const person = { id, name: $("#personName").value.trim(), role: $("#personRole").value.trim(), scope: $("#personScope").value.trim(), note: $("#personNote").value.trim() };
  state.people = old ? state.people.map((item) => item.id === id ? person : item) : [person, ...state.people];
  persistAndRender();
  $("#personDialog").close();
}

function createInlineTask() {
  const title = $("#inlineTaskTitle").value.trim();
  if (!title) return;
  state.tasks.unshift({
    id: makeId("task"),
    title,
    category: $("#inlineTaskCategory").value,
    projectId: "",
    ownerId: "",
    status: "todo",
    priority: "P2",
    due: "",
    next: "",
    note: "",
    isFocus: false,
    order: nextOrder(),
    createdAt: today(),
    updatedAt: today()
  });
  $("#inlineTaskTitle").value = "";
  persistAndRender();
}

function captureNote() {
  const text = $("#quickInput").value.trim();
  if (!text) return;
  state.inbox.unshift({ id: makeId("inbox"), text, type: "thought", date: today() });
  $("#quickInput").value = "";
  persistAndRender();
}

function captureTask() {
  const text = $("#quickInput").value.trim();
  if (!text) return;
  state.tasks.unshift({
    id: makeId("task"),
    title: text.slice(0, 90),
    category: "work",
    projectId: "",
    ownerId: "",
    status: "todo",
    priority: "P2",
    due: "",
    next: "",
    note: text,
    isFocus: false,
    order: nextOrder(),
    createdAt: today(),
    updatedAt: today()
  });
  $("#quickInput").value = "";
  persistAndRender();
}

function saveReview() {
  const old = state.reviews.find((item) => item.date === today());
  const review = {
    date: today(),
    done: $("#reviewDone").value.trim(),
    blocked: $("#reviewBlocked").value.trim(),
    tomorrow: $("#reviewTomorrow").value.trim()
  };
  state.reviews = old ? state.reviews.map((item) => item.date === today() ? review : item) : [review, ...state.reviews];
  persistAndRender();
}

function saveWeek() {
  const key = weekKey(new Date());
  const old = state.weeklyReviews.find((item) => item.week === key);
  const entry = {
    week: key,
    focus: $("#weekFocus").value.trim(),
    done: $("#weekDone").value.trim(),
    blocked: $("#weekBlocked").value.trim(),
    next: $("#weekNext").value.trim(),
    updatedAt: today()
  };
  state.weeklyReviews = old ? state.weeklyReviews.map((item) => item.week === key ? entry : item) : [entry, ...state.weeklyReviews];
  persistAndRender();
}

function addInboxItem() {
  const text = $("#inboxInput").value.trim();
  if (!text) return;
  state.inbox.unshift({
    id: makeId("inbox"),
    text,
    type: $("#inboxType").value,
    date: today()
  });
  $("#inboxInput").value = "";
  persistAndRender();
}

function inboxToTask(id) {
  const item = state.inbox.find((entry) => entry.id === id);
  if (!item) return;
  state.tasks.unshift({
    id: makeId("task"),
    title: item.text.slice(0, 90),
    category: item.type === "followup" ? "meeting" : "work",
    projectId: "",
    ownerId: "",
    status: "todo",
    priority: item.type === "followup" ? "P2" : "P3",
    due: extractDueDate(item.text),
    next: "",
    note: `来自收件箱：${item.text}`,
    isFocus: false,
    order: nextOrder(),
    createdAt: today(),
    updatedAt: today()
  });
  deleteInboxItem(id, false);
  persistAndRender();
}

function inboxToResource(id) {
  const item = state.inbox.find((entry) => entry.id === id);
  if (!item) return;
  state.resources.unshift({
    id: makeId("res"),
    title: item.text.slice(0, 60),
    category: "other",
    projectId: "",
    taskId: "",
    fileName: "",
    note: item.text,
    textPreview: "",
    createdAt: today()
  });
  deleteInboxItem(id, false);
  persistAndRender();
}

function deleteInboxItem(id, shouldRender = true) {
  state.inbox = state.inbox.filter((item) => item.id !== id);
  if (shouldRender) persistAndRender();
}

function saveResource() {
  const title = $("#resourceTitle").value.trim() || selectedLibraryFile?.name;
  if (!title) return;
  state.resources.unshift({
    id: makeId("res"),
    title,
    category: $("#resourceCategory").value,
    projectId: $("#resourceProject").value,
    taskId: $("#resourceTask").value,
    fileName: selectedLibraryFile?.name || "",
    note: $("#resourceNote").value.trim(),
    textPreview: selectedLibraryFile?.text || "",
    createdAt: today()
  });
  selectedLibraryFile = null;
  $("#libraryFile").value = "";
  $("#libraryFileName").textContent = "保存文件名称、分类和文本预览";
  $("#resourceTitle").value = "";
  $("#resourceNote").value = "";
  $("#resourceProject").value = "";
  $("#resourceTask").value = "";
  persistAndRender();
}

function readLibraryFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  $("#libraryFileName").textContent = file.name;
  $("#resourceTitle").value ||= file.name.replace(/\.[^.]+$/, "");
  const reader = new FileReader();
  reader.onload = () => {
    selectedLibraryFile = { name: file.name, text: String(reader.result || "").slice(0, 2000) };
  };
  reader.onerror = () => {
    selectedLibraryFile = { name: file.name, text: "" };
  };
  reader.readAsText(file, "utf-8");
}

function readImportFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  currentImportKind = "text";
  currentImportRows = [];
  $("#importFileName").textContent = file.name;
  $("#importResult").innerHTML = empty("正在读取文件内容...");
  const extension = file.name.split(".").pop().toLowerCase();
  if (extension === "docx") {
    readWordFile(file);
    return;
  }
  if (["xlsx", "xls"].includes(extension)) {
    readExcelFile(file);
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    setImportedText(String(reader.result || ""), file.name, "text");
  };
  reader.onerror = () => {
    $("#importResult").innerHTML = empty("文件读取失败，可以复制内容后粘贴进来");
  };
  reader.readAsText(file, "utf-8");
}

function readWordFile(file) {
  if (!window.mammoth) {
    $("#importResult").innerHTML = empty("Word 解析组件还没有加载完成。请确认网络可访问后刷新页面再试。");
    return;
  }
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const result = await window.mammoth.extractRawText({ arrayBuffer: reader.result });
      setImportedText(result.value || "", file.name, "word");
    } catch {
      $("#importResult").innerHTML = empty("Word 文件解析失败。可以复制正文后粘贴到文本框。");
    }
  };
  reader.onerror = () => {
    $("#importResult").innerHTML = empty("Word 文件读取失败。");
  };
  reader.readAsArrayBuffer(file);
}

function readExcelFile(file) {
  if (!window.XLSX) {
    $("#importResult").innerHTML = empty("Excel 解析组件还没有加载完成。请确认网络可访问后刷新页面再试。");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const workbook = window.XLSX.read(reader.result, { type: "array" });
      const structuredRows = [];
      const parts = workbook.SheetNames.map((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false });
        const textRows = rows
          .map((row, index) => {
            const cells = row.map((cell) => String(cell ?? "").trim()).filter(Boolean);
            const text = cells.join(" | ");
            if (text) structuredRows.push({ sheetName, rowIndex: index + 1, cells, text });
            return text;
          })
          .filter(Boolean);
        return [`【工作表：${sheetName}】`, ...textRows].join("\n");
      });
      currentImportRows = structuredRows;
      setImportedText(parts.join("\n\n"), file.name, "excel");
    } catch {
      $("#importResult").innerHTML = empty("Excel 文件解析失败。可以另存为 CSV 后再导入。");
    }
  };
  reader.onerror = () => {
    $("#importResult").innerHTML = empty("Excel 文件读取失败。");
  };
  reader.readAsArrayBuffer(file);
}

function setImportedText(text, fileName, kind = "text") {
  currentImportKind = kind;
  if (kind !== "excel") currentImportRows = [];
  const clipped = String(text || "").slice(0, 160000);
  $("#importText").value = clipped;
  if (!clipped.trim()) {
    $("#importResult").innerHTML = empty("没有提取到可用文本。这个文件可能主要是图片、扫描件或受保护内容。");
    return;
  }
  $("#importResult").innerHTML = empty(`已从 ${fileName} 提取 ${clipped.length} 个字符，可以生成总结。`);
}

function analyzeImport() {
  const text = $("#importText").value.trim();
  if (!text) {
    $("#importResult").innerHTML = empty("请先导入文件或粘贴内容");
    return;
  }
  currentImportAnalysis = buildImportAnalysis(text, $("#importRequirement").value.trim());
  $("#importResult").innerHTML = `
    <section class="summary-block"><div class="card-row"><strong>整理结果</strong><span class="badge">${escapeHtml(currentImportAnalysis.fileName)}</span></div><p>${escapeHtml(currentImportAnalysis.requirement || "按摘要、行动项、风险和结论整理。")}</p></section>
    ${summaryBlock("摘要", currentImportAnalysis.summary)}
    ${summaryBlock("行动项", currentImportAnalysis.actions)}
    ${summaryBlock("风险 / 卡点", currentImportAnalysis.risks)}
    ${summaryBlock("决策 / 结论", currentImportAnalysis.decisions)}
    <div class="split-actions"><button class="primary-button" id="createImportTasksBtn" type="button">行动项转任务</button><button class="secondary-button" id="saveImportSummaryBtn" type="button">保存记录</button></div>
  `;
  $("#createImportTasksBtn").addEventListener("click", createTasksFromImport);
  $("#saveImportSummaryBtn").addEventListener("click", saveImportSummary);
}

function buildImportAnalysis(text, requirement) {
  if (currentImportKind === "excel" && currentImportRows.length) {
    return buildTableImportAnalysis(currentImportRows, text, requirement);
  }
  const clean = normalizeText(text);
  const topic = detectRequirementTopic(requirement);
  const scopedText = topic.hasTopic ? scopeTextByRequirement(clean, topic) : clean;
  const sentences = splitSentences(scopedText);
  const summary = pickSummary(sentences, tokenizeRequirement(requirement));
  const actions = pickLines(scopedText, ACTION_KEYWORDS).slice(0, 8);
  const risks = pickLines(scopedText, RISK_KEYWORDS).slice(0, 6);
  const decisions = pickLines(scopedText, DECISION_KEYWORDS).slice(0, 6);
  return {
    id: makeId("doc"),
    fileName: $("#importFile").files?.[0]?.name || "粘贴文本",
    requirement,
    summary,
    actions: actions.length ? actions : summary.slice(0, 3).map((item) => `跟进：${item}`),
    risks,
    decisions,
    createdAt: today()
  };
}

const ACTION_KEYWORDS = ["待办", "todo", "action", "需要", "请", "负责", "跟进", "完成", "确认", "提交", "整理", "输出", "推进", "发送", "同步", "安排", "截止", "今天", "明天", "本周", "下周", "上传", "交付", "下班前"];
const RISK_KEYWORDS = ["风险", "问题", "卡点", "阻塞", "延期", "依赖", "等待", "缺少", "不确定", "无法", "争议", "变更", "可能", "未开启", "暂无", "卡住", "优先级"];
const DECISION_KEYWORDS = ["结论", "决定", "确认", "采用", "方案", "建议", "目标", "范围", "优先", "共识", "计划", "排期", "时间线", "进度", "完成", "进行中", "QA", "测试"];

const REQUIREMENT_HINTS = ["项目", "进展", "进度", "安排", "计划", "排期", "时间线", "风险", "卡点", "待办", "行动项", "负责人", "优先级", "完成", "提交", "交付", "下周", "本周", "今天"];

const LANGUAGE_TOPICS = [
  { id: "ja", label: "日语", terms: ["日语", "日文", "日本语", "日本語", "日配", "日版", "日语包", "日韩", "日英", "日法", "日西", "ja", "JP"] },
  { id: "es", label: "西语", terms: ["西语", "西班牙语", "西文", "es", "ES"] },
  { id: "en", label: "英语", terms: ["英语", "英文", "en", "EN"] },
  { id: "fr", label: "法语", terms: ["法语", "法文", "fr", "FR"] },
  { id: "ko", label: "韩语", terms: ["韩语", "韩文", "韩国语", "ko", "KO"] },
  { id: "de", label: "德语", terms: ["德语", "德文", "de", "DE"] }
];

function buildTableImportAnalysis(rows, text, requirement) {
  const topic = detectRequirementTopic(requirement);
  const rankedRows = rankImportRows(rows, requirement, topic);
  const relevantRows = rankedRows.filter((item) => item.score > 0).slice(0, 24);
  const fallbackRows = rankedRows.slice(0, 12);
  const selectedRows = relevantRows.length ? relevantRows : fallbackRows;
  const selectedText = selectedRows.map((item) => item.row.text).join("\n");
  const summary = buildTableSummary(selectedRows, rows.length, topic, requirement);
  const actions = buildTableSection(selectedRows, ACTION_KEYWORDS, 8);
  const risks = buildTableSection(selectedRows, RISK_KEYWORDS, 6);
  const decisions = buildTableSection(selectedRows, DECISION_KEYWORDS, 6);
  const genericSummary = pickSummary(splitSentences(selectedText || text), tokenizeRequirement(requirement));

  return {
    id: makeId("doc"),
    fileName: $("#importFile").files?.[0]?.name || "Excel 表格",
    requirement,
    summary: summary.length ? summary : genericSummary,
    actions: actions.length ? actions : selectedRows.slice(0, 3).map((item) => `跟进：${formatTableRow(item.row)}`),
    risks,
    decisions: decisions.length ? decisions : genericSummary.slice(0, 3),
    createdAt: today()
  };
}

function detectRequirementTopic(requirement) {
  const req = String(requirement || "");
  const matchedLanguages = LANGUAGE_TOPICS.filter((topic) => topic.terms.some((term) => containsTerm(req, term)));
  const keywordTerms = [
    ...tokenizeRequirement(req).filter((term) => term.length >= 2),
    ...REQUIREMENT_HINTS.filter((term) => req.includes(term))
  ];
  const primaryLanguage = matchedLanguages[0] || null;
  return {
    hasTopic: matchedLanguages.length > 0 || keywordTerms.length > 0,
    language: primaryLanguage,
    positiveTerms: [...new Set([...(primaryLanguage?.terms || []), ...keywordTerms])],
    negativeTerms: primaryLanguage
      ? LANGUAGE_TOPICS.filter((topic) => topic.id !== primaryLanguage.id).flatMap((topic) => topic.terms)
      : []
  };
}

function rankImportRows(rows, requirement, topic) {
  const requirementTokens = tokenizeRequirement(requirement);
  return rows
    .map((row, index) => {
      const text = row.text;
      const hasPositiveTopic = topic.positiveTerms.some((term) => containsTerm(text, term));
      const hasNegativeOnly = topic.negativeTerms.some((term) => containsTerm(text, term)) && !hasPositiveTopic;
      const actionScore = ACTION_KEYWORDS.some((term) => containsTerm(text, term)) ? 2 : 0;
      const riskScore = RISK_KEYWORDS.some((term) => containsTerm(text, term)) ? 2 : 0;
      const decisionScore = DECISION_KEYWORDS.some((term) => containsTerm(text, term)) ? 1 : 0;
      const topicScore = hasPositiveTopic ? 8 : 0;
      const reqScore = requirementTokens.reduce((sum, token) => sum + (containsTerm(text, token) ? 2 : 0), 0);
      const earlyScore = Math.max(0, 3 - Math.floor(index / 8));
      const score = topicScore + reqScore + actionScore + riskScore + decisionScore + earlyScore - (hasNegativeOnly ? 10 : 0);
      return { row, score, hasPositiveTopic, hasNegativeOnly };
    })
    .filter((item) => !item.hasNegativeOnly || item.hasPositiveTopic)
    .sort((a, b) => b.score - a.score || a.row.sheetName.localeCompare(b.row.sheetName) || a.row.rowIndex - b.row.rowIndex);
}

function buildTableSummary(selectedRows, totalRows, topic, requirement) {
  if (!selectedRows.length) return [];
  const label = topic.language?.label || extractMainRequirementLabel(requirement);
  const sheetNames = [...new Set(selectedRows.map((item) => item.row.sheetName))].slice(0, 3).join("、");
  const progressRows = selectedRows.filter((item) => DECISION_KEYWORDS.some((keyword) => containsTerm(item.row.text, keyword))).slice(0, 3);
  const summary = [
    label
      ? `已从 ${totalRows} 行表格记录中筛出 ${selectedRows.length} 条与“${label}”最相关的内容。`
      : `已从 ${totalRows} 行表格记录中筛出 ${selectedRows.length} 条最相关内容。`,
    sheetNames ? `主要来源工作表：${sheetNames}。` : ""
  ].filter(Boolean);

  progressRows.forEach((item) => summary.push(formatTableRow(item.row)));
  return dedupeList(summary).slice(0, 6);
}

function buildTableSection(selectedRows, keywords, limit) {
  return dedupeList(
    selectedRows
      .filter((item) => keywords.some((keyword) => containsTerm(item.row.text, keyword)))
      .map((item) => formatTableRow(item.row))
  ).slice(0, limit);
}

function scopeTextByRequirement(text, topic) {
  const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const scoped = lines.filter((line) => {
    const hasPositive = topic.positiveTerms.some((term) => containsTerm(line, term));
    const hasNegativeOnly = topic.negativeTerms.some((term) => containsTerm(line, term)) && !hasPositive;
    return hasPositive && !hasNegativeOnly;
  });
  return scoped.length ? scoped.join("\n") : text;
}

function formatTableRow(row) {
  const usefulCells = row.cells.filter((cell) => cell && !/^Sheet\d*$/i.test(cell));
  return usefulCells.join(" | ").slice(0, 180);
}

function extractMainRequirementLabel(requirement) {
  return tokenizeRequirement(requirement)[0] || "";
}

function containsTerm(text, term) {
  const value = String(text || "");
  const keyword = String(term || "");
  if (!keyword) return false;
  if (/^[a-z]{2}$/i.test(keyword)) {
    return new RegExp(`(^|[^a-zA-Z])${keyword}([^a-zA-Z]|$)`, "i").test(value);
  }
  return value.toLowerCase().includes(keyword.toLowerCase());
}

function dedupeList(items) {
  return [...new Set(items.map((item) => String(item || "").trim()).filter(Boolean))];
}

function createTasksFromImport() {
  if (!currentImportAnalysis) return;
  const projectId = $("#importProject").value;
  const priority = $("#importPriority").value || "P2";
  const tasks = currentImportAnalysis.actions.map((action) => ({
    id: makeId("task"),
    title: cleanTaskTitle(action).slice(0, 90),
    category: "work",
    projectId,
    ownerId: "",
    status: "todo",
    priority,
    due: extractDueDate(action),
    next: action.slice(0, 120),
    note: `来自导入：${currentImportAnalysis.fileName}`,
    isFocus: false,
    order: nextOrder(),
    createdAt: today(),
    updatedAt: today()
  }));
  state.tasks = [...tasks, ...state.tasks];
  saveImportSummary(false);
  persistAndRender();
  $("#importResult").insertAdjacentHTML("afterbegin", `<div class="empty-state">${tasks.length} 个行动项已转为任务</div>`);
}

function saveImportSummary(shouldRender = true) {
  if (!currentImportAnalysis) return;
  if (!state.importedDocs.some((doc) => doc.id === currentImportAnalysis.id)) {
    state.importedDocs.unshift(currentImportAnalysis);
    state.importedDocs = state.importedDocs.slice(0, 20);
  }
  persist();
  if (shouldRender) {
    renderImportArchive();
    $("#importResult").insertAdjacentHTML("afterbegin", `<div class="empty-state">整理记录已保存</div>`);
  }
}

function applyTemplate(id) {
  const template = WORK_TEMPLATES.find((item) => item.id === id);
  if (!template) return;
  const projectId = makeId("project");
  state.projects.unshift({
    id: projectId,
    name: template.title,
    category: template.projectCategory,
    status: "active",
    progress: 0,
    ownerId: "",
    goal: template.desc,
    next: template.tasks[0] || "",
    risk: "",
    updatedAt: today()
  });
  const tasks = template.tasks.map((title, index) => ({
    id: makeId("task"),
    title,
    category: template.projectCategory === "growth" ? "growth" : "work",
    projectId,
    ownerId: template.id === "intern-brief" ? (state.people[0]?.id || "") : "",
    status: "todo",
    priority: index === 0 ? "P1" : "P2",
    due: "",
    next: "",
    note: `来自模板：${template.title}`,
    isFocus: false,
    order: nextOrder() + index * 10,
    createdAt: today(),
    updatedAt: today()
  }));
  state.tasks = [...tasks, ...state.tasks];
  persistAndRender();
}

function startFocusTimer() {
  if (focusTimerId) return;
  focusTimerId = window.setInterval(() => {
    focusSeconds = Math.max(0, focusSeconds - 1);
    renderFocusTimer();
    if (focusSeconds === 0) pauseFocusTimer();
  }, 1000);
}

function pauseFocusTimer() {
  if (focusTimerId) window.clearInterval(focusTimerId);
  focusTimerId = null;
}

function resetFocusTimer() {
  pauseFocusTimer();
  focusSeconds = 25 * 60;
  renderFocusTimer();
}

function renderFocusTimer() {
  const minutes = String(Math.floor(focusSeconds / 60)).padStart(2, "0");
  const seconds = String(focusSeconds % 60).padStart(2, "0");
  $("#focusTimer").textContent = `${minutes}:${seconds}`;
}

function completeFocusTask(id) {
  const task = getTask(id);
  state.tasks = state.tasks.map((item) => item.id === id ? { ...item, status: "done", updatedAt: today() } : item);
  const review = state.reviews.find((item) => item.date === today()) || { date: today(), done: "", blocked: "", tomorrow: "" };
  review.done = `${review.done ? `${review.done}\n` : ""}完成专注任务：${task?.title || id}`;
  if (!state.reviews.some((item) => item.date === today())) state.reviews.unshift(review);
  resetFocusTimer();
  persistAndRender();
}

function summaryBlock(title, items) {
  return `<section class="summary-block"><strong>${title}</strong>${items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "<p>暂未提取到明显内容</p>"}</section>`;
}

function setTaskStatus(id, status) {
  state.tasks = state.tasks.map((task) => task.id === id ? { ...task, status, updatedAt: today() } : task);
  persistAndRender();
}

function moveTask(id, direction, visibleTasks) {
  const ordered = [...visibleTasks].sort(taskSort).filter((task) => task.status !== "done");
  const index = ordered.findIndex((task) => task.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= ordered.length) return;
  const a = ordered[index];
  const b = ordered[target];
  const aOrder = a.order ?? nextOrder();
  const bOrder = b.order ?? nextOrder();
  state.tasks = state.tasks.map((task) => {
    if (task.id === a.id) return { ...task, order: bOrder };
    if (task.id === b.id) return { ...task, order: aOrder };
    return task;
  });
  persistAndRender();
}

function autoRankTasks() {
  const ranked = state.tasks
    .filter((task) => task.status !== "done")
    .sort((a, b) => priorityWeight(a.priority) - priorityWeight(b.priority) || (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31"));
  ranked.forEach((task, index) => {
    task.order = (index + 1) * 10;
    task.isFocus = index < 3;
  });
  persistAndRender();
}

function shiftMonth(amount) {
  selectedMonth.setMonth(selectedMonth.getMonth() + amount);
  renderCalendar();
}

function refreshSelects() {
  const projectOptions = [{ id: "", label: "不关联项目" }, ...state.projects.map((project) => ({ id: project.id, label: project.name }))];
  const taskOptions = [{ id: "", label: "不关联任务" }, ...state.tasks.filter((task) => task.status !== "done").map((task) => ({ id: task.id, label: task.title }))];
  fillSelect($("#taskProject"), [{ id: "", label: "未归档" }, ...state.projects.map((project) => ({ id: project.id, label: project.name }))]);
  fillSelect($("#importProject"), [{ id: "", label: "未归档" }, ...state.projects.map((project) => ({ id: project.id, label: project.name }))]);
  fillSelect($("#resourceProject"), projectOptions);
  fillSelect($("#resourceTask"), taskOptions);
  fillSelect($("#planTask"), taskOptions);
  fillSelect($("#taskOwner"), [{ id: "", label: "未分配" }, ...state.people.map((person) => ({ id: person.id, label: person.name }))]);
  fillSelect($("#projectOwner"), [{ id: "", label: "未分配" }, ...state.people.map((person) => ({ id: person.id, label: person.name }))]);
}

function fillSelect(select, items) {
  if (!select) return;
  select.innerHTML = items.map((item) => `<option value="${escapeAttr(item.id)}">${escapeHtml(item.label)}</option>`).join("");
}

function renderTabs(root, items, active, onClick) {
  $(root).innerHTML = items.map(([id, label]) => `<button class="tag-tab ${active === id ? "active" : ""}" data-tab="${escapeAttr(id)}" type="button">${escapeHtml(label)}</button>`).join("");
  $$(root + " [data-tab]").forEach((button) => button.addEventListener("click", () => onClick(button.dataset.tab)));
}

function filterTasks(tasks, filter) {
  if (filter === "all") return tasks;
  if (filter === "focus") return tasks.filter((task) => task.isFocus);
  if (filter === "due") return tasks.filter((task) => daysUntil(task.due) === 0);
  if (PRIORITIES.includes(filter)) return tasks.filter((task) => task.priority === filter);
  return tasks.filter((task) => task.status === filter || task.category === filter);
}

function buildReminders() {
  const list = [];
  state.tasks.forEach((task) => {
    if (task.status === "done") return;
    const days = daysUntil(task.due);
    if (isOverdue(task)) list.push({ title: "已逾期", body: task.title, kind: "overdue", kindLabel: "逾期" });
    else if (days === 0) list.push({ title: "今天到期", body: task.title, kind: "due", kindLabel: "今天" });
    else if (days !== null && days <= 3) list.push({ title: `${days} 天内到期`, body: task.title, kind: "due", kindLabel: "临近" });
    if (task.status === "waiting") list.push({ title: "等待反馈", body: `${task.title} 需要跟进`, kind: "waiting", kindLabel: "等待" });
  });
  return list;
}

function buildNextActionAlerts() {
  return state.tasks
    .filter((task) => task.status !== "done")
    .flatMap((task) => {
      const alerts = [];
      const next = (task.next || "").trim();
      if (!next) alerts.push({ task, kind: "due", label: "缺少下一步", message: "这个任务还没有明确下一步动作，容易停在脑子里。" });
      if (/^(继续推进|跟进|处理|看一下|待确认|沟通)$/i.test(next)) alerts.push({ task, kind: "waiting", label: "下一步太模糊", message: `当前下一步是“${next}”，建议改成一个可执行动作。` });
      if (task.status === "doing" && daysSince(task.updatedAt) >= 3) alerts.push({ task, kind: "overdue", label: "可能停滞", message: `这个任务已 ${daysSince(task.updatedAt)} 天没有更新。` });
      return alerts;
    })
    .slice(0, 8);
}

function projectHealth(project) {
  const tasks = state.tasks.filter((task) => task.projectId === project.id && task.status !== "done");
  if (tasks.some((task) => isOverdue(task))) return { kind: "overdue", label: "有逾期" };
  if (!project.next && tasks.some((task) => !task.next)) return { kind: "due", label: "缺下一步" };
  if (project.status === "waiting" || tasks.some((task) => task.status === "waiting")) return { kind: "waiting", label: "等待反馈" };
  if (project.risk) return { kind: "due", label: "有风险" };
  if (daysSince(project.updatedAt) >= 7) return { kind: "waiting", label: "可能停滞" };
  return { kind: "done", label: "健康" };
}

function buildWeekSignals() {
  const open = state.tasks.filter((task) => task.status !== "done");
  const overdue = open.filter(isOverdue);
  const waiting = open.filter((task) => task.status === "waiting");
  const stale = open.filter((task) => task.status === "doing" && daysSince(task.updatedAt) >= 3);
  const load = state.people
    .map((person) => ({ person, count: open.filter((task) => task.ownerId === person.id).length }))
    .sort((a, b) => b.count - a.count)
    .filter((item) => item.count > 0)
    .slice(0, 3);
  return [
    overdue.length ? { title: "延期事项", badge: `${overdue.length}`, kind: "overdue", body: overdue.map((task) => task.title).join("、") } : null,
    waiting.length ? { title: "等待反馈", badge: `${waiting.length}`, kind: "waiting", body: waiting.map((task) => task.title).join("、") } : null,
    stale.length ? { title: "停滞任务", badge: `${stale.length}`, kind: "due", body: stale.map((task) => task.title).join("、") } : null,
    load.length ? { title: "人员负载", badge: "分配", kind: "done", body: load.map((item) => `${item.person.name} ${item.count} 项`).join("、") } : null
  ].filter(Boolean);
}

function dayItems(date) {
  return [
    ...state.plans.filter((plan) => plan.date === date),
    ...state.tasks.filter((task) => task.due === date && task.status !== "done")
  ];
}

function taskSort(a, b) {
  return (a.order ?? 9999) - (b.order ?? 9999)
    || priorityWeight(a.priority) - priorityWeight(b.priority)
    || (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31");
}

function priorityWeight(priority) {
  return { P1: 0, P2: 1, P3: 2 }[priority] ?? 9;
}

function dueBadge(task) {
  if (!task.due) return "";
  if (isOverdue(task)) return `<span class="badge overdue">已逾期</span>`;
  const days = daysUntil(task.due);
  if (days === 0) return `<span class="badge due">今天到期</span>`;
  if (days !== null && days <= 3) return `<span class="badge due">${days} 天后到期</span>`;
  return `<span>${task.due}</span>`;
}

function isOverdue(task) {
  return Boolean(task.due && task.status !== "done" && task.due < today());
}

function daysUntil(dateString) {
  if (!dateString) return null;
  return Math.round((new Date(dateString + "T00:00:00") - new Date(today() + "T00:00:00")) / 86400000);
}

function daysSince(dateString) {
  if (!dateString) return 0;
  return Math.max(0, Math.round((new Date(today() + "T00:00:00") - new Date(dateString + "T00:00:00")) / 86400000));
}

function weekKey(date) {
  const current = new Date(formatDate(date) + "T00:00:00");
  const day = current.getDay() || 7;
  current.setDate(current.getDate() + 4 - day);
  const yearStart = new Date(current.getFullYear(), 0, 1);
  const week = Math.ceil((((current - yearStart) / 86400000) + 1) / 7);
  return `${current.getFullYear()}-W${String(week).padStart(2, "0")}`;
}

function nextOrder() {
  return Math.max(0, ...state.tasks.map((task) => task.order || 0)) + 10;
}

function normalizeState(input) {
  const base = structuredClone(sampleState);
  const merged = { ...base, ...input };
  merged.ui = { ...base.ui, focusTaskId: "", ...(input.ui || {}) };
  merged.people = (merged.people || base.people).map((person) => ({ note: "", ...person }));
  merged.projects = (merged.projects || []).map((project) => ({
    category: "internal",
    ownerId: "",
    status: "active",
    progress: 0,
    goal: "",
    next: "",
    risk: "",
    updatedAt: today(),
    ...project
  }));
  merged.tasks = (merged.tasks || []).map((task, index) => ({
    category: task.category || "work",
    ownerId: task.ownerId || "",
    status: task.status || "todo",
    priority: task.priority || "P2",
    due: task.due || "",
    next: task.next || "",
    note: task.note || "",
    isFocus: Boolean(task.isFocus),
    order: task.order ?? (index + 1) * 10,
    createdAt: task.createdAt || today(),
    updatedAt: task.updatedAt || today(),
    ...task
  }));
  merged.plans = (merged.plans || []).map((plan) => ({ date: plan.date || today(), end: "", taskId: "", ...plan }));
  merged.resources = (merged.resources || []).map((resource) => ({ projectId: "", taskId: "", ...resource }));
  merged.links = merged.links || [];
  merged.reviews = merged.reviews || [];
  merged.weeklyReviews = merged.weeklyReviews || [];
  merged.dailyStart = merged.dailyStart || {};
  merged.notes = merged.notes || [];
  merged.inbox = merged.inbox || [];
  merged.importedDocs = merged.importedDocs || [];
  return merged;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : normalizeState(sampleState);
  } catch {
    return normalizeState(sampleState);
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const saved = $("#savedState");
  if (saved) saved.textContent = "已同步";
}

function persistAndRender() {
  persist();
  renderAll();
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `flowdesk-${today()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function resetDemo() {
  if (!window.confirm("这会清空当前浏览器里的本地工作台数据。继续吗？")) return;
  state = normalizeState(sampleState);
  selectedDate = today();
  selectedMonth = new Date(today() + "T00:00:00");
  persistAndRender();
}

function getTask(id) { return state.tasks.find((task) => task.id === id); }
function getProject(id) { return state.projects.find((project) => project.id === id); }
function getPlan(id) { return state.plans.find((plan) => plan.id === id); }
function getPerson(id) { return state.people.find((person) => person.id === id); }
function getLink(id) { return state.links.find((link) => link.id === id); }

function categoryLabel(list, id) {
  return list.find((item) => item.id === id)?.label || id || "未分类";
}

function projectStatusLabel(id) {
  return PROJECT_STATUS.find((item) => item.id === id)?.label || id;
}

function normalizeUrl(url) {
  if (!url) return "#";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function normalizeText(text) {
  return text.replace(/<[^>]+>/g, " ").replace(/\r/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function splitSentences(text) {
  return text.split(/(?<=[。！？!?；;])|\n+/).map((item) => item.replace(/^[-*#\d.、\s]+/, "").trim()).filter((item) => item.length >= 8 && item.length <= 180);
}

function tokenizeRequirement(requirement) {
  const rawTokens = requirement.split(/[\s,，。；;、]+/).map((item) => item.trim()).filter((item) => item.length >= 2);
  const hintTokens = REQUIREMENT_HINTS.filter((term) => requirement.includes(term));
  return [...new Set([...rawTokens, ...hintTokens])].slice(0, 16);
}

function pickSummary(sentences, keywords) {
  const all = [...keywords, "项目", "进展", "目标", "方案", "计划", "风险", "问题", "结论", "完成", "需要"];
  return sentences.map((sentence, index) => ({
    sentence,
    index,
    score: all.reduce((sum, keyword) => sum + (sentence.includes(keyword) ? 2 : 0), 0) + Math.max(0, 4 - index)
  })).sort((a, b) => b.score - a.score || a.index - b.index).slice(0, 5).sort((a, b) => a.index - b.index).map((item) => item.sentence);
}

function pickLines(text, keywords) {
  const lines = text.split(/\n|(?<=[。！？!?；;])/).map((item) => item.replace(/^[-*#\d.、\s]+/, "").trim()).filter((item) => item.length >= 6 && item.length <= 160);
  return [...new Set(lines.filter((line) => keywords.some((keyword) => line.toLowerCase().includes(keyword.toLowerCase()))))];
}

function cleanTaskTitle(text) {
  return text.replace(/^(待办|todo|action|需要|请|跟进|完成|确认|提交|整理|输出|推进)[:：\s]*/i, "").trim() || text.trim();
}

function extractDueDate(text) {
  if (text.includes("今天")) return today();
  if (text.includes("明天")) return todayOffset(1);
  const dateMatch = text.match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (dateMatch) return `${dateMatch[1]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[3].padStart(2, "0")}`;
  const monthDay = text.match(/(\d{1,2})月(\d{1,2})日?/);
  if (monthDay) return `${new Date().getFullYear()}-${monthDay[1].padStart(2, "0")}-${monthDay[2].padStart(2, "0")}`;
  return "";
}

function today() {
  return formatDate(new Date());
}

function todayOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

function formatDate(date) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function empty(text) {
  return `<div class="empty-state">${escapeHtml(text)}</div>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}
