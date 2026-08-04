const STORAGE_KEY = "flowdesk.v5";
const CLOUD_CONFIG_KEY = "flowdesk.cloudConfig.v1";
const DEFAULT_SUPABASE_CONFIG = window.FLOWDESK_SUPABASE_CONFIG || null;
const SUPABASE_PLACEHOLDERS = new Set([
  "PASTE_YOUR_SUPABASE_PROJECT_URL_HERE",
  "PASTE_YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY_HERE",
  "CHANGE_THIS_TO_A_PRIVATE_SYNC_PASSWORD"
]);

const STATUS = [
  { id: "todo", label: "待处理" },
  { id: "doing", label: "进行中" },
  { id: "waiting", label: "待对方反馈" },
  { id: "delayed", label: "已延期" },
  { id: "done", label: "已完成" },
  { id: "paused", label: "暂缓" }
];

const PRIORITIES = ["P1", "P2", "P3"];

const REPEAT_OPTIONS = [
  { id: "none", label: "不重复" },
  { id: "daily", label: "每天" },
  { id: "weekly", label: "每周" },
  { id: "monthly", label: "每月" }
];

const TASK_CATEGORIES = [
  { id: "work", label: "工作推进" },
  { id: "client", label: "客户/外部" },
  { id: "meeting", label: "会议沟通" },
  { id: "admin", label: "行政杂项" },
  { id: "growth", label: "个人提升" }
];

const PROJECT_CATEGORIES = [
  { id: "internal", label: "内部项目" },
  { id: "growth", label: "个人提升" }
];

const PROJECT_STATUS = [
  { id: "active", label: "进行中" },
  { id: "waiting", label: "待对方反馈" },
  { id: "done", label: "已完成" },
  { id: "paused", label: "暂缓" }
];

const RESOURCE_CATEGORIES = [
  { id: "link", label: "重要文件链接" },
  { id: "proposal", label: "方案/资料链接" },
  { id: "template", label: "文档/表格模板" },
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

const DEFAULT_LINK_CATEGORIES = ["常用", "办公", "数据", "学习", "项目", "AI", "设计"];
const DEFAULT_TASK_TAGS = ["日语", "QA", "时间线", "周会", "复盘", "实习生", "资料", "交付", "风险", "跟进"];

const DOCUMENT_TEMPLATES = [
  {
    id: "weekly-report-doc",
    title: "周报 Word 模板",
    format: "Word",
    category: "report",
    desc: "适合每周向领导或团队同步进展、风险和下周计划。",
    sections: ["本周完成", "项目进展", "风险与卡点", "下周计划"],
    content: "一、本周完成\n- \n\n二、项目进展\n- 项目：\n- 当前进度：\n- 下一步：\n\n三、风险与卡点\n- \n\n四、下周计划\n1. \n2. \n3. "
  },
  {
    id: "timeline-excel",
    title: "项目时间线 Excel 模板",
    format: "Excel",
    category: "template",
    desc: "适合导入工作台的时间线表：A 列写项目/模块，其余列按日期写任务。",
    sections: ["项目/模块", "日期列", "任务内容", "负责人/状态"],
    content: "列结构建议：项目/模块 | 2026-08-05 | 2026-08-06 | 2026-08-07 | 负责人 | 状态 | 备注\n填写规则：A 列保持同一项目名；日期列里写当天任务；一格一个任务会更好解析。"
  },
  {
    id: "meeting-minutes-doc",
    title: "会议纪要 Word 模板",
    format: "Word",
    category: "report",
    desc: "适合会前议题、会议结论、行动项和负责人跟进。",
    sections: ["会议目标", "结论", "行动项", "待确认"],
    content: "会议主题：\n会议时间：\n参会人：\n\n一、会议目标\n- \n\n二、关键结论\n- \n\n三、行动项\n| 事项 | 负责人 | 截止时间 | 状态 |\n| --- | --- | --- | --- |\n\n四、待确认\n- "
  },
  {
    id: "qa-checklist-xlsx",
    title: "QA 检查表 Excel 模板",
    format: "Excel",
    category: "template",
    desc: "适合语料包、课程资源、音频图片等交付前检查。",
    sections: ["检查项", "标准", "负责人", "状态", "问题记录"],
    content: "列结构建议：检查项 | 检查标准 | 负责人 | 状态 | 问题记录 | 修复结果\n状态建议：待处理 / 进行中 / 待对方反馈 / 已完成 / 已延期 / 暂缓。"
  }
];

const WORK_TEMPLATES = [
  {
    id: "weekly-sync",
    title: "每周团队周会",
    desc: "创建每周固定周会、会前收集、纪要和行动项跟进。",
    projectCategory: "internal",
    startOffset: 0,
    endOffset: 30,
    tasks: [
      { title: "周会：同步项目进展、风险和下周重点", priority: "P1", dueOffset: nextWeekdayOffset(5), startTime: "10:00", endTime: "11:00", repeat: "weekly", tags: "周会 例会" },
      { title: "周会前收集项目进展和卡点", priority: "P2", dueOffset: nextWeekdayOffset(4), startTime: "17:00", endTime: "17:30", repeat: "weekly", tags: "周会 准备" },
      { title: "整理周会纪要并分发行动项", priority: "P2", dueOffset: nextWeekdayOffset(5), startTime: "11:00", endTime: "11:30", repeat: "weekly", tags: "纪要 跟进" },
      { title: "跟进上周未关闭事项", priority: "P2", dueOffset: nextWeekdayOffset(1), tags: "跟进" }
    ]
  },
  {
    id: "intern-cycle",
    title: "实习生任务闭环",
    desc: "从布置、资料、初稿、反馈到复盘，适合管理实习生。",
    projectCategory: "internal",
    startOffset: 0,
    endOffset: 7,
    tasks: [
      { title: "明确任务目标、交付标准和截止时间", priority: "P1", dueOffset: 0, startTime: "10:00", endTime: "10:30", tags: "实习生 布置" },
      { title: "整理参考资料和示例文件", priority: "P2", dueOffset: 0, tags: "资料" },
      { title: "检查第一版初稿并给反馈", priority: "P1", dueOffset: 2, startTime: "16:00", endTime: "16:30", tags: "反馈" },
      { title: "确认修改版是否达到交付标准", priority: "P2", dueOffset: 4, tags: "验收" },
      { title: "记录本次任务复盘和可复用注意事项", priority: "P3", dueOffset: 5, tags: "复盘" }
    ]
  },
  {
    id: "content-production",
    title: "内容量产排期",
    desc: "适合语料包、课程、资料等内容制作流程。",
    projectCategory: "internal",
    startOffset: 0,
    endOffset: 14,
    tasks: [
      { title: "确认内容范围、语种、批次和交付口径", priority: "P1", dueOffset: 0, tags: "排期 对齐" },
      { title: "完成第一批内容制作表", priority: "P1", dueOffset: 2, tags: "制作" },
      { title: "审校音频、图片和文本资源", priority: "P2", dueOffset: 4, tags: "QA 审校" },
      { title: "组课并生成预览包", priority: "P2", dueOffset: 6, tags: "组课" },
      { title: "完成预览包 QA 并提交上线资源", priority: "P1", dueOffset: 7, tags: "QA 交付" },
      { title: "复盘本批次问题并更新模板", priority: "P3", dueOffset: 8, tags: "复盘 模板" }
    ]
  },
  {
    id: "weekly-review",
    title: "周报 / 周复盘",
    desc: "生成本周总结、项目进展、风险、下周计划等复盘任务。",
    projectCategory: "internal",
    startOffset: 0,
    endOffset: 7,
    tasks: [
      { title: "汇总本周完成事项", priority: "P2", dueOffset: nextWeekdayOffset(5), startTime: "15:00", endTime: "15:30", repeat: "weekly", tags: "周报" },
      { title: "梳理项目推进进度", priority: "P2", dueOffset: nextWeekdayOffset(5), tags: "项目 进度" },
      { title: "列出风险和卡点", priority: "P1", dueOffset: nextWeekdayOffset(5), tags: "风险" },
      { title: "确认下周 3 个重点", priority: "P1", dueOffset: nextWeekdayOffset(5), tags: "计划" },
      { title: "发送周报并同步相关人员", priority: "P2", dueOffset: nextWeekdayOffset(5), startTime: "17:30", endTime: "18:00", repeat: "weekly", tags: "周报 同步" }
    ]
  }
];

const sampleState = {
  ui: {
    todayFilter: "all",
    taskFilter: "all",
    projectFilter: "all",
    templateFilter: "all",
    taskBatchMode: false
  },
  people: [],
  projects: [],
  tasks: [],
  plans: [],
  resources: [],
  links: [],
  linkCategories: DEFAULT_LINK_CATEGORIES,
  documentTemplates: DOCUMENT_TEMPLATES,
  taskTags: DEFAULT_TASK_TAGS,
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
let currentImportAnalysis = null;
let currentImportKind = "text";
let currentImportRows = [];
let currentImportFileName = "";
let focusSeconds = 25 * 60;
let focusTimerId = null;
let taskProgressDraftImages = [];
let taskNoteDraftImages = [];
let cloudClient = null;
let cloudSyncReady = false;
let cloudSyncTimer = null;
let applyingCloudState = false;
let activeSupabaseConfig = loadCloudConfig();

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

document.addEventListener("DOMContentLoaded", async () => {
  initStatic();
  bindEvents();
  await initCloudSync();
  renderAll();
});

function initStatic() {
  $("#todayLabel").textContent = new Intl.DateTimeFormat("zh-CN", { dateStyle: "full" }).format(new Date());
  fillSelect($("#taskStatus"), STATUS);
  fillSelect($("#taskPriority"), PRIORITIES.map((p) => ({ id: p, label: p })));
  fillSelect($("#taskCategory"), TASK_CATEGORIES);
  fillSelect($("#taskStartTime"), timeOptions());
  fillSelect($("#taskEndTime"), timeOptions());
  fillSelect($("#taskRepeat"), REPEAT_OPTIONS);
  fillSelect($("#inlineTaskCategory"), TASK_CATEGORIES);
  fillSelect($("#projectCategory"), PROJECT_CATEGORIES);
  fillSelect($("#projectStatus"), PROJECT_STATUS);
  fillSelect($("#importPriority"), PRIORITIES.map((p) => ({ id: p, label: p })));
  fillSelect($("#resourceCategory"), RESOURCE_CATEGORIES);
  fillSelect($("#templateCategory"), RESOURCE_CATEGORIES);
  fillSelect($("#inboxType"), INBOX_TYPES);
  refreshLinkCategorySelect();
  refreshTaskTagSelect();
}

function bindEvents() {
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
  document.addEventListener("click", (event) => {
    const close = event.target.closest("[data-close-dialog]");
    if (close) $("#" + close.dataset.closeDialog).close();
    if (event.target.closest("[data-open-task]")) openTaskDialog();
    if (event.target.closest("[data-open-plan]")) openPlanDialog();
    const image = event.target.closest("[data-open-image]");
    if (image) openImagePreview(image.dataset.openImage);
  });

  $("#openTaskBtn").addEventListener("click", () => openTaskDialog());
  $("#openProjectBtn").addEventListener("click", () => openProjectDialog());
  $("#addLinkBtn").addEventListener("click", () => openLinkDialog());
  $("#addLinkCategoryBtn").addEventListener("click", addLinkCategory);
  $("#deleteLinkCategoryBtn").addEventListener("click", deleteLinkCategory);
  $("#addTaskTagToTaskBtn").addEventListener("click", addSelectedTaskTagToDialog);
  $("#createTaskTagBtn").addEventListener("click", createTaskTag);
  $("#deleteTaskTagBtn").addEventListener("click", deleteTaskTag);
  $("#quickCreateProjectBtn").addEventListener("click", quickCreateProjectFromTaskDialog);
  $("#taskProject").addEventListener("change", () => {
    if ($("#taskProject").value === "__new_project__") quickCreateProjectFromTaskDialog();
  });
  setupImagePasteZone($("#taskProgressImageZone"), "progress");
  setupImagePasteZone($("#taskNoteImageZone"), "note");
  $("#addTemplateBtn").addEventListener("click", () => openTemplateDialog());
  $("#autoRankBtn").addEventListener("click", autoRankTasks);
  $("#saveDailyStartBtn").addEventListener("click", saveDailyStart);
  $("#addInboxBtn").addEventListener("click", addInboxItem);
  $("#inlineTaskBtn").addEventListener("click", createInlineTask);
  $("#captureNoteBtn").addEventListener("click", captureNote);
  $("#captureTaskBtn").addEventListener("click", captureTask);
  $("#saveReviewBtn").addEventListener("click", saveReview);
  $("#saveWeekBtn").addEventListener("click", saveWeek);
  $("#openCloudConfigBtn").addEventListener("click", openCloudConfigDialog);
  $("#cloudConfigForm").addEventListener("submit", saveCloudConfig);
  $("#clearCloudConfigBtn").addEventListener("click", clearCloudConfig);
  $("#pullCloudBtn").addEventListener("click", pullCloudState);
  $("#pushCloudBtn").addEventListener("click", () => pushCloudState(true));
  $("#exportBtn").addEventListener("click", exportData);
  $("#resetDemoBtn").addEventListener("click", resetDemo);
  $("#prevMonthBtn").addEventListener("click", () => shiftMonth(-1));
  $("#nextMonthBtn").addEventListener("click", () => shiftMonth(1));
  $("#saveResourceBtn").addEventListener("click", saveResource);
  $("#importFile").addEventListener("change", readImportFile);
  setupFileDrop($("#importDropZone"), handleImportFile);
  $("#analyzeImportBtn").addEventListener("click", analyzeImport);
  $("#toggleTaskBatchBtn").addEventListener("click", toggleTaskBatchMode);
  $("#selectVisibleTasksBtn").addEventListener("click", selectVisibleTasks);
  $("#archiveOverdueBtn").addEventListener("click", archiveOverdueTasks);
  $("#archiveSelectedTasksBtn").addEventListener("click", archiveSelectedTasks);
  $("#deleteSelectedTasksBtn").addEventListener("click", deleteSelectedTasks);
  $("#archiveScopeTasksBtn").addEventListener("click", archiveScopeTasks);
  $("#deleteScopeTasksBtn").addEventListener("click", deleteScopeTasks);
  $("#timelineRange").addEventListener("change", renderSchedule);
  $("#timelineGroup").addEventListener("change", renderSchedule);

  $("#taskForm").addEventListener("submit", saveTask);
  $("#projectForm").addEventListener("submit", saveProject);
  $("#planForm").addEventListener("submit", savePlan);
  $("#linkForm").addEventListener("submit", saveLink);
  $("#templateForm").addEventListener("submit", saveTemplate);
  $("#deleteTaskBtn").addEventListener("click", deleteCurrentTask);
  $("#deleteProjectBtn").addEventListener("click", deleteCurrentProject);
  $("#deleteTemplateBtn").addEventListener("click", deleteCurrentTemplate);
}

function renderAll() {
  refreshSelects();
  renderInbox();
  renderToday();
  renderTasks();
  renderSchedule();
  renderProjects();
  renderCalendar();
  renderWeek();
  renderLibrary();
  renderTemplates();
  renderLinks();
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
  const openTasks = state.tasks.filter(isActionableTask);
  const weekTasks = openTasks.filter(isNearTermTask);
  const dueToday = todayDueTasks().length;
  const waiting = openTasks.filter((task) => task.status === "waiting").length;
  const p1 = openTasks.filter((task) => task.priority === "P1").length;
  $("#todayHeroTitle").textContent = weekTasks.length ? "今天先看近 7 天重点" : "先处理最高优先级";
  $("#todayHeroText").textContent = weekTasks.length ? "这里只显示近 7 天需要推进的事，完整排期去时间线看。" : "今天先从一件明确的小任务开始。";
  $("#heroMetrics").innerHTML = [
    ["近 7 天", weekTasks.length],
    ["P1", p1],
    ["今天到期", dueToday],
    ["待对方反馈", waiting],
    ["收件箱", state.inbox.length]
  ].map(([label, value]) => metricTemplate(label, value)).join("");

  renderTabs("#todayTaskTabs", [
    ["all", "近 7 天"],
    ["focus", "今日重点"],
    ["P1", "P1"],
    ["due", "今天到期"],
    ["waiting", "待对方反馈"]
  ], state.ui.todayFilter, (id) => {
    state.ui.todayFilter = id;
    persist();
    renderToday();
  });

  const filtered = filterTasks(openTasks, state.ui.todayFilter)
    .filter((task) => state.ui.todayFilter === "waiting" || state.ui.todayFilter === "due" || isNearTermTask(task))
    .sort(todayQueueSort)
    .slice(0, 12);
  $("#priorityList").innerHTML = filtered.length ? filtered.map((task, index) => taskItemTemplate(task, index + 1, true, { dragSort: true })).join("") : empty("当前筛选下没有任务");
  bindTaskControls("#priorityList", filtered);
  setupTaskListDragSort("#priorityList", filtered);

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
    .filter(isActionableTask)
    .map((task) => ({
      task,
      score: keywords.reduce((sum, word) => sum + (task.title.includes(word) || task.next.includes(word) ? 2 : 0), 0)
        + (task.priority === "P1" ? 3 : 0)
        + (taskOccursOnDate(task, today()) ? 3 : 0)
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
    <article class="resource-card reminder-card ${item.kind}">
      <button class="reminder-check" data-reminder-done="${escapeAttr(item.taskId)}" type="button" aria-label="完成提醒"></button>
      <div class="reminder-main">
        <div class="reminder-top">
          <strong class="reminder-title">${escapeHtml(item.taskTitle)}</strong>
          <span class="reminder-due ${item.kind}">${escapeHtml(item.title)}</span>
        </div>
        ${item.body && item.body !== item.taskTitle ? `<p>${escapeHtml(item.body)}</p>` : ""}
        <div class="reminder-tags">
          <span class="badge ${item.priority.toLowerCase()}">${escapeHtml(item.priority)}</span>
          <span class="badge ${item.status}">${escapeHtml(taskStatusLabel(item.status))}</span>
          <span class="badge ${item.category}">${escapeHtml(item.categoryLabel)}</span>
          <span>${escapeHtml(item.project || "未归档")}</span>
          <span>${escapeHtml(item.owner || "未分配")}</span>
          ${item.time ? `<span>${escapeHtml(item.time)}</span>` : ""}
          ${(item.tags || []).slice(0, 2).map((tag) => `<span class="badge tag">#${escapeHtml(tag)}</span>`).join("")}
        </div>
      </div>
    </article>
  `).join("") : empty("暂时没有紧急提醒");
  $$("#reminderList [data-reminder-done]").forEach((button) => button.addEventListener("click", () => setTaskStatus(button.dataset.reminderDone, "done")));
}

function renderTodayProjects() {
  const activeProjects = state.projects.filter((project) => project.status !== "done" && projectProgress(project) < 100).slice(0, 4);
  $("#projectFoldCount").textContent = `${activeProjects.length}`;
  $("#todayProjects").innerHTML = activeProjects.length ? activeProjects.map(projectMiniTemplate).join("") : empty("暂无项目推进");
}

function renderWaitingList() {
  const waiting = state.tasks.filter((task) => task.status === "waiting" && isActionableTask(task)).sort(taskSort);
  $("#waitingFoldCount").textContent = `${waiting.length}`;
  $("#waitingList").innerHTML = waiting.length ? waiting.map((task, index) => taskItemTemplate(task, index + 1, false)).join("") : empty("没有待对方反馈的任务");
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
        <button class="mini-button" data-inbox-edit="${item.id}" type="button">编辑</button>
        <button class="mini-button" data-inbox-task="${item.id}" type="button">转任务</button>
        <button class="mini-button" data-inbox-resource="${item.id}" type="button">转资料</button>
        <button class="mini-button" data-inbox-delete="${item.id}" type="button">清除</button>
      </div>
    </article>
  `).join("") : empty("收件箱已清空");
  $$("#inboxList [data-inbox-edit]").forEach((button) => button.addEventListener("click", () => editInboxItem(button.dataset.inboxEdit)));
  $$("#inboxList [data-inbox-task]").forEach((button) => button.addEventListener("click", () => inboxToTask(button.dataset.inboxTask)));
  $$("#inboxList [data-inbox-resource]").forEach((button) => button.addEventListener("click", () => inboxToResource(button.dataset.inboxResource)));
  $$("#inboxList [data-inbox-delete]").forEach((button) => button.addEventListener("click", () => deleteInboxItem(button.dataset.inboxDelete)));
}

function renderTasks() {
  renderBulkScopeSelect();
  const batchMode = Boolean(state.ui.taskBatchMode);
  $("#toggleTaskBatchBtn").textContent = batchMode ? "退出批量选择" : "进入批量选择";
  $("#selectVisibleTasksBtn").style.display = batchMode ? "" : "none";
  $("#archiveSelectedTasksBtn").style.display = batchMode ? "" : "none";
  $("#deleteSelectedTasksBtn").style.display = batchMode ? "" : "none";
  $("#taskBulkSummary").textContent = batchMode ? "批量编辑中" : "编辑任务";
  $("#selectVisibleTasksBtn").textContent = "全选当前";
  const tagFilters = popularTags().map((tag) => [tag, `#${tag}`]);
  renderTabs("#taskFilters", [
    ["all", "未完成"],
    ["P1", "P1"],
    ["P2", "P2"],
    ["P3", "P3"],
    ["todo", "待处理"],
    ["doing", "进行中"],
    ["waiting", "待对方反馈"],
    ["delayed", "已延期"],
    ["paused", "暂缓"],
    ["done", "已完成"],
    ["archived", "已归档"],
    ...tagFilters
  ], state.ui.taskFilter, (id) => {
    state.ui.taskFilter = id;
    persist();
    renderTasks();
  });

  const filtered = filterTasks(state.tasks, state.ui.taskFilter).sort(taskSort);
  const groups = buildProjectTaskGroups(filtered);
  $("#taskBulkHint").textContent = `当前显示 ${filtered.length} 条任务，按 ${groups.length} 个项目收纳。`;
  $("#taskPriorityBoard").innerHTML = groups.length ? groups.map(taskProjectGroupTemplate).join("") : empty("当前筛选下没有任务");
  bindTaskControls("#taskPriorityBoard", filtered);
  setupTaskListDragSort("#taskPriorityBoard", filtered);
  setupTaskGroupDragSort();
}

function popularTags() {
  const counts = new Map();
  state.tasks.forEach((task) => {
    if (task.archived) return;
    (task.tags || []).forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6).map(([tag]) => tag);
}

function buildProjectTaskGroups(tasks) {
  const map = new Map();
  tasks.forEach((task) => {
    const key = task.projectId || "unfiled";
    if (!map.has(key)) {
      const project = getProject(task.projectId);
      map.set(key, {
        id: key,
        project,
        title: project?.name || "未归档任务",
        tasks: []
      });
    }
    map.get(key).tasks.push(task);
  });
  return [...map.values()].sort((a, b) => {
    return taskGroupOrder(a) - taskGroupOrder(b) || a.title.localeCompare(b.title);
  });
}

function taskProjectGroupTemplate(group) {
  const openTasks = group.tasks.filter(isActionableTask).sort(taskSort);
  const holdTasks = group.tasks.filter((task) => !task.archived && ["delayed", "paused"].includes(task.status)).sort(taskSort);
  const doneTasks = group.tasks.filter((task) => task.status === "done" && !task.archived).sort(taskSort);
  const archivedTasks = group.tasks.filter((task) => task.archived).sort(taskSort);
  const delayedCount = holdTasks.length + openTasks.filter(isOverdue).length;
  const topTasks = openTasks.slice(0, 5);
  const project = group.project;
  const progress = project ? projectProgress(project) : projectTaskProgress(group.tasks);
  const canDrag = Boolean(project);
  return `
    <section class="task-project-group ${canDrag ? "draggable-task-group" : ""}" ${canDrag ? 'draggable="true"' : ""} data-task-group-id="${escapeAttr(group.id)}">
      <div class="task-project-head">
        <div>
          <div class="card-row compact">
            <h3>${canDrag ? '<span class="drag-handle" title="拖动项目顺序">⋮⋮</span>' : ""}${escapeHtml(group.title)}</h3>
            <span class="badge">${progress}%</span>
          </div>
          <div class="meta-line">
            <span>${openTasks.length} 个未完成</span>
            ${delayedCount ? `<span class="badge delayed">${delayedCount} 个暂缓/延期</span>` : ""}
            ${doneTasks.length ? `<span class="badge done">${doneTasks.length} 个已完成</span>` : ""}
            ${archivedTasks.length ? `<span class="badge">${archivedTasks.length} 个归档</span>` : ""}
          </div>
        </div>
        <details class="group-action-menu">
          <summary>编辑</summary>
          <div class="group-actions">
            <button class="mini-button" data-select-group="${escapeAttr(group.id)}" type="button">${state.ui.taskBatchMode ? "选择本组" : "批量选择"}</button>
            <button class="mini-button" data-archive-group="${escapeAttr(group.id)}" type="button">归档本组</button>
            <button class="danger-button mini-danger" data-delete-group="${escapeAttr(group.id)}" type="button">删除本组</button>
            ${project ? `<button class="mini-button" data-edit-project="${project.id}" type="button">项目</button>` : ""}
          </div>
        </details>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
      <div class="priority-list">
        ${topTasks.length ? topTasks.map((task, index) => taskItemTemplate(task, index + 1, true, { selectable: state.ui.taskBatchMode, compact: true, dragSort: true })).join("") : empty("这个项目当前没有未完成任务")}
      </div>
      ${openTasks.length > topTasks.length ? `<details class="soft-details"><summary>展开剩余 ${openTasks.length - topTasks.length} 个未完成任务</summary><div class="priority-list">${openTasks.slice(5).map((task, index) => taskItemTemplate(task, index + 6, true, { selectable: state.ui.taskBatchMode, compact: true, dragSort: true })).join("")}</div></details>` : ""}
      ${holdTasks.length ? `<details class="soft-details"><summary>暂缓 / 延期 ${holdTasks.length}</summary><div class="priority-list">${holdTasks.map((task, index) => taskItemTemplate(task, index + 1, true, { selectable: state.ui.taskBatchMode, compact: true, dragSort: true })).join("")}</div></details>` : ""}
      ${doneTasks.length ? `<details class="soft-details"><summary>已完成 ${doneTasks.length}</summary><div class="priority-list">${doneTasks.slice(0, 12).map((task, index) => taskItemTemplate(task, index + 1, true, { selectable: state.ui.taskBatchMode, compact: true, dragSort: true })).join("")}</div></details>` : ""}
      ${archivedTasks.length ? `<details class="soft-details"><summary>归档 ${archivedTasks.length}</summary><div class="priority-list">${archivedTasks.slice(0, 12).map((task, index) => taskItemTemplate(task, index + 1, true, { selectable: state.ui.taskBatchMode, compact: true, dragSort: true })).join("")}</div></details>` : ""}
    </section>
  `;
}

function taskItemTemplate(task, index, showRank, options = {}) {
  const project = getProject(task.projectId);
  const ownerLabel = ownerNames(task.ownerIds, task.ownerId);
  const tags = task.tags || [];
  const title = compactTaskTitle(task.title);
  const canDrag = Boolean(options.dragSort);
  return `
    <article class="task-item ${options.selectable ? "selectable" : ""} ${options.compact ? "compact" : ""} ${canDrag ? "draggable-task" : ""} ${task.archived ? "archived" : ""}" ${canDrag ? 'draggable="true"' : ""} data-task-item-id="${escapeAttr(task.id)}">
      ${options.selectable ? `<label class="task-select"><input type="checkbox" data-select-task="${task.id}" aria-label="选择任务"></label>` : ""}
      ${showRank ? `<span class="task-index">${canDrag ? '<span class="mini-drag-handle" title="拖动排序">⋮⋮</span>' : index}</span>` : `<button class="task-check ${task.status === "done" ? "done" : ""}" data-done="${task.id}" type="button" aria-label="完成任务"></button>`}
      <div>
        <strong class="item-title ${task.status === "done" ? "done" : ""}">${escapeHtml(title)}</strong>
        ${task.next && task.next !== task.title ? `<p class="task-next">${escapeHtml(task.next)}</p>` : ""}
        <div class="meta-line">
          <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
          <span class="badge ${task.status}">${taskStatusLabel(task.status)}</span>
          <span>${escapeHtml(project?.name || "未归档")}</span>
          <span>${escapeHtml(ownerLabel)}</span>
          ${task.startTime ? `<span>${escapeHtml(taskTimeLabel(task))}</span>` : ""}
          ${task.repeat && task.repeat !== "none" ? `<span class="badge">重复</span>` : ""}
          ${dueBadge(task)}
          ${tags.map((tag) => `<span class="badge tag">#${escapeHtml(tag)}</span>`).join("")}
        </div>
      </div>
      <div class="task-control-stack">
        ${canDrag ? `
          <div class="task-quick-sort" aria-label="排序">
            <button class="sort-icon-button" data-rank-task="${task.id}" data-rank-dir="up" type="button" title="上移">↑</button>
            <button class="sort-icon-button" data-rank-task="${task.id}" data-rank-dir="down" type="button" title="下移">↓</button>
          </div>
        ` : ""}
        <details class="task-actions action-menu">
          <summary>操作</summary>
          <div>
            ${task.status !== "done" ? `<button class="mini-button" data-done="${task.id}" type="button">完成</button>` : ""}
            ${task.status !== "delayed" && task.status !== "done" ? `<button class="mini-button" data-delay-task="${task.id}" type="button">延期</button>` : ""}
            ${isOpenTask(task) ? `<button class="mini-button" data-pin-task="${task.id}" type="button">置顶</button>` : ""}
            <button class="mini-button" data-edit-task="${task.id}" type="button">编辑</button>
          </div>
        </details>
      </div>
    </article>
  `;
}

function bindTaskControls(root, visibleTasks) {
  $$(root + " [data-edit-task]").forEach((button) => button.addEventListener("click", () => openTaskDialog(getTask(button.dataset.editTask))));
  $$(root + " [data-edit-project]").forEach((button) => button.addEventListener("click", () => openProjectDialog(getProject(button.dataset.editProject))));
  $$(root + " [data-done]").forEach((button) => button.addEventListener("click", () => setTaskStatus(button.dataset.done, "done")));
  $$(root + " [data-delay-task]").forEach((button) => button.addEventListener("click", () => setTaskStatus(button.dataset.delayTask, "delayed")));
  $$(root + " [data-pin-task]").forEach((button) => button.addEventListener("click", () => pinTask(button.dataset.pinTask, visibleTasks)));
  $$(root + " [data-rank-task]").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    moveTaskWithinList(button.dataset.rankTask, button.dataset.rankDir, button.closest(".priority-list") || $(root), visibleTasks);
  }));
  $$(root + " [data-select-group]").forEach((button) => button.addEventListener("click", () => selectTaskGroup(button.dataset.selectGroup)));
  $$(root + " [data-archive-group]").forEach((button) => button.addEventListener("click", () => archiveTaskGroup(button.dataset.archiveGroup)));
  $$(root + " [data-delete-group]").forEach((button) => button.addEventListener("click", () => deleteTaskGroup(button.dataset.deleteGroup)));
}

function setupTaskListDragSort(root, visibleTasks) {
  let draggedId = "";
  let draggedList = null;
  $$(root + " [data-task-item-id]").forEach((item) => {
    if (!item.classList.contains("draggable-task")) return;
    item.addEventListener("dragstart", (event) => {
      if (event.target.closest("button, input, select, textarea, summary, details")) {
        event.preventDefault();
        return;
      }
      draggedId = item.dataset.taskItemId;
      draggedList = item.closest(".priority-list") || $(root);
      item.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedId);
    });
    item.addEventListener("dragend", () => {
      draggedId = "";
      draggedList = null;
      item.classList.remove("is-dragging");
      $$(root + " .drag-over").forEach((card) => card.classList.remove("drag-over"));
    });
    item.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      if (!draggedId || draggedId === item.dataset.taskItemId) return;
      if ((item.closest(".priority-list") || $(root)) !== draggedList) return;
      item.classList.add("drag-over");
    });
    item.addEventListener("dragleave", () => item.classList.remove("drag-over"));
    item.addEventListener("drop", (event) => {
      event.preventDefault();
      item.classList.remove("drag-over");
      const sourceId = event.dataTransfer.getData("text/plain") || draggedId;
      const targetId = item.dataset.taskItemId;
      if (!sourceId || sourceId === targetId) return;
      const targetList = item.closest(".priority-list") || $(root);
      if (targetList !== draggedList) return;
      reorderVisibleTasks(sourceId, targetId, targetList, visibleTasks);
    });
  });
}

function taskGroupOrder(group) {
  if (group.project) return group.project.order ?? 9999;
  return 999999;
}

function setupTaskGroupDragSort() {
  let draggedId = "";
  $$("#taskPriorityBoard [data-task-group-id]").forEach((group) => {
    if (!group.classList.contains("draggable-task-group")) return;
    group.addEventListener("dragstart", (event) => {
      draggedId = group.dataset.taskGroupId;
      group.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedId);
    });
    group.addEventListener("dragend", () => {
      draggedId = "";
      group.classList.remove("is-dragging");
      $$("#taskPriorityBoard .drag-over").forEach((item) => item.classList.remove("drag-over"));
    });
    group.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (!draggedId || draggedId === group.dataset.taskGroupId) return;
      group.classList.add("drag-over");
    });
    group.addEventListener("dragleave", () => group.classList.remove("drag-over"));
    group.addEventListener("drop", (event) => {
      event.preventDefault();
      group.classList.remove("drag-over");
      const sourceId = event.dataTransfer.getData("text/plain") || draggedId;
      const targetId = group.dataset.taskGroupId;
      if (!sourceId || sourceId === targetId) return;
      reorderTaskGroups(sourceId, targetId);
    });
  });
}

function setupScheduleGroupDragSort() {
  let draggedId = "";
  $$("#scheduleBoard [data-schedule-group-id]").forEach((group) => {
    group.addEventListener("dragstart", (event) => {
      draggedId = group.dataset.scheduleGroupId;
      group.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedId);
    });
    group.addEventListener("dragend", () => {
      draggedId = "";
      group.classList.remove("is-dragging");
      $$("#scheduleBoard .drag-over").forEach((item) => item.classList.remove("drag-over"));
    });
    group.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (!draggedId || draggedId === group.dataset.scheduleGroupId) return;
      group.classList.add("drag-over");
    });
    group.addEventListener("dragleave", () => group.classList.remove("drag-over"));
    group.addEventListener("drop", (event) => {
      event.preventDefault();
      group.classList.remove("drag-over");
      const sourceId = event.dataTransfer.getData("text/plain") || draggedId;
      const targetId = group.dataset.scheduleGroupId;
      if (!sourceId || sourceId === targetId) return;
      reorderScheduleGroups(sourceId, targetId);
    });
  });
}

function renderFocus() {
  renderSchedule();
}

function renderProjects() {
  if (state.ui.projectFilter !== "all" && !PROJECT_CATEGORIES.some((category) => category.id === state.ui.projectFilter)) {
    state.ui.projectFilter = "all";
  }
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
    .sort(projectSort);
  const activeProjects = projects.filter((project) => projectProgress(project) < 100 && project.status !== "done");
  const completedProjects = projects.filter((project) => projectProgress(project) >= 100 || project.status === "done");
  $("#projectGrid").innerHTML = projects.length ? `
    <section class="project-section">
      <div class="lane-head"><strong>未完成项目</strong><span>${activeProjects.length}</span></div>
      <div class="project-grid-inner" data-project-drop-zone="active">${activeProjects.length ? activeProjects.map(projectCardTemplate).join("") : empty("当前没有未完成项目")}</div>
    </section>
    <section class="project-section">
      <details class="soft-details" ${completedProjects.length > 6 ? "" : "open"}>
        <summary>已完成项目 ${completedProjects.length}</summary>
        <div class="project-grid-inner" data-project-drop-zone="completed">${completedProjects.length ? completedProjects.map(projectCardTemplate).join("") : empty("暂无已完成项目")}</div>
      </details>
    </section>
  ` : empty("当前分类下没有项目");
  $$("#projectGrid [data-edit-project]").forEach((button) => button.addEventListener("click", () => openProjectDialog(getProject(button.dataset.editProject))));
  $$("#projectGrid [data-edit-task]").forEach((button) => button.addEventListener("click", () => openTaskDialog(getTask(button.dataset.editTask))));
  setupProjectDragSort();
}

function projectCardTemplate(project) {
  const tasks = state.tasks.filter((task) => task.projectId === project.id && !task.archived).sort(taskSort);
  const openTasks = tasks.filter(isActionableTask);
  const holdTasks = tasks.filter((task) => ["delayed", "paused"].includes(task.status));
  const doneTasks = tasks.filter((task) => task.status === "done");
  const ownerLabel = ownerNames(project.ownerIds, project.ownerId);
  const health = projectHealth(project);
  const resources = state.resources.filter((item) => item.projectId === project.id).slice(0, 3);
  const progress = projectProgress(project);
  const displayStatus = progress >= 100 ? "已完成" : projectStatusLabel(project.status);
  return `
    <article class="project-card draggable-project" draggable="true" data-project-id="${escapeAttr(project.id)}">
      <div class="project-top">
        <div>
          <h3><span class="drag-handle" title="拖动排序">⋮⋮</span>${escapeHtml(project.name)}</h3>
          <div class="meta-line">
            <span class="badge">${categoryLabel(PROJECT_CATEGORIES, project.category)}</span>
            <span class="badge ${project.status === "waiting" ? "waiting" : progress >= 100 ? "done" : ""}">${displayStatus}</span>
            <span class="badge ${health.kind}">${escapeHtml(health.label)}</span>
            <span>${escapeHtml(ownerLabel)}</span>
            ${project.startDate || project.endDate ? `<span>${escapeHtml([project.startDate, project.endDate].filter(Boolean).join(" 至 "))}</span>` : ""}
          </div>
        </div>
        <span class="badge">${progress}%</span>
      </div>
      <p>${escapeHtml(project.goal || "暂未填写项目目标")}</p>
      <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
      <p>下一步：${escapeHtml(project.next || "待补充")}</p>
      ${resources.length ? `<details><summary>关联资料 ${resources.length}</summary><div class="project-task-list">${resources.map((item) => `<div class="mini-task"><span>${escapeHtml(item.title)}</span><span class="badge">${categoryLabel(RESOURCE_CATEGORIES, item.category)}</span></div>`).join("")}</div></details>` : ""}
      <details open>
        <summary>${openTasks.length} 个未完成任务</summary>
        <div class="project-task-list project-task-scroll">
          ${openTasks.length ? openTasks.map((task) => projectMiniTaskTemplate(task)).join("") : "<p>没有未完成任务</p>"}
        </div>
      </details>
      ${doneTasks.length ? `<details><summary>${doneTasks.length} 个已完成任务</summary><div class="project-task-list">${doneTasks.slice(0, 8).map((task) => projectMiniTaskTemplate(task, true)).join("")}</div></details>` : ""}
      ${holdTasks.length ? `<details><summary>${holdTasks.length} 个暂缓 / 延期任务</summary><div class="project-task-list">${holdTasks.slice(0, 8).map((task) => projectMiniTaskTemplate(task, true)).join("")}</div></details>` : ""}
      <div class="project-card-actions">
        <button class="mini-button" data-edit-project="${project.id}" type="button">编辑项目</button>
      </div>
    </article>
  `;
}

function setupProjectDragSort() {
  let draggedId = "";
  $$("#projectGrid [data-project-id]").forEach((card) => {
    card.addEventListener("dragstart", (event) => {
      draggedId = card.dataset.projectId;
      card.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedId);
    });
    card.addEventListener("dragend", () => {
      draggedId = "";
      card.classList.remove("is-dragging");
      $$("#projectGrid .drag-over").forEach((item) => item.classList.remove("drag-over"));
    });
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (!draggedId || draggedId === card.dataset.projectId) return;
      card.classList.add("drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("drag-over");
      const sourceId = event.dataTransfer.getData("text/plain") || draggedId;
      const targetId = card.dataset.projectId;
      if (!sourceId || sourceId === targetId) return;
      reorderProjects(sourceId, targetId);
    });
  });
}

function reorderProjects(sourceId, targetId) {
  const visibleIds = $$("#projectGrid [data-project-id]").map((card) => card.dataset.projectId);
  const from = visibleIds.indexOf(sourceId);
  const to = visibleIds.indexOf(targetId);
  if (from < 0 || to < 0) return;
  visibleIds.splice(to, 0, visibleIds.splice(from, 1)[0]);
  state.projects = state.projects.map((project) => {
    const index = visibleIds.indexOf(project.id);
    return index >= 0 ? { ...project, order: (index + 1) * 10, updatedAt: today() } : project;
  });
  persistAndRender();
}

function reorderTaskGroups(sourceId, targetId) {
  const visibleIds = $$("#taskPriorityBoard [data-task-group-id]")
    .map((group) => group.dataset.taskGroupId)
    .filter((id) => id !== "unfiled" && getProject(id));
  const from = visibleIds.indexOf(sourceId);
  const to = visibleIds.indexOf(targetId);
  if (from < 0 || to < 0) return;
  visibleIds.splice(to, 0, visibleIds.splice(from, 1)[0]);
  state.projects = state.projects.map((project) => {
    const index = visibleIds.indexOf(project.id);
    return index >= 0 ? { ...project, order: (index + 1) * 10, updatedAt: today() } : project;
  });
  persistAndRender();
}

function reorderScheduleGroups(sourceId, targetId) {
  const visibleIds = $$("#scheduleBoard [data-schedule-group-id]")
    .map((group) => group.dataset.scheduleGroupId)
    .filter((id) => id !== "unfiled" && getProject(id));
  const from = visibleIds.indexOf(sourceId);
  const to = visibleIds.indexOf(targetId);
  if (from < 0 || to < 0) return;
  visibleIds.splice(to, 0, visibleIds.splice(from, 1)[0]);
  state.projects = state.projects.map((project) => {
    const index = visibleIds.indexOf(project.id);
    return index >= 0 ? { ...project, order: (index + 1) * 10, updatedAt: today() } : project;
  });
  persistAndRender();
}

function projectMiniTemplate(project) {
  const progress = projectProgress(project);
  return `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(project.name)}</strong><span class="badge">${progress}%</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
      <p>${escapeHtml(project.next || "待补充下一步")}</p>
    </article>
  `;
}

function projectMiniTaskTemplate(task, done = false) {
  return `
    <button class="mini-task ${done ? "done" : ""} clickable-mini-task" data-edit-task="${escapeAttr(task.id)}" type="button">
      <span>${escapeHtml(compactTaskTitle(task.title))}</span>
      <span class="badge ${done ? "done" : task.priority.toLowerCase()}">${done ? "完成" : task.priority}</span>
    </button>
  `;
}

function renderCalendar() {
  $("#calendarMonthTitle").textContent = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long" }).format(selectedMonth);
  $("#selectedDateTitle").textContent = selectedDate;
  renderMonthGrid();
  renderTimeline(selectedDate, "#selectedDayAgenda");
}

function renderSchedule() {
  const range = Number($("#timelineRange")?.value || 14);
  const groupByMode = $("#timelineGroup")?.value || "project";
  const dates = Array.from({ length: range }, (_, index) => todayOffset(index));
  const tasks = state.tasks
    .filter((task) => isOpenTask(task) && (task.due || task.startDate))
    .flatMap((task) => taskScheduleOccurrences(task, dates))
    .sort(taskScheduleSort);
  const groups = groupScheduleTasks(tasks, groupByMode);
  $("#scheduleSummary").innerHTML = scheduleSummary(tasks, range);
  $("#scheduleBoard").innerHTML = groups.length ? `
    <div class="schedule-summary-strip">${scheduleSummaryMetrics(tasks, range)}</div>
    <div class="schedule-table" style="--days:${dates.length}">
      <div class="schedule-head">
        <span>项目 / 分类</span>
        ${dates.map((date) => `<span class="${date === today() ? "today-col" : ""}">${formatScheduleDateHeader(date)}</span>`).join("")}
      </div>
      ${groups.map((group, groupIndex) => `
        <div class="schedule-row ${group.projectId ? "draggable-schedule-row" : ""}" ${group.projectId ? `data-schedule-group-id="${escapeAttr(group.projectId)}" draggable="true"` : ""}>
          <strong class="schedule-row-label">${group.projectId ? `<span class="drag-handle" aria-hidden="true">⋮⋮</span>` : ""}<span>${escapeHtml(group.label)}</span><small>${escapeHtml(scheduleDurationLabel(group.tasks))}</small></strong>
          <div class="schedule-cells">
            ${dates.map((date) => `<span class="${date === today() ? "today-col" : ""}"></span>`).join("")}
            ${group.tasks.map((task, taskIndex) => {
              const start = dates.indexOf(task.scheduleStart || task.due) + 1;
              const end = dates.indexOf(task.scheduleEnd || task.due) + 1;
              const span = Math.max(1, end - start + 1);
              const tone = scheduleTone(groupIndex + taskIndex);
              const fullTitle = `${task.title}${task.startTime ? `｜${taskTimeLabel(task)}` : ""}${scheduleDateRangeLabel(task) ? `｜${scheduleDateRangeLabel(task)}` : ""}`;
              return `<button class="schedule-pill ${tone}" style="grid-column:${start} / span ${span}" data-edit-task="${task.id}" data-full="${escapeAttr(fullTitle)}" title="${escapeAttr(fullTitle)}" type="button">${escapeHtml(scheduleTaskLabel(task.title))}</button>`;
            }).join("")}
          </div>
        </div>
      `).join("")}
    </div>
  ` : empty("近一段时间暂无有日期的任务");
  $$("#scheduleBoard [data-edit-task]").forEach((button) => button.addEventListener("click", () => openTaskDialog(getTask(button.dataset.editTask))));
  setupScheduleGroupDragSort();
}

function taskScheduleOccurrences(task, dates) {
  if (!dates.length) return [];
  if (task.repeat && task.repeat !== "none") {
    return dates
      .filter((date) => taskOccursOnDate(task, date))
      .map((date) => ({ ...task, due: date, occurrenceDate: date, scheduleStart: date, scheduleEnd: date }));
  }
  const startDate = task.startDate || task.due;
  const endDate = task.due || task.startDate;
  if (!startDate && !endDate) return [];
  const rangeStart = startDate <= endDate ? startDate : endDate;
  const rangeEnd = startDate <= endDate ? endDate : startDate;
  const visibleStart = dates.find((date) => date >= rangeStart && date <= rangeEnd) || "";
  if (!visibleStart) return [];
  const visibleEnd = [...dates].reverse().find((date) => date >= rangeStart && date <= rangeEnd) || visibleStart;
  return [{ ...task, occurrenceDate: visibleStart, scheduleStart: visibleStart, scheduleEnd: visibleEnd }];
}

function groupScheduleTasks(tasks, mode) {
  const groups = new Map();
  tasks.forEach((task) => {
    const project = getProject(task.projectId);
    const group = (() => {
      if (mode === "owner") {
        const owners = ownerIdList(task);
        return { key: `owner:${owners.join("-") || "unassigned"}`, label: ownerNames(owners) };
      }
      if (mode === "category") return { key: `category:${task.category || "none"}`, label: categoryLabel(TASK_CATEGORIES, task.category) };
      return { key: project?.id || "unfiled", label: project?.name || "未归档任务", projectId: project?.id || "" };
    })();
    if (!groups.has(group.key)) groups.set(group.key, { ...group, tasks: [] });
    groups.get(group.key).tasks.push(task);
  });
  return Array.from(groups.values())
    .map((group) => ({ ...group, tasks: group.tasks.sort(taskScheduleSort) }))
    .sort((a, b) => scheduleGroupOrder(a) - scheduleGroupOrder(b) || taskSort(a.tasks[0], b.tasks[0]) || a.label.localeCompare(b.label));
}

function scheduleGroupOrder(group) {
  if (!group.projectId) return 999999;
  return getProject(group.projectId)?.order ?? 999999;
}

function scheduleSummary(tasks, range) {
  const dueToday = tasks.filter((task) => isTaskDueOnDate(task, today())).length;
  const p1 = tasks.filter((task) => task.priority === "P1").length;
  const owners = new Set(tasks.flatMap((task) => ownerIdList(task))).size;
  return [
    ["排期范围", `${range} 天`],
    ["已排任务", tasks.length],
    ["今天到期", dueToday],
    ["P1", p1],
    ["涉及人员", owners || "未分配"]
  ].map(([title, body]) => `<article class="resource-card"><div class="card-row"><strong>${escapeHtml(title)}</strong><span class="badge">${escapeHtml(body)}</span></div></article>`).join("");
}

function scheduleDateRangeLabel(task) {
  if (task.startDate && task.due && task.startDate !== task.due) return `${task.startDate} 至 ${task.due}`;
  return task.due || task.startDate || "";
}

function scheduleSummaryMetrics(tasks, range) {
  const dueToday = tasks.filter((task) => isTaskDueOnDate(task, today())).length;
  const p1 = tasks.filter((task) => task.priority === "P1").length;
  const owners = new Set(tasks.flatMap((task) => ownerIdList(task))).size;
  return [
    ["范围", `${range} 天`],
    ["已排", tasks.length],
    ["今天", dueToday],
    ["P1", p1],
    ["人员", owners || "未分配"]
  ].map(([label, value]) => `<span><strong>${escapeHtml(value)}</strong>${escapeHtml(label)}</span>`).join("");
}

function renderWeek() {
  const key = weekKey(new Date());
  const week = state.weeklyReviews.find((item) => item.week === key) || {};
  $("#weekTitle").textContent = `${key} 周计划 / 复盘`;
  $("#weekFocus").value = week.focus || "";
  $("#weekDone").value = week.done || "";
  $("#weekBlocked").value = week.blocked || "";
  $("#weekNext").value = week.next || "";
  renderWeekAutoReview();
  const signals = buildWeekSignals();
  $("#weekSignals").innerHTML = signals.length ? signals.map((item) => `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(item.title)}</strong><span class="badge ${item.kind}">${escapeHtml(item.badge)}</span></div>
      <p>${escapeHtml(item.body)}</p>
    </article>
  `).join("") : empty("本周节奏平稳");
}

function renderWeekAutoReview() {
  const data = buildWeekAutoReview();
  $("#weekAutoReview").innerHTML = `
    <article class="auto-review-card">
      <div class="card-row">
        <strong>自动数据复盘</strong>
        <button class="mini-button" id="useAutoReviewDraftBtn" type="button">填入草稿</button>
      </div>
      <div class="review-stats">
        <span><strong>${data.completed.length}</strong>本周完成</span>
        <span><strong>${data.dueThisWeek.length}</strong>本周排期</span>
        <span><strong>${data.dueToday.length}</strong>今天到期</span>
        <span><strong>${data.overdue.length}</strong>已逾期</span>
      </div>
      <p>${escapeHtml(data.summary)}</p>
    </article>
  `;
  $("#useAutoReviewDraftBtn")?.addEventListener("click", applyWeekAutoReviewDraft);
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
  const dueTasks = state.tasks.filter((task) => taskOccursOnDate(task, date)).sort(taskScheduleSort);
  const rows = [
    ...plans.map((plan) => {
      const time = plan.end ? `${plan.start}-${plan.end}` : plan.start;
      return `<article class="time-row"><span class="time-label">${escapeHtml(time)}</span><div><strong>${escapeHtml(plan.title)}</strong></div><button class="mini-button" data-edit-plan="${plan.id}" type="button">编辑</button></article>`;
    }),
    ...dueTasks.map((task) => `<article class="time-row"><span class="time-label">${escapeHtml(taskTimeLabel(task, date))}</span><div><strong>${escapeHtml(compactTaskTitle(task.title))}</strong><div class="meta-line"><span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>${task.repeat && task.repeat !== "none" ? `<span class="badge">重复</span>` : ""}</div></div><button class="mini-button" data-edit-task="${task.id}" type="button">编辑</button></article>`)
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
  const url = item.url ? normalizeUrl(item.url) : "";
  return `
    <article class="resource-card">
      <div class="card-row"><strong>${escapeHtml(item.title)}</strong><span class="badge">${categoryLabel(RESOURCE_CATEGORIES, item.category)}</span></div>
      <p>${escapeHtml(item.fileName || (url ? "外部链接入口" : "无文件名"))}</p>
      <div class="meta-line">
        ${project ? `<span>${escapeHtml(project.name)}</span>` : ""}
        ${task ? `<span>${escapeHtml(task.title)}</span>` : ""}
      </div>
      ${url ? `<a class="resource-link" href="${escapeAttr(url)}" target="_blank" rel="noreferrer">打开资料入口</a>` : ""}
      <p>${escapeHtml(item.note || "未填写说明")}</p>
      ${item.textPreview ? `<details><summary>文本预览</summary><p>${escapeHtml(item.textPreview.slice(0, 400))}</p></details>` : ""}
    </article>
  `;
}

function renderTemplates() {
  const templates = state.documentTemplates || DOCUMENT_TEMPLATES;
  const formats = [...new Set(templates.map((template) => template.format || "Other"))];
  const categories = [...new Set(templates.map((template) => template.category || "template"))];
  renderTabs("#templateFilters", [
    ["all", "全部"],
    ...formats.map((format) => [`format:${format}`, format]),
    ...categories.map((category) => [`category:${category}`, categoryLabel(RESOURCE_CATEGORIES, category)])
  ], state.ui.templateFilter || "all", (id) => {
    state.ui.templateFilter = id;
    persist();
    renderTemplates();
  });
  const currentFilter = state.ui.templateFilter || "all";
  const visible = templates.filter((template) => {
    if (currentFilter === "all") return true;
    if (currentFilter.startsWith("format:")) return template.format === currentFilter.replace("format:", "");
    if (currentFilter.startsWith("category:")) return (template.category || "template") === currentFilter.replace("category:", "");
    return true;
  });
  $("#templateGrid").innerHTML = visible.length ? visible.map((template) => `
    <article class="project-card">
      <div class="card-row"><h3>${escapeHtml(template.title)}</h3><span class="badge">${escapeHtml(template.format)}</span></div>
      <div class="meta-line"><span>${escapeHtml(categoryLabel(RESOURCE_CATEGORIES, template.category || "template"))}</span></div>
      <p>${escapeHtml(template.desc)}</p>
      <div class="project-task-list">
        ${template.sections.map((section) => `<div class="mini-task"><span>${escapeHtml(section)}</span><span class="badge">模块</span></div>`).join("")}
      </div>
      <div class="split-actions">
        <button class="primary-button" data-apply-template="${template.id}" type="button">存入资料库</button>
        <button class="mini-button" data-edit-template="${template.id}" type="button">编辑</button>
        <button class="danger-button mini-danger" data-delete-template="${template.id}" type="button">删除</button>
      </div>
    </article>
  `).join("") : empty("当前分类下没有模板");
  $$("#templateGrid [data-apply-template]").forEach((button) => button.addEventListener("click", () => applyTemplate(button.dataset.applyTemplate)));
  $$("#templateGrid [data-edit-template]").forEach((button) => button.addEventListener("click", () => openTemplateDialog(getTemplate(button.dataset.editTemplate))));
  $$("#templateGrid [data-delete-template]").forEach((button) => button.addEventListener("click", () => deleteTemplate(button.dataset.deleteTemplate)));
}

function renderLinks() {
  const links = [...state.links].sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.name.localeCompare(b.name));
  if (!links.length) {
    $("#linkGrid").innerHTML = empty("还没有常用网站");
    return;
  }
  const categories = [...new Set([...(state.linkCategories || []), ...links.map((link) => link.category || "常用")])];
  $("#linkGrid").innerHTML = categories.map((category) => {
    const groupLinks = links.filter((link) => (link.category || "常用") === category);
    if (!groupLinks.length) return "";
    return `
      <section class="link-group" data-link-category="${escapeAttr(category)}">
        <div class="link-group-head">
          <h3>${escapeHtml(category)}</h3>
          <span class="badge">${groupLinks.length} 个</span>
        </div>
        <div class="link-grid">
          ${groupLinks.map((link) => `
    <article class="link-card clickable-link-card draggable-link" draggable="true" data-link-id="${escapeAttr(link.id)}" data-open-link="${escapeAttr(link.id)}" role="link" tabindex="0">
      <div class="link-card-top">
        <span class="link-icon">${escapeHtml(link.icon || inferredLinkIcon(link))}</span>
        <div>
          <div class="card-row"><a href="${escapeAttr(normalizeUrl(link.url))}" target="_blank" rel="noreferrer">${escapeHtml(link.name)}</a><span class="badge">${escapeHtml(link.category || "常用")}</span></div>
          <p>${escapeHtml(link.url)}</p>
        </div>
      </div>
      <div class="split-actions">
        <a class="mini-button link-open-button" href="${escapeAttr(normalizeUrl(link.url))}" target="_blank" rel="noreferrer">打开</a>
        <button class="mini-button" data-edit-link="${link.id}" type="button">编辑</button>
      </div>
    </article>
          `).join("")}
        </div>
      </section>
    `;
  }).join("");
  $$("#linkGrid [data-edit-link]").forEach((button) => button.addEventListener("click", () => openLinkDialog(getLink(button.dataset.editLink))));
  $$("#linkGrid [data-open-link]").forEach((card) => {
    const open = () => {
      const link = getLink(card.dataset.openLink);
      if (link) window.open(normalizeUrl(link.url), "_blank", "noreferrer");
    };
    card.addEventListener("click", (event) => {
      if (event.target.closest("button, a")) return;
      open();
    });
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open();
    });
  });
  setupLinkDragSort();
}

function inferredLinkIcon(link = {}) {
  const text = `${link.name || ""} ${link.category || ""} ${link.url || ""}`.toLowerCase();
  if (/doc|文档|docs|飞书|notion/.test(text)) return "文";
  if (/sheet|excel|表格|xlsx/.test(text)) return "表";
  if (/data|数据|报表|bi/.test(text)) return "数";
  if (/ai|gpt|模型/.test(text)) return "AI";
  if (/design|figma|设计/.test(text)) return "设";
  if (/course|课程|学习/.test(text)) return "课";
  return (link.name || "站").slice(0, 1).toUpperCase();
}

function setupLinkDragSort() {
  let draggedId = "";
  $$("#linkGrid [data-link-id]").forEach((card) => {
    card.addEventListener("dragstart", (event) => {
      if (event.target.closest("button, a")) {
        event.preventDefault();
        return;
      }
      draggedId = card.dataset.linkId;
      card.classList.add("is-dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedId);
    });
    card.addEventListener("dragend", () => {
      draggedId = "";
      card.classList.remove("is-dragging");
      $$("#linkGrid .drag-over").forEach((item) => item.classList.remove("drag-over"));
    });
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (!draggedId || draggedId === card.dataset.linkId) return;
      card.classList.add("drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("drag-over");
      const sourceId = event.dataTransfer.getData("text/plain") || draggedId;
      const targetId = card.dataset.linkId;
      if (!sourceId || sourceId === targetId) return;
      const source = getLink(sourceId);
      const target = getLink(targetId);
      if (source && target) source.category = target.category || "常用";
      reorderLinks(sourceId, targetId);
    });
  });
}

function reorderLinks(sourceId, targetId) {
  const ordered = [...state.links].sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.name.localeCompare(b.name));
  const from = ordered.findIndex((item) => item.id === sourceId);
  const to = ordered.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0) return;
  const [moved] = ordered.splice(from, 1);
  ordered.splice(to, 0, moved);
  const orderMap = new Map(ordered.map((item, index) => [item.id, (index + 1) * 10]));
  state.links = state.links.map((link) => ({ ...link, order: orderMap.get(link.id) ?? link.order }));
  persistAndRender();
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
  renderOwnerPicker("#taskOwnerPicker", "#taskOwner", ownerIdList(task));
  $("#taskStatus").value = task.status || "todo";
  $("#taskStartDate").value = task.startDate || "";
  $("#taskDue").value = task.due || "";
  $("#taskStartTime").value = task.startTime || "";
  $("#taskEndTime").value = task.endTime || "";
  $("#taskRepeat").value = task.repeat || "none";
  $("#taskNext").value = task.next || "";
  $("#taskTags").value = (task.tags || []).join("、");
  refreshTaskTagSelect();
  renderTaskDialogTags();
  $("#taskProgressLog").value = "";
  taskProgressDraftImages = [];
  taskNoteDraftImages = normalizeTaskImages(task.noteImages || []);
  renderTaskImagePasteZones();
  renderTaskProgressHistory(task.progressLogs || []);
  $("#taskNote").value = task.note || "";
  $("#deleteTaskBtn").style.visibility = isEdit ? "visible" : "hidden";
  $("#taskDialog").showModal();
}

function saveTask(event) {
  event.preventDefault();
  const id = $("#taskId").value || makeId("task");
  const old = getTask(id);
  const selectedOwnerIds = selectedOwnerIdsFromPicker("#taskOwnerPicker");
  const projectId = $("#taskProject").value === "__new_project__" ? "" : $("#taskProject").value;
  const newProgressLog = $("#taskProgressLog").value.trim();
  const progressLogs = [...(old?.progressLogs || [])];
  if (newProgressLog || taskProgressDraftImages.length) {
    progressLogs.unshift({
      id: makeId("log"),
      date: today(),
      text: newProgressLog || "补充了进度图片",
      images: taskProgressDraftImages
    });
  }
  const dateRange = normalizeTaskDateRange($("#taskStartDate").value, $("#taskDue").value);
  const task = {
    id,
    title: $("#taskTitle").value.trim(),
    category: $("#taskCategory").value,
    projectId,
    ownerId: selectedOwnerIds[0] || "",
    ownerIds: selectedOwnerIds,
    status: $("#taskStatus").value,
    priority: $("#taskPriority").value,
    startDate: dateRange.startDate,
    due: dateRange.due,
    startTime: $("#taskStartTime").value,
    endTime: $("#taskEndTime").value,
    repeat: $("#taskRepeat").value,
    next: $("#taskNext").value.trim(),
    tags: parseTags($("#taskTags").value),
    progressLogs,
    note: $("#taskNote").value.trim(),
    noteImages: taskNoteDraftImages,
    archived: old?.archived || false,
    isFocus: old?.isFocus || false,
    order: old?.order ?? nextOrder(),
    createdAt: old?.createdAt || today(),
    updatedAt: today()
  };
  syncTaskTagCatalog(task.tags);
  state.tasks = old ? state.tasks.map((item) => item.id === id ? task : item) : [task, ...state.tasks];
  persistAndRender();
  $("#taskDialog").close();
}

function normalizeTaskDateRange(startDate, due) {
  if (startDate && due && startDate > due) return { startDate: due, due: startDate };
  return { startDate, due };
}

function renderTaskProgressHistory(logs = []) {
  const root = $("#taskProgressHistory");
  if (!root) return;
  root.innerHTML = logs.length ? `
    <div class="progress-history-head">历史进度记录</div>
    ${logs.slice(0, 8).map((log) => `
      <article class="progress-log">
        <span>${escapeHtml(log.date || "")}</span>
        <p>${escapeHtml(log.text || "")}</p>
        ${imageStripTemplate(log.images || [])}
      </article>
    `).join("")}
  ` : `<div class="empty-inline">还没有进度记录</div>`;
}

function renderTaskImagePasteZones() {
  const progressRoot = $("#taskProgressImages");
  const noteRoot = $("#taskNoteImages");
  if (progressRoot) progressRoot.innerHTML = imageThumbsTemplate(taskProgressDraftImages, "progress");
  if (noteRoot) noteRoot.innerHTML = imageThumbsTemplate(taskNoteDraftImages, "note");
  $$("[data-remove-draft-image]").forEach((button) => {
    button.addEventListener("click", () => removeDraftImage(button.dataset.removeDraftImage, button.dataset.imageKind));
  });
}

function imageStripTemplate(images = [], kind = "") {
  const safeImages = normalizeTaskImages(images);
  if (!safeImages.length) return "";
  return `<div class="image-strip">${imageThumbsTemplate(safeImages, kind)}</div>`;
}

function imageThumbsTemplate(images = [], kind = "") {
  return normalizeTaskImages(images).map((image) => `
    <span class="image-thumb">
      <img src="${escapeAttr(image.dataUrl)}" data-open-image="${escapeAttr(image.dataUrl)}" alt="${escapeAttr(image.name || "任务图片")}">
      ${kind ? `<button data-remove-draft-image="${escapeAttr(image.id)}" data-image-kind="${escapeAttr(kind)}" type="button" aria-label="删除图片">×</button>` : ""}
    </span>
  `).join("");
}

function openImagePreview(dataUrl) {
  if (!dataUrl) return;
  $("#imagePreview").src = dataUrl;
  $("#imagePreviewDialog").showModal();
}

function normalizeTaskImages(images = []) {
  return Array.isArray(images) ? images.filter((image) => image && image.dataUrl).map((image) => ({
    id: image.id || makeId("img"),
    name: image.name || "粘贴图片",
    dataUrl: image.dataUrl
  })) : [];
}

function removeDraftImage(id, kind) {
  if (kind === "progress") taskProgressDraftImages = taskProgressDraftImages.filter((image) => image.id !== id);
  if (kind === "note") taskNoteDraftImages = taskNoteDraftImages.filter((image) => image.id !== id);
  renderTaskImagePasteZones();
}

function setupImagePasteZone(zone, kind) {
  if (!zone) return;
  zone.addEventListener("paste", async (event) => {
    const items = Array.from(event.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter(Boolean);
    if (!imageFiles.length) return;
    event.preventDefault();
    for (const file of imageFiles.slice(0, 4)) {
      const dataUrl = await imageFileToCompressedDataUrl(file);
      const image = { id: makeId("img"), name: file.name || "粘贴图片", dataUrl };
      if (kind === "progress") taskProgressDraftImages = [...taskProgressDraftImages, image].slice(0, 8);
      if (kind === "note") taskNoteDraftImages = [...taskNoteDraftImages, image].slice(0, 8);
    }
    renderTaskImagePasteZones();
  });
}

function imageFileToCompressedDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxSide = 1200;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      image.onerror = () => resolve(reader.result);
      image.src = reader.result;
    };
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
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
  renderOwnerPicker("#projectOwnerPicker", "#projectOwner", ownerIdList(project));
  $("#projectStartDate").value = project.startDate || "";
  $("#projectEndDate").value = project.endDate || "";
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
  const selectedOwnerIds = selectedOwnerIdsFromPicker("#projectOwnerPicker");
  const project = {
    id,
    name: $("#projectName").value.trim(),
    category: $("#projectCategory").value,
    status: $("#projectStatus").value,
    progress: clamp(Number($("#projectProgress").value || 0), 0, 100),
    ownerId: selectedOwnerIds[0] || "",
    ownerIds: selectedOwnerIds,
    startDate: $("#projectStartDate").value,
    endDate: $("#projectEndDate").value,
    goal: $("#projectGoal").value.trim(),
    next: $("#projectNext").value.trim(),
    risk: $("#projectRisk").value.trim(),
    order: old?.order ?? nextProjectOrder(),
    updatedAt: today()
  };
  state.projects = old ? state.projects.map((item) => item.id === id ? project : item) : [project, ...state.projects];
  persistAndRender();
  $("#projectDialog").close();
}

function deleteCurrentProject() {
  const id = $("#projectId").value;
  if (!id) return;
  const project = getProject(id);
  const linkedTasks = state.tasks.filter((task) => task.projectId === id);
  if (!window.confirm(`确定删除“${project?.name || "这个项目"}”吗？`)) return;
  const shouldDeleteTasks = linkedTasks.length
    ? window.confirm(`这个项目下有 ${linkedTasks.length} 个任务。\n\n点击“确定”：项目和任务一起删除。\n点击“取消”：只删除项目，任务放回未归档。`)
    : false;
  state.projects = state.projects.filter((project) => project.id !== id);
  if (linkedTasks.length && shouldDeleteTasks) {
    const taskIds = linkedTasks.map((task) => task.id);
    state.tasks = state.tasks.filter((task) => !taskIds.includes(task.id));
    state.plans = state.plans.map((plan) => taskIds.includes(plan.taskId) ? { ...plan, taskId: "" } : plan);
  } else {
    state.tasks = state.tasks.map((task) => task.projectId === id ? { ...task, projectId: "", updatedAt: today() } : task);
  }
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
  refreshLinkCategorySelect();
  $("#linkId").value = link.id || "";
  $("#linkName").value = link.name || "";
  $("#linkUrl").value = link.url || "";
  $("#linkIcon").value = link.icon || "";
  $("#linkCategory").value = link.category || state.linkCategories[0] || "常用";
  $("#linkDialog").showModal();
}

function saveLink(event) {
  event.preventDefault();
  const id = $("#linkId").value || makeId("link");
  const old = getLink(id);
  const link = {
    id,
    name: $("#linkName").value.trim(),
    url: $("#linkUrl").value.trim(),
    icon: $("#linkIcon").value.trim(),
    category: $("#linkCategory").value || "常用",
    order: old?.order ?? nextLinkOrder()
  };
  state.links = old ? state.links.map((item) => item.id === id ? link : item) : [link, ...state.links];
  persistAndRender();
  $("#linkDialog").close();
}

function refreshLinkCategorySelect() {
  const categories = state.linkCategories?.length ? state.linkCategories : DEFAULT_LINK_CATEGORIES;
  fillSelect($("#linkCategory"), categories.map((category) => ({ id: category, label: category })));
}

function addLinkCategory() {
  const name = window.prompt("输入新的网站分类名称");
  const category = String(name || "").trim();
  if (!category) return;
  if (!state.linkCategories.includes(category)) {
    state.linkCategories.push(category);
    persist();
  }
  refreshLinkCategorySelect();
  $("#linkCategory").value = category;
}

function deleteLinkCategory() {
  const category = $("#linkCategory").value;
  if (!category) return;
  if (state.linkCategories.length <= 1) {
    window.alert("至少保留一个分类。");
    return;
  }
  if (!window.confirm(`确定删除分类“${category}”吗？使用这个分类的网站会改为“常用”。`)) return;
  state.linkCategories = state.linkCategories.filter((item) => item !== category);
  const fallback = state.linkCategories[0] || "常用";
  state.links = state.links.map((link) => link.category === category ? { ...link, category: fallback } : link);
  persistAndRender();
  refreshLinkCategorySelect();
  $("#linkCategory").value = fallback;
}

function openTemplateDialog(template = {}) {
  const isEdit = Boolean(template.id);
  $("#templateDialogTitle").textContent = isEdit ? "编辑模板" : "添加模板";
  $("#templateId").value = template.id || "";
  $("#templateTitle").value = template.title || "";
  $("#templateFormat").value = template.format || "Word";
  $("#templateCategory").value = template.category || "template";
  $("#templateDesc").value = template.desc || "";
  $("#templateSections").value = (template.sections || []).join("\n");
  $("#templateContent").value = template.content || "";
  $("#deleteTemplateBtn").style.visibility = isEdit ? "visible" : "hidden";
  $("#templateDialog").showModal();
}

function saveTemplate(event) {
  event.preventDefault();
  const id = $("#templateId").value || makeId("template");
  const old = getTemplate(id);
  const template = {
    id,
    title: $("#templateTitle").value.trim(),
    format: $("#templateFormat").value,
    category: $("#templateCategory").value,
    desc: $("#templateDesc").value.trim(),
    sections: $("#templateSections").value.split("\n").map((line) => line.trim()).filter(Boolean),
    content: $("#templateContent").value.trim(),
    updatedAt: today()
  };
  if (!template.sections.length) template.sections = ["说明", "结构", "使用方式"];
  state.documentTemplates = old
    ? state.documentTemplates.map((item) => item.id === id ? template : item)
    : [template, ...state.documentTemplates];
  persistAndRender();
  $("#templateDialog").close();
}

function deleteCurrentTemplate() {
  const id = $("#templateId").value;
  if (!id) return;
  deleteTemplate(id, false);
  $("#templateDialog").close();
}

function deleteTemplate(id, ask = true) {
  const template = getTemplate(id);
  if (!template) return;
  if (ask && !window.confirm(`确定删除模板“${template.title}”吗？`)) return;
  state.documentTemplates = state.documentTemplates.filter((item) => item.id !== id);
  persistAndRender();
}

function refreshTaskTagSelect() {
  const tags = state.taskTags?.length ? state.taskTags : DEFAULT_TASK_TAGS;
  fillSelect($("#taskTagSelect"), tags.map((tag) => ({ id: tag, label: tag })));
}

function getDialogTags() {
  return parseTags($("#taskTags").value);
}

function setDialogTags(tags) {
  $("#taskTags").value = parseTags(tags.join("、")).join("、");
  renderTaskDialogTags();
}

function renderTaskDialogTags() {
  const root = $("#taskSelectedTags");
  if (!root) return;
  const tags = getDialogTags();
  root.innerHTML = tags.length ? tags.map((tag) => `
    <button class="tag-chip" data-remove-task-tag="${escapeAttr(tag)}" type="button">${escapeHtml(tag)} <span>×</span></button>
  `).join("") : `<span class="empty-inline">还没有选择标签</span>`;
  $$("#taskSelectedTags [data-remove-task-tag]").forEach((button) => {
    button.addEventListener("click", () => {
      setDialogTags(getDialogTags().filter((tag) => tag !== button.dataset.removeTaskTag));
    });
  });
}

function addSelectedTaskTagToDialog() {
  const tag = $("#taskTagSelect").value;
  if (!tag) return;
  setDialogTags([...getDialogTags(), tag]);
}

function createTaskTag() {
  const name = window.prompt("输入新标签名称");
  const tag = String(name || "").trim();
  if (!tag) return;
  syncTaskTagCatalog([tag]);
  persist();
  refreshTaskTagSelect();
  $("#taskTagSelect").value = tag;
  addSelectedTaskTagToDialog();
}

function deleteTaskTag() {
  const tag = $("#taskTagSelect").value;
  if (!tag) return;
  if (state.taskTags.length <= 1) {
    window.alert("至少保留一个标签。");
    return;
  }
  if (!window.confirm(`确定删除标签“${tag}”吗？已有任务里的这个标签也会一起移除。`)) return;
  state.taskTags = state.taskTags.filter((item) => item !== tag);
  state.tasks = state.tasks.map((task) => ({ ...task, tags: (task.tags || []).filter((item) => item !== tag) }));
  setDialogTags(getDialogTags().filter((item) => item !== tag));
  persistAndRender();
  refreshTaskTagSelect();
}

function syncTaskTagCatalog(tags) {
  const set = new Set([...(state.taskTags || DEFAULT_TASK_TAGS), ...tags.filter(Boolean)]);
  state.taskTags = [...set];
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
    ownerIds: [],
    status: "todo",
    priority: "P2",
    due: "",
    startTime: "",
    endTime: "",
    repeat: "none",
    next: "",
    note: "",
    tags: [],
    archived: false,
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
    ownerIds: [],
    status: "todo",
    priority: "P2",
    due: "",
    startTime: "",
    endTime: "",
    repeat: "none",
    next: "",
    note: text,
    tags: [],
    archived: false,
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

function editInboxItem(id) {
  const item = state.inbox.find((entry) => entry.id === id);
  if (!item) return;
  const nextText = window.prompt("编辑收件箱内容", item.text);
  if (nextText === null) return;
  const text = nextText.trim();
  if (!text) return;
  state.inbox = state.inbox.map((entry) => entry.id === id ? { ...entry, text, date: today() } : entry);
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
    ownerIds: [],
    status: "todo",
    priority: item.type === "followup" ? "P2" : "P3",
    due: extractDueDate(item.text),
    startTime: "",
    endTime: "",
    repeat: "none",
    next: "",
    note: `来自收件箱：${item.text}`,
    tags: [],
    archived: false,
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
    url: "",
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
  const url = $("#resourceUrl").value.trim();
  const title = $("#resourceTitle").value.trim() || url;
  if (!title) return;
  state.resources.unshift({
    id: makeId("res"),
    title,
    url,
    category: $("#resourceCategory").value,
    projectId: $("#resourceProject").value,
    taskId: $("#resourceTask").value,
    fileName: "",
    note: $("#resourceNote").value.trim(),
    textPreview: "",
    createdAt: today()
  });
  $("#resourceTitle").value = "";
  $("#resourceUrl").value = "";
  $("#resourceNote").value = "";
  $("#resourceProject").value = "";
  $("#resourceTask").value = "";
  persistAndRender();
}

function readImportFile(event) {
  const file = event.target.files?.[0];
  handleImportFile(file);
}

function handleImportFile(file) {
  if (!file) return;
  currentImportKind = "text";
  currentImportRows = [];
  currentImportFileName = file.name;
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
  if (["png", "jpg", "jpeg", "webp"].includes(extension) || file.type.startsWith("image/")) {
    readScheduleImage(file);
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

function setupFileDrop(dropZone, onFile) {
  if (!dropZone) return;
  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      dropZone.classList.add("is-dragging");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (eventName === "dragleave" && dropZone.contains(event.relatedTarget)) return;
      dropZone.classList.remove("is-dragging");
    });
  });
  dropZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    onFile(file);
  });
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
        const headers = rows[0] || [];
        const textRows = rows
          .map((row, index) => {
            const cells = row.map((cell) => String(cell ?? "").trim()).filter(Boolean);
            const text = cells.join(" | ");
            if (text) structuredRows.push({ sheetName, rowIndex: index + 1, cells, values: row.map((cell) => cell ?? ""), headers, text });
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

function readScheduleImage(file) {
  currentImportKind = "schedule-image";
  currentImportRows = [];
  if (!$("#importRequirement").value.trim()) {
    $("#importRequirement").value = "从日程截图中提取日程，生成任务标题、日期、开始时间、结束时间、参与人和提醒";
  }
  $("#importResult").innerHTML = empty("正在识别日程截图，首次使用可能需要等待 OCR 组件加载...");
  if (!window.Tesseract) {
    $("#importResult").innerHTML = empty("OCR 组件还没有加载完成。请确认网络可访问后刷新页面再试，或先把截图文字手动粘贴进来。");
    return;
  }
  window.Tesseract.recognize(file, "chi_sim+eng", {
    logger: (message) => {
      if (message.status === "recognizing text") {
        const percent = Math.round((message.progress || 0) * 100);
        $("#importResult").innerHTML = empty(`正在识别日程截图：${percent}%`);
      }
    }
  }).then(({ data }) => {
    setImportedText(data.text || "", file.name, "schedule-image");
    $("#importResult").innerHTML = empty("已识别截图文字。请先在左侧校对日期、时间和标题，再点“生成总结”。不明确的日期不会自动同步。");
  }).catch(() => {
    $("#importResult").innerHTML = empty("截图识别失败。可以换一张更清晰的截图，或把日程文字复制到文本框。");
  });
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
  const timelineItems = currentImportAnalysis.timelineTasks || [];
  const createButtonLabel = timelineItems.length ? `${currentImportKind === "schedule-image" ? "校对无误后同步" : "同步"} ${timelineItems.length} 条到任务和日历` : "行动项转任务";
  $("#importResult").innerHTML = `
    <section class="summary-block"><div class="card-row"><strong>整理结果</strong><span class="badge">${escapeHtml(currentImportAnalysis.fileName)}</span></div><p>${escapeHtml(currentImportAnalysis.requirement || "按摘要、行动项、风险和结论整理。")}</p></section>
    ${summaryBlock("摘要", currentImportAnalysis.summary)}
    ${timelineItems.length ? summaryBlock("可同步时间线", timelineItems.slice(0, 10).map(formatTimelinePreview)) : ""}
    ${summaryBlock("行动项", currentImportAnalysis.actions)}
    ${summaryBlock("风险 / 卡点", currentImportAnalysis.risks)}
    ${summaryBlock("决策 / 结论", currentImportAnalysis.decisions)}
    <div class="split-actions"><button class="primary-button" id="createImportTasksBtn" type="button">${escapeHtml(createButtonLabel)}</button><button class="secondary-button" id="saveImportSummaryBtn" type="button">保存记录</button></div>
  `;
  $("#createImportTasksBtn").addEventListener("click", createTasksFromImport);
  $("#saveImportSummaryBtn").addEventListener("click", saveImportSummary);
}

function buildImportAnalysis(text, requirement) {
  if (currentImportKind === "schedule-image") {
    return buildScheduleImageAnalysis(text, requirement);
  }
  if (currentImportKind === "excel" && currentImportRows.length) {
    return buildTableImportAnalysis(currentImportRows, text, requirement);
  }
  const jsonTimeline = parseTimelineJson(text, requirement);
  if (jsonTimeline) return jsonTimeline;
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
    fileName: currentImportFileName || $("#importFile").files?.[0]?.name || "粘贴文本",
    requirement,
    summary,
    actions: actions.length ? actions : summary.slice(0, 3).map((item) => `跟进：${item}`),
    risks,
    decisions,
    createdAt: today()
  };
}

function buildScheduleImageAnalysis(text, requirement) {
  const clean = normalizeText(text);
  const items = extractScheduleItems(clean);
  const summary = items.length ? [
    `从日程截图中识别出 ${items.length} 条日期较明确的日程。`,
    "截图 OCR 结果已按保守规则处理：日期或时间不明确的内容不会自动同步。"
  ] : [
    "已识别截图文字，但没有抓到足够明确的日期或时间。",
    "建议在左侧校对 OCR 文字，或把日程文字复制出来再生成。"
  ];
  return {
    id: makeId("doc"),
    fileName: currentImportFileName || $("#importFile").files?.[0]?.name || "日程截图",
    requirement,
    summary,
    actions: items.length ? items.slice(0, 10).map(formatTimelinePreview) : pickLines(clean, ACTION_KEYWORDS).slice(0, 8),
    risks: [
      "截图识别只能作为草稿：日期、星期和时间请同步前人工确认。",
      ...(items.length ? [] : ["未识别到明确日期/时间，建议检查截图清晰度。"])
    ],
    decisions: items.length ? [`${items.length} 条日期较明确的日程可同步到任务和日历。`] : [],
    timelineTasks: items,
    timelineProjects: [],
    timelineUndated: [],
    createdAt: today()
  };
}

function extractScheduleItems(text) {
  const lines = String(text || "")
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 2);
  const items = [];
  let contextDate = "";
  lines.forEach((line) => {
    const parsedDate = parseScheduleDate(line);
    if (parsedDate) contextDate = parsedDate;
    const time = parseScheduleTime(line);
    const hasScheduleWords = /会议|周会|日程|提醒|面试|沟通|同步|评审|复盘|提交|截止|验收|培训|回顾|拜访|直播|排期|交付/.test(line);
    if (parsedDate && !time.start && !hasScheduleWords) return;
    if (!time.start && !parsedDate && !hasScheduleWords) return;
    const due = parsedDate || contextDate;
    if (!due) return;
    const title = cleanScheduleTitle(line);
    if (!title || title.length < 2) return;
    items.push({
      id: makeId("shot"),
      projectName: "日程截图导入",
      itemName: title,
      title,
      due,
      startTime: time.start,
      endTime: time.end,
      repeat: "none",
      priority: due === today() ? "P1" : "P2",
      status: "todo",
      ownerName: "",
      language: "",
      next: title,
      note: `来自日程截图：${currentImportFileName || ""}`
    });
  });
  return dedupeScheduleItems(items).slice(0, 30);
}

function parseScheduleDate(line) {
  const text = String(line || "");
  if (/今天|今日/.test(text)) return today();
  if (/明天|明日/.test(text)) return todayOffset(1);
  if (/后天/.test(text)) return todayOffset(2);
  const iso = text.match(/(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (iso) return normalizeDateParts(iso[1], iso[2], iso[3]);
  const md = text.match(/(\d{1,2})\s*[月/.-]\s*(\d{1,2})\s*(?:日|号)?/);
  if (md) return normalizeDateParts(new Date().getFullYear(), md[1], md[2]);
  const weekday = text.match(/周([一二三四五六日天])|星期([一二三四五六日天])/);
  if (weekday) return dateForWeekday(weekday[1] || weekday[2]);
  return "";
}

function parseScheduleTime(line) {
  const match = String(line || "").match(/([01]?\d|2[0-3])[:：]([0-5]\d)(?:\s*[-~—至到]\s*([01]?\d|2[0-3])[:：]([0-5]\d))?/);
  if (!match) return { start: "", end: "" };
  const start = `${String(match[1]).padStart(2, "0")}:${match[2]}`;
  const end = match[3] ? `${String(match[3]).padStart(2, "0")}:${match[4]}` : "";
  return { start, end };
}

function cleanScheduleTitle(line) {
  return String(line || "")
    .replace(/(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})\s*(?:日|号)?/g, "")
    .replace(/(\d{1,2})\s*[月/.-]\s*(\d{1,2})\s*(?:日|号)?/g, "")
    .replace(/今天|今日|明天|明日|后天|周[一二三四五六日天]|星期[一二三四五六日天]/g, "")
    .replace(/([01]?\d|2[0-3])[:：]([0-5]\d)(?:\s*[-~—至到]\s*([01]?\d|2[0-3])[:：]([0-5]\d))?/g, "")
    .replace(/会议邀请|提醒|日程/g, "")
    .replace(/[|｜·•,，。;；]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90) || "未命名日程";
}

function dedupeScheduleItems(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.due}|${item.startTime}|${item.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
  const timeline = extractTimelineFromRows(rows, requirement, topic);
  if (timeline.tasks.length) {
    return buildTimelineAnalysis(timeline, requirement);
  }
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
    fileName: currentImportFileName || $("#importFile").files?.[0]?.name || "Excel 表格",
    requirement,
    summary: summary.length ? summary : genericSummary,
    actions: actions.length ? actions : selectedRows.slice(0, 3).map((item) => `跟进：${formatTableRow(item.row)}`),
    risks,
    decisions: decisions.length ? decisions : genericSummary.slice(0, 3),
    createdAt: today()
  };
}

function buildTimelineAnalysis(timeline, requirement) {
  const dates = timeline.tasks.flatMap((task) => [task.startDate, task.due]).filter(Boolean).sort();
  const firstDate = dates[0];
  const lastDate = dates[dates.length - 1];
  const topicLabel = timeline.topicLabel || extractMainRequirementLabel(requirement) || "当前要求";
  const summary = [
    `识别到横向时间线表，已抽出 ${timeline.tasks.length} 条带日期任务，涉及 ${timeline.projects.length} 个项目。`,
    `筛选主题：${topicLabel}。`,
    firstDate && lastDate ? `时间范围：${firstDate} 到 ${lastDate}。` : "",
    timeline.undated.length ? `${timeline.undated.length} 条相关项目暂无明确日期，已保留为项目线索，不会同步到日历。` : ""
  ].filter(Boolean);

  const actions = timeline.tasks
    .filter((task) => task.due >= today() || task.priority === "P1")
    .slice(0, 10)
    .map(formatTimelinePreview);
  const risks = timeline.undated
    .filter((item) => /未开启|暂无|待聊|不确定|需求/.test(`${item.status} ${item.projectName}`))
    .slice(0, 6)
    .map((item) => `${item.projectName}｜${item.itemName || "未命名事项"}｜${item.status || "未标注状态"}`);
  const decisions = timeline.projects
    .slice(0, 8)
    .map((project) => `${project.name}：${project.taskCount} 条可同步日历任务${project.ownerName ? `｜${project.ownerName}` : ""}`);

  return {
    id: makeId("doc"),
    fileName: currentImportFileName || $("#importFile").files?.[0]?.name || timeline.sourceName || "时间线导入",
    requirement,
    summary,
    actions: actions.length ? actions : timeline.tasks.slice(0, 8).map(formatTimelinePreview),
    risks,
    decisions,
    timelineTasks: timeline.tasks,
    timelineProjects: timeline.projects,
    timelineUndated: timeline.undated,
    createdAt: today()
  };
}

function extractTimelineFromRows(rows, requirement, topic = detectRequirementTopic(requirement)) {
  const sheetGroups = groupBy(rows, (row) => row.sheetName || "Sheet1");
  const tasks = [];
  const projectMap = new Map();
  const undated = [];
  const topicLabel = topic.language?.label || extractMainRequirementLabel(requirement);

  Object.values(sheetGroups).forEach((sheetRows) => {
    const orderedRows = [...sheetRows].sort((a, b) => a.rowIndex - b.rowIndex);
    const headerRow = findTimelineHeaderRow(orderedRows);
    if (!headerRow) return;
    const headers = getRowValues(headerRow);
    const columns = getTimelineColumns(headers);
    if (!columns.dateColumns.length) return;
    let currentProject = "";

    orderedRows
      .filter((row) => row.rowIndex > headerRow.rowIndex)
      .forEach((row) => {
        const values = getRowValues(row);
        const projectCell = cleanCell(values[columns.project]);
        if (projectCell) currentProject = projectCell;
        const projectName = firstLine(currentProject) || "未归档项目";
        const language = cleanCell(values[columns.language]);
        if (topic.language && columns.hasLanguageColumn && !language) return;
        const itemName = cleanCell(values[columns.item]) || "未命名事项";
        const ownerName = cleanCell(values[columns.owner]);
        const statusText = cleanCell(values[columns.status]);
        const rowScope = `${projectName} ${language} ${itemName} ${row.text || ""}`;
        if (!isRowInRequirementScope(rowScope, language, topic)) return;

        const project = ensureTimelineProject(projectMap, projectName, ownerName, statusText, currentProject);
        let hasDatedTask = false;
        columns.dateColumns.forEach(({ index, date }) => {
          const content = normalizeTimelineTaskText(values[index]);
          if (!content) return;
          hasDatedTask = true;
          const priority = inferTimelinePriority(content);
          const status = inferTimelineStatus(statusText, date);
          const entry = {
            id: `timeline-${row.sheetName || "sheet"}-${row.rowIndex}-${index}`,
            due: date,
            startDate: date,
            projectName,
            itemName,
            ownerName,
            language,
            status,
            priority,
            title: buildTimelineTaskTitle(itemName, content),
            next: content.slice(0, 160),
            note: `来自时间线导入：${row.sheetName || "Sheet"} 第 ${row.rowIndex} 行；项目：${projectName}${ownerName ? `；负责人：${ownerName}` : ""}`,
            sourceRow: row.rowIndex,
            sourceColumn: index + 1
          };
          tasks.push(entry);
          project.taskCount += 1;
        });

        if (!hasDatedTask) {
          undated.push({ projectName, itemName, ownerName, status: statusText, sourceRow: row.rowIndex });
        }
      });
  });

  tasks.sort((a, b) => a.due.localeCompare(b.due) || a.projectName.localeCompare(b.projectName) || a.sourceRow - b.sourceRow);
  return {
    topicLabel,
    projects: [...projectMap.values()].sort((a, b) => b.taskCount - a.taskCount || a.name.localeCompare(b.name)),
    tasks,
    undated
  };
}

function findTimelineHeaderRow(rows) {
  return rows.find((row) => {
    const rawValues = getRowValues(row);
    const values = rawValues.map((value) => cleanCell(value));
    const hasProject = values.some((value) => /事项分类|项目|分类/.test(value));
    const hasLanguage = values.some((value) => /语种|语言/.test(value));
    const dateCount = rawValues.filter((value) => parseTimelineDate(value)).length;
    return hasProject && hasLanguage && dateCount >= 2;
  }) || rows.find((row) => getRowValues(row).filter((value) => parseTimelineDate(value)).length >= 3);
}

function getTimelineColumns(headers) {
  const languageIndex = findColumn(headers, [/语种/, /语言/], -1);
  return {
    project: findColumn(headers, [/事项分类/, /项目/, /分类/], 0),
    language: languageIndex >= 0 ? languageIndex : 1,
    hasLanguageColumn: languageIndex >= 0,
    owner: findColumn(headers, [/owner/i, /负责人/, /相关方/], 2),
    item: findColumn(headers, [/具体事项/, /拆解/, /^事项$/, /任务/], 3),
    status: findColumn(headers, [/状态/, /进度/], 4),
    dateColumns: headers
      .map((header, index) => ({ index, date: parseTimelineDate(header) }))
      .filter((item) => item.date)
  };
}

function parseTimelineDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return formatDate(value);
  if (typeof value === "number" && value > 30000) {
    const date = new Date(Date.UTC(1899, 11, 30));
    date.setUTCDate(date.getUTCDate() + Math.floor(value));
    return date.toISOString().slice(0, 10);
  }
  const text = cleanCell(value);
  if (!text) return "";
  let match = text.match(/(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (match) return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
  match = text.match(/(\d{1,2})月(\d{1,2})日?/);
  if (match) return `${new Date().getFullYear()}-${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}`;
  return "";
}

function isRowInRequirementScope(rowScope, language, topic) {
  if (!topic.language) return true;
  const languageText = cleanCell(language);
  const hasTargetLanguage = topic.language.terms.some((term) => containsTerm(languageText, term));
  if (languageText) return hasTargetLanguage;
  return topic.language.terms.some((term) => containsTerm(rowScope, term));
}

function ensureTimelineProject(projectMap, name, ownerName, statusText, note) {
  if (!projectMap.has(name)) {
    projectMap.set(name, {
      name,
      ownerName: ownerName || "",
      status: inferProjectStatus(statusText),
      note: note || name,
      taskCount: 0
    });
  }
  const project = projectMap.get(name);
  if (!project.ownerName && ownerName) project.ownerName = ownerName;
  if (!project.status || project.status === "todo") project.status = inferProjectStatus(statusText);
  return project;
}

function inferTimelinePriority(text) {
  return /🚩|下班前|deadline|ddl|截止|交付|提交/.test(String(text || "")) ? "P1" : "P2";
}

function inferTimelineStatus(statusText, due) {
  const text = cleanCell(statusText);
  if (/完成/.test(text)) return "done";
  if (/暂停|暂缓|暂无|需求暂无/.test(text)) return "paused";
  if (/等待|反馈/.test(text)) return "waiting";
  if (due && due < today()) return "done";
  return "todo";
}

function inferProjectStatus(statusText) {
  const text = cleanCell(statusText);
  if (/完成/.test(text)) return "done";
  if (/暂停|暂缓|暂无|需求暂无/.test(text)) return "paused";
  if (/等待|反馈/.test(text)) return "waiting";
  if (/进行/.test(text)) return "active";
  return "active";
}

function buildTimelineTaskTitle(itemName, content) {
  const item = itemName && itemName !== "/" ? itemName : "时间线任务";
  const cleanContent = normalizeTimelineTaskText(content).replace(/🚩/g, "").trim();
  return `${item}：${cleanContent}`.slice(0, 90);
}

function normalizeTimelineTaskText(value) {
  return cleanCell(value).split(/\n+/).map((part) => part.trim()).filter(Boolean).join(" / ");
}

function formatTimelinePreview(task) {
  const owner = task.ownerName ? `｜${task.ownerName}` : "";
  const dateLabel = task.startDate && task.startDate !== task.due ? `${task.startDate} 至 ${task.due}` : task.due;
  return `${dateLabel}｜${task.projectName}｜${task.itemName}${owner}｜${task.next || task.title}`;
}

function parseTimelineJson(text, requirement) {
  const clean = String(text || "").trim();
  if (!clean.startsWith("{")) return null;
  try {
    const data = JSON.parse(clean);
    if (!Array.isArray(data.tasks) || !data.tasks.some((task) => task.date || task.due)) return null;
    const tasks = data.tasks.map((task, index) => ({
      id: task.id || `json-${index}`,
      due: task.due || task.date,
      startDate: task.startDate || task.start || task.date || "",
      projectName: task.projectName || task.project || "未归档项目",
      itemName: task.itemName || task.item || "时间线任务",
      ownerName: task.ownerName || task.owner || "",
      language: task.language || data.topic || "",
      status: normalizeImportedTimelineStatus(task.status, task.due || task.date),
      priority: task.priority || inferTimelinePriority(task.task || task.title || ""),
      title: task.title || buildTimelineTaskTitle(task.item || task.itemName || "时间线任务", task.task || task.next || ""),
      next: task.next || task.task || task.title || "",
      note: task.note || `来自 JSON 时间线导入`,
      sourceRow: task.sourceRow || index + 1,
      sourceColumn: task.sourceColumn || ""
    })).filter((task) => task.due);
    const projects = buildTimelineProjectsFromTasks(tasks, data.projects || []);
    return buildTimelineAnalysis({
      sourceName: data.sourceFile || "JSON 时间线",
      topicLabel: data.topic || extractMainRequirementLabel(requirement),
      projects,
      tasks,
      undated: data.projectNotesWithoutDates || []
    }, requirement);
  } catch {
    return null;
  }
}

function normalizeImportedTimelineStatus(status, due) {
  const text = cleanCell(status);
  if (["todo", "doing", "waiting", "done", "paused"].includes(text)) {
    if (due && due < today() && text !== "paused") return "done";
    return text;
  }
  return inferTimelineStatus(text, due);
}

function buildTimelineProjectsFromTasks(tasks, sourceProjects = []) {
  const map = new Map();
  sourceProjects.forEach((project) => {
    const name = project.name || project.projectName;
    if (!name) return;
    map.set(name, {
      name,
      ownerName: Array.isArray(project.owners) ? project.owners.join("、") : (project.ownerName || ""),
      status: project.status || "active",
      note: Array.isArray(project.notes) ? project.notes.join("\n") : (project.note || name),
      taskCount: 0
    });
  });
  tasks.forEach((task) => {
    const project = ensureTimelineProject(map, task.projectName, task.ownerName, task.status, task.projectName);
    project.taskCount += 1;
  });
  return [...map.values()];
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
  if (currentImportAnalysis.timelineTasks?.length) {
    createTimelineTasksFromImport();
    return;
  }
  const projectId = $("#importProject").value;
  const priority = $("#importPriority").value || "P2";
  const startDate = $("#importStartDate").value;
  const dueDate = $("#importDueDate").value;
  const importDateRange = normalizeTaskDateRange(startDate, dueDate);
  const tasks = currentImportAnalysis.actions.map((action) => ({
    id: makeId("task"),
    title: cleanTaskTitle(action).slice(0, 90),
    category: "work",
    projectId,
    ownerId: "",
    ownerIds: [],
    status: "todo",
    priority,
    startDate: importDateRange.startDate,
    due: importDateRange.due || extractDueDate(action),
    startTime: "",
    endTime: "",
    repeat: "none",
    next: action.slice(0, 120),
    progressLogs: [],
    note: `来自导入：${currentImportAnalysis.fileName}`,
    tags: parseTags("导入"),
    archived: false,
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

function createTimelineTasksFromImport() {
  const selectedProjectId = $("#importProject").value;
  const entries = currentImportAnalysis.timelineTasks || [];
  const createdProjectIds = new Map();
  let createdTasks = 0;
  let skippedTasks = 0;
  let createdPlans = 0;

  entries.forEach((entry, index) => {
    const ownerId = ensureImportedOwner(entry.ownerName);
    const projectId = selectedProjectId || ensureImportedProject(entry, ownerId, createdProjectIds);
    const title = (entry.title || buildTimelineTaskTitle(entry.itemName, entry.next)).slice(0, 90);
    const dateRange = normalizeTaskDateRange(entry.startDate || entry.date || "", entry.due || entry.date || "");
    const alreadyExists = state.tasks.some((task) => task.projectId === projectId && task.due === entry.due && task.title === title);
    if (alreadyExists) {
      skippedTasks += 1;
      return;
    }
    const task = {
      id: makeId("task"),
      title,
      category: "work",
      projectId,
      ownerId,
      ownerIds: ownerId ? [ownerId] : [],
      status: entry.status || "todo",
      priority: entry.priority || $("#importPriority").value || "P2",
      startDate: dateRange.startDate,
      due: dateRange.due,
      startTime: entry.startTime || "",
      endTime: entry.endTime || "",
      repeat: entry.repeat || "none",
      next: entry.next || title,
      progressLogs: [],
      note: `${entry.note || ""}\n导入文件：${currentImportAnalysis.fileName}`.trim(),
      tags: parseTags(`${entry.language || ""} 时间线 ${entry.projectName || ""}`),
      archived: false,
      isFocus: entry.priority === "P1" && entry.due >= today(),
      order: nextOrder() + index * 10,
      createdAt: today(),
      updatedAt: today()
    };
    state.tasks.unshift(task);
    createdTasks += 1;

    if (entry.due < today() && !state.plans.some((plan) => plan.taskId === task.id || (plan.date === entry.due && plan.title === title))) {
      state.plans.unshift({
        id: makeId("plan"),
        date: entry.due,
        start: "",
        end: "",
        title,
        taskId: task.id
      });
      createdPlans += 1;
    }
  });

  saveImportSummary(false);
  persistAndRender();
  $("#importResult").insertAdjacentHTML("afterbegin", `<div class="empty-state">已同步 ${createdTasks} 条任务到项目和日历${createdPlans ? `，并补充 ${createdPlans} 条历史日历记录` : ""}${skippedTasks ? `；跳过 ${skippedTasks} 条重复任务` : ""}</div>`);
}

function ensureImportedProject(entry, ownerId, createdProjectIds) {
  const projectName = entry.projectName || "未归档项目";
  const existing = state.projects.find((project) => project.name === projectName);
  if (existing) return existing.id;
  if (createdProjectIds.has(projectName)) return createdProjectIds.get(projectName);
  const id = makeId("project");
  state.projects.unshift({
    id,
    name: projectName,
    category: "internal",
    status: inferProjectStatus(entry.status),
    progress: 0,
    ownerId,
    ownerIds: ownerId ? [ownerId] : [],
    startDate: entry.due || "",
    endDate: "",
    goal: `来自时间线导入：${currentImportAnalysis.fileName}`,
    next: entry.next || entry.title || "",
    risk: "",
    order: nextProjectOrder(),
    updatedAt: today()
  });
  createdProjectIds.set(projectName, id);
  return id;
}

function ensureImportedOwner(ownerName) {
  const names = cleanCell(ownerName).split(/[,，、/]/).map((name) => name.trim()).filter(Boolean);
  if (!names.length) return "";
  const firstName = names[0];
  names.forEach((name) => {
    if (state.people.some((person) => person.name === name)) return;
    state.people.unshift({
      id: makeId("person"),
      name,
      role: name.includes("实习生") ? "实习生" : "协作人员",
      scope: "来自时间线导入",
      note: `由 ${currentImportAnalysis.fileName} 自动识别`
    });
  });
  return state.people.find((person) => person.name === firstName)?.id || "";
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
  const template = getTemplate(id);
  if (!template) return;
  state.resources.unshift({
    id: makeId("res"),
    title: template.title,
    url: "",
    category: template.category,
    projectId: "",
    taskId: "",
    fileName: `${template.title}.${template.format === "Excel" ? "xlsx" : "docx"}`,
    note: template.desc,
    textPreview: template.content,
    createdAt: today()
  });
  persistAndRender();
  switchView("library");
  $("#resourceGrid").insertAdjacentHTML("afterbegin", `<div class="empty-state">已把“${escapeHtml(template.title)}”存入资料库，可在文本预览里查看结构。</div>`);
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

function reorderVisibleTasks(sourceId, targetId, container, visibleTasks) {
  const allowed = new Set(visibleTasks.map((task) => task.id));
  const orderedIds = Array.from(container.querySelectorAll("[data-task-item-id]"))
    .map((item) => item.dataset.taskItemId)
    .filter((id) => allowed.has(id));
  const from = orderedIds.indexOf(sourceId);
  const to = orderedIds.indexOf(targetId);
  if (from < 0 || to < 0) return;
  orderedIds.splice(to, 0, orderedIds.splice(from, 1)[0]);
  applyVisibleTaskOrder(orderedIds);
}

function applyVisibleTaskOrder(orderedIds) {
  state.tasks = state.tasks.map((task) => {
    const index = orderedIds.indexOf(task.id);
    return index >= 0 ? { ...task, order: (index + 1) * 10, updatedAt: today() } : task;
  });
  persistAndRender();
}

function moveTaskWithinList(id, direction, container, visibleTasks) {
  const allowed = new Set(visibleTasks.map((task) => task.id));
  const domIds = container ? Array.from(container.querySelectorAll("[data-task-item-id]"))
    .map((item) => item.dataset.taskItemId)
    .filter((taskId) => allowed.has(taskId)) : [];
  const orderedIds = domIds.length ? domIds : [...visibleTasks].sort(taskSort).map((task) => task.id);
  const from = orderedIds.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= orderedIds.length) return;
  orderedIds.splice(to, 0, orderedIds.splice(from, 1)[0]);
  applyVisibleTaskOrder(orderedIds);
}

function pinTask(id, visibleTasks) {
  const ordered = [...visibleTasks].sort(taskSort).filter(isActionableTask);
  const task = ordered.find((item) => item.id === id);
  if (!task) return;
  const minOrder = Math.min(...ordered.map((item) => item.order ?? nextOrder()));
  state.tasks = state.tasks.map((item) => item.id === id ? { ...item, order: minOrder - 10, updatedAt: today() } : item);
  persistAndRender();
}

function autoRankTasks() {
  const ranked = state.tasks
    .filter(isActionableTask)
    .sort((a, b) => priorityWeight(a.priority) - priorityWeight(b.priority) || (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31"));
  ranked.forEach((task, index) => {
    task.order = (index + 1) * 10;
    task.isFocus = index < 3;
  });
  persistAndRender();
}

function parseTags(value) {
  return [...new Set(String(value || "").split(/[#、,，;；\s]+/).map((tag) => tag.trim()).filter(Boolean))].slice(0, 8);
}

function compactTaskTitle(title) {
  const text = String(title || "").trim();
  const parts = text.split(/[：:]/);
  if (parts.length >= 2 && parts[0].length <= 28) return text;
  return text.length > 46 ? `${text.slice(0, 44)}...` : text;
}

function scheduleTaskLabel(title) {
  const text = String(title || "").trim();
  return text.length > 9 ? `${text.slice(0, 8)}...` : text;
}

function formatScheduleDateHeader(dateString) {
  const date = new Date(dateString + "T00:00:00");
  const weekday = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][date.getDay()];
  return `<strong>${formatShortDate(dateString)}</strong><small>${weekday}</small>`;
}

function scheduleDurationLabel(tasks) {
  const dates = tasks.map((task) => task.due).filter(Boolean).sort();
  if (!dates.length) return "未排期";
  const start = new Date(dates[0] + "T00:00:00");
  const end = new Date(dates[dates.length - 1] + "T00:00:00");
  const days = Math.max(1, Math.round((end - start) / 86400000) + 1);
  return `${tasks.length} 项 · 工期 ${days} 天`;
}

function projectProgress(project) {
  const tasks = state.tasks.filter((task) => task.projectId === project.id && !task.archived);
  return tasks.length ? projectTaskProgress(tasks) : clamp(Number(project.progress || 0), 0, 100);
}

function projectTaskProgress(tasks) {
  const active = tasks.filter((task) => !task.archived);
  if (!active.length) return 0;
  const done = active.filter((task) => task.status === "done").length;
  return Math.round((done / active.length) * 100);
}

function selectedTaskIds() {
  return $$("#taskPriorityBoard [data-select-task]:checked").map((input) => input.dataset.selectTask);
}

function renderBulkScopeSelect() {
  const options = [
    { id: "visible", label: "当前筛选" },
    { id: "unfiled", label: "未归档任务" },
    ...TASK_CATEGORIES.map((category) => ({ id: `category:${category.id}`, label: `分类：${category.label}` })),
    ...PROJECT_CATEGORIES.map((category) => ({ id: `projectCategory:${category.id}`, label: `项目类：${category.label}` })),
    ...STATUS.map((status) => ({ id: `status:${status.id}`, label: `状态：${status.label}` })),
    ...state.projects.map((project) => ({ id: `project:${project.id}`, label: `项目：${project.name}` }))
  ];
  fillSelect($("#bulkScopeSelect"), options);
}

function selectVisibleTasks() {
  if (!state.ui.taskBatchMode) {
    state.ui.taskBatchMode = true;
    renderTasks();
  }
  const boxes = $$("#taskPriorityBoard [data-select-task]");
  const shouldCheck = boxes.some((box) => !box.checked);
  boxes.forEach((box) => {
    box.checked = shouldCheck;
  });
  $("#selectVisibleTasksBtn").textContent = shouldCheck ? "取消全选" : "全选当前";
}

function toggleTaskBatchMode() {
  state.ui.taskBatchMode = !state.ui.taskBatchMode;
  persist();
  renderTasks();
}

function archiveSelectedTasks() {
  const ids = selectedTaskIds();
  if (!ids.length) return;
  archiveTasks(ids);
}

function deleteSelectedTasks() {
  const ids = selectedTaskIds();
  if (!ids.length) return;
  if (!window.confirm(`确定删除 ${ids.length} 个任务吗？这个操作不能撤销。`)) return;
  state.tasks = state.tasks.filter((task) => !ids.includes(task.id));
  state.plans = state.plans.map((plan) => ids.includes(plan.taskId) ? { ...plan, taskId: "" } : plan);
  persistAndRender();
}

function archiveScopeTasks() {
  const ids = scopedTaskIds();
  if (!ids.length) return;
  archiveTasks(ids);
}

function deleteScopeTasks() {
  const ids = scopedTaskIds();
  if (!ids.length) return;
  if (!window.confirm(`确定删除这个范围内的 ${ids.length} 个任务吗？这个操作不能撤销。`)) return;
  state.tasks = state.tasks.filter((task) => !ids.includes(task.id));
  state.plans = state.plans.map((plan) => ids.includes(plan.taskId) ? { ...plan, taskId: "" } : plan);
  persistAndRender();
}

function selectTaskGroup(groupId) {
  if (!state.ui.taskBatchMode) {
    state.ui.taskBatchMode = true;
    persist();
    renderTasks();
  }
  const ids = groupTaskIds(groupId);
  if (!ids.length) return;
  const boxes = $$("#taskPriorityBoard [data-select-task]");
  const shouldCheck = ids.some((id) => !boxes.some((box) => box.dataset.selectTask === id && box.checked));
  boxes.forEach((box) => {
    if (ids.includes(box.dataset.selectTask)) box.checked = shouldCheck;
  });
}

function archiveTaskGroup(groupId) {
  const ids = groupTaskIds(groupId);
  if (!ids.length) return;
  archiveTasks(ids);
}

function deleteTaskGroup(groupId) {
  const ids = groupTaskIds(groupId);
  if (!ids.length) return;
  const label = groupId === "unfiled" ? "未归档任务" : getProject(groupId)?.name || "本组任务";
  if (!window.confirm(`确定删除“${label}”里的 ${ids.length} 个任务吗？这个操作不能撤销。`)) return;
  state.tasks = state.tasks.filter((task) => !ids.includes(task.id));
  state.plans = state.plans.map((plan) => ids.includes(plan.taskId) ? { ...plan, taskId: "" } : plan);
  persistAndRender();
}

function groupTaskIds(groupId) {
  return state.tasks
    .filter((task) => !task.archived && (groupId === "unfiled" ? !task.projectId : task.projectId === groupId))
    .map((task) => task.id);
}

function scopedTaskIds() {
  const scope = $("#bulkScopeSelect").value || "visible";
  if (scope === "visible") return filterTasks(state.tasks, state.ui.taskFilter).map((task) => task.id);
  if (scope === "unfiled") return groupTaskIds("unfiled");
  const [kind, value] = scope.split(":");
  return state.tasks.filter((task) => {
    if (task.archived) return false;
    if (kind === "category") return task.category === value;
    if (kind === "projectCategory") return getProject(task.projectId)?.category === value;
    if (kind === "status") return task.status === value;
    if (kind === "project") return task.projectId === value;
    return false;
  }).map((task) => task.id);
}

function archiveOverdueTasks() {
  const ids = state.tasks.filter((task) => isOverdue(task)).map((task) => task.id);
  if (!ids.length) return;
  archiveTasks(ids);
}

function archiveTasks(ids) {
  state.tasks = state.tasks.map((task) => ids.includes(task.id) ? { ...task, archived: true, updatedAt: today() } : task);
  persistAndRender();
}

function shiftMonth(amount) {
  selectedMonth.setMonth(selectedMonth.getMonth() + amount);
  renderCalendar();
}

function refreshSelects() {
  const projectOptions = [{ id: "", label: "不关联项目" }, ...state.projects.map((project) => ({ id: project.id, label: project.name }))];
  const taskOptions = [{ id: "", label: "不关联任务" }, ...state.tasks.filter(isOpenTask).map((task) => ({ id: task.id, label: task.title }))];
  fillSelect($("#taskProject"), [{ id: "", label: "未归档" }, { id: "__new_project__", label: "+ 新建项目" }, ...state.projects.map((project) => ({ id: project.id, label: project.name }))]);
  fillSelect($("#importProject"), [{ id: "", label: "未归档" }, ...state.projects.map((project) => ({ id: project.id, label: project.name }))]);
  fillSelect($("#resourceProject"), projectOptions);
  fillSelect($("#resourceTask"), taskOptions);
  fillSelect($("#planTask"), taskOptions);
}

function fillSelect(select, items) {
  if (!select) return;
  select.innerHTML = items.map((item) => `<option value="${escapeAttr(item.id)}">${escapeHtml(item.label)}</option>`).join("");
}

function selectedValues(select) {
  return Array.from(select?.selectedOptions || []).map((option) => option.value).filter(Boolean);
}

function setMultiSelectValues(select, values = []) {
  if (!select) return;
  const picked = new Set(values.filter(Boolean));
  Array.from(select.options).forEach((option) => {
    option.selected = picked.has(option.value);
  });
}

function renderOwnerPicker(rootSelector, inputSelector, selectedIds = []) {
  const root = $(rootSelector);
  const input = $(inputSelector);
  if (!root) return;
  const picked = new Set(selectedIds.filter(Boolean));
  if (input) input.value = [...picked].join(",");
  const peopleButtons = state.people.length ? state.people.map((person) => `
    <button class="owner-option ${picked.has(person.id) ? "active" : ""}" data-owner-toggle="${escapeAttr(person.id)}" type="button" aria-pressed="${picked.has(person.id) ? "true" : "false"}">
      <span>${escapeHtml(person.name)}</span>
      ${person.role ? `<small>${escapeHtml(person.role)}</small>` : ""}
    </button>
  `).join("") : `<span class="empty-inline">还没有负责人</span>`;
  root.innerHTML = `${peopleButtons}<button class="owner-option owner-add" data-owner-add type="button">+ 新增负责人</button>`;
  root.querySelectorAll("[data-owner-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.toggle("active");
      button.setAttribute("aria-pressed", button.classList.contains("active") ? "true" : "false");
      if (input) input.value = selectedOwnerIdsFromPicker(rootSelector).join(",");
    });
  });
  root.querySelector("[data-owner-add]")?.addEventListener("click", () => addOwnerInline(rootSelector, inputSelector));
}

function selectedOwnerIdsFromPicker(rootSelector) {
  const root = $(rootSelector);
  if (!root) return [];
  return Array.from(root.querySelectorAll("[data-owner-toggle].active")).map((button) => button.dataset.ownerToggle).filter(Boolean);
}

function addOwnerInline(rootSelector, inputSelector) {
  const name = window.prompt("新增负责人姓名");
  if (!name || !name.trim()) return;
  const role = window.prompt("角色/身份，可留空，例如：实习生、同事、外部协作") || "";
  const person = {
    id: makeId("person"),
    name: name.trim(),
    role: role.trim(),
    scope: "",
    note: "",
    createdAt: today(),
    updatedAt: today()
  };
  state.people = [person, ...state.people];
  const selected = selectedOwnerIdsFromPicker(rootSelector);
  renderOwnerPicker(rootSelector, inputSelector, [...selected, person.id]);
  persist();
}

function quickCreateProjectFromTaskDialog() {
  const name = window.prompt("新建项目名称");
  if (!name || !name.trim()) {
    $("#taskProject").value = "";
    return;
  }
  const selectedOwnerIds = selectedOwnerIdsFromPicker("#taskOwnerPicker");
  const project = {
    id: makeId("project"),
    name: name.trim(),
    category: $("#taskCategory").value === "growth" ? "growth" : "internal",
    status: "active",
    progress: 0,
    ownerId: selectedOwnerIds[0] || "",
    ownerIds: selectedOwnerIds,
    startDate: $("#taskStartDate").value || today(),
    endDate: $("#taskDue").value || "",
    goal: "",
    next: "",
    risk: "",
    order: nextProjectOrder(),
    createdAt: today(),
    updatedAt: today()
  };
  state.projects = [project, ...state.projects];
  refreshSelects();
  $("#taskProject").value = project.id;
  persist();
}

function ownerIdList(item = {}) {
  if (Array.isArray(item.ownerIds)) return item.ownerIds.filter(Boolean);
  return item.ownerId ? [item.ownerId] : [];
}

function ownerNames(ownerIds = [], fallbackOwnerId = "") {
  const ids = ownerIds.length ? ownerIds : (fallbackOwnerId ? [fallbackOwnerId] : []);
  const names = ids.map((id) => getPerson(id)?.name).filter(Boolean);
  return names.length ? names.join("、") : "未分配";
}

function renderTabs(root, items, active, onClick) {
  $(root).innerHTML = items.map(([id, label]) => `<button class="tag-tab ${active === id ? "active" : ""}" data-tab="${escapeAttr(id)}" type="button">${escapeHtml(label)}</button>`).join("");
  $$(root + " [data-tab]").forEach((button) => button.addEventListener("click", () => onClick(button.dataset.tab)));
}

function filterTasks(tasks, filter) {
  if (filter === "archived") return tasks.filter((task) => task.archived);
  const visible = tasks.filter((task) => !task.archived);
  if (filter === "all") return visible.filter(isActionableTask);
  if (filter === "focus") return tasks.filter((task) => task.isFocus && isActionableTask(task));
  if (filter === "due") return visible.filter((task) => isActionableTask(task) && isTaskDueOnDate(task, today()));
  if (PRIORITIES.includes(filter)) return visible.filter((task) => task.priority === filter && isActionableTask(task));
  return visible.filter((task) => task.status === filter || task.category === filter || (task.tags || []).includes(filter));
}

function buildReminders() {
  const list = [];
  const currentDate = today();
  state.tasks.forEach((task) => {
    if (!isActionableTask(task)) return;
    const occurrence = nextOccurrenceDate(task, 3) || task.due;
    const days = daysUntil(occurrence);
    const project = getProject(task.projectId);
    const ownerLabel = ownerNames(task.ownerIds, task.ownerId);
    const base = {
      taskId: task.id,
      taskTitle: task.title,
      body: task.next || task.title,
      project: project?.name || "未归档",
      owner: ownerLabel,
      priority: task.priority || "P2",
      status: task.status || "todo",
      category: task.category || "work",
      categoryLabel: categoryLabel(TASK_CATEGORIES, task.category),
      tags: task.tags || [],
      days: days ?? 999,
      time: task.startTime ? taskTimeLabel(task) : ""
    };
    if (isOverdue(task)) list.push({ ...base, days: daysUntil(task.due) ?? -1, title: "已逾期", kind: "overdue" });
    else if (isTaskDueOnDate(task, currentDate)) list.push({ ...base, days: 0, title: "今天到期", kind: "due" });
    else if (days !== null && days > 0 && days <= 3) list.push({ ...base, title: `${days} 天内到期`, kind: "due" });
    else if (task.status === "waiting") list.push({ ...base, title: "待对方反馈", body: task.next || "需要跟进对方反馈", kind: "waiting" });
  });
  return list.sort(reminderSort);
}

function reminderSort(a, b) {
  return reminderUrgency(a) - reminderUrgency(b)
    || priorityWeight(a.priority) - priorityWeight(b.priority)
    || taskSort(getTask(a.taskId) || {}, getTask(b.taskId) || {});
}

function reminderUrgency(item) {
  if (item.kind === "overdue") return -10 + Math.max(item.days || -1, -30);
  if (item.kind === "due") return item.days ?? 9;
  if (item.kind === "waiting") return 20;
  return 99;
}

function buildNextActionAlerts() {
  return state.tasks
    .filter(isActionableTask)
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
  if (projectProgress(project) >= 100) return { kind: "done", label: "完成" };
  const tasks = state.tasks.filter((task) => task.projectId === project.id && isOpenTask(task));
  if (tasks.some((task) => isOverdue(task))) return { kind: "overdue", label: "有逾期" };
  if (tasks.some((task) => task.status === "delayed")) return { kind: "overdue", label: "有延期" };
  if (!project.next && tasks.some((task) => !task.next)) return { kind: "due", label: "缺下一步" };
  if (project.status === "waiting" || tasks.some((task) => task.status === "waiting")) return { kind: "waiting", label: "待对方反馈" };
  if (project.risk) return { kind: "due", label: "有风险" };
  if (daysSince(project.updatedAt) >= 7) return { kind: "waiting", label: "可能停滞" };
  return { kind: "done", label: "健康" };
}

function buildWeekSignals() {
  const open = state.tasks.filter(isActionableTask);
  const overdue = open.filter(isOverdue);
  const waiting = open.filter((task) => task.status === "waiting");
  const stale = open.filter((task) => task.status === "doing" && daysSince(task.updatedAt) >= 3);
  return [
    overdue.length ? { title: "延期事项", badge: `${overdue.length}`, kind: "overdue", body: overdue.map((task) => task.title).join("、") } : null,
    waiting.length ? { title: "待对方反馈", badge: `${waiting.length}`, kind: "waiting", body: waiting.map((task) => task.title).join("、") } : null,
    stale.length ? { title: "停滞任务", badge: `${stale.length}`, kind: "due", body: stale.map((task) => task.title).join("、") } : null
  ].filter(Boolean);
}

function buildWeekAutoReview() {
  const currentWeek = dateRangeFrom(today(), 7);
  const nextWeek = dateRangeFrom(todayOffset(7), 7);
  const completed = state.tasks.filter((task) => task.status === "done" && dateInRange(task.updatedAt, currentWeek[0], currentWeek[currentWeek.length - 1]));
  const open = state.tasks.filter(isActionableTask);
  const dueThisWeek = open.filter((task) => currentWeek.some((date) => taskOccursOnDate(task, date))).sort(taskSort);
  const dueNextWeek = open.filter((task) => nextWeek.some((date) => taskOccursOnDate(task, date))).sort(taskSort);
  const dueToday = todayDueTasks();
  const overdue = open.filter(isOverdue).sort(taskSort);
  const waiting = open.filter((task) => task.status === "waiting").sort(taskSort);
  const p1 = open.filter((task) => task.priority === "P1").length;
  const busiest = busiestProject(open);
  const summary = [
    `本周已完成 ${completed.length} 项，排期内还有 ${dueThisWeek.length} 项需要推进。`,
    dueToday.length ? `今天到期 ${dueToday.length} 项。` : "今天没有到期任务。",
    overdue.length ? `有 ${overdue.length} 项逾期，需要优先清理。` : "暂无逾期。",
    waiting.length ? `${waiting.length} 项待对方反馈。` : "暂无待对方反馈。",
    busiest ? `当前任务最多的项目是「${busiest.name}」，共 ${busiest.count} 项未完成。` : "",
    p1 ? `P1 未完成 ${p1} 项。` : ""
  ].filter(Boolean).join(" ");
  return { completed, dueThisWeek, dueNextWeek, dueToday, overdue, waiting, p1, busiest, summary };
}

function applyWeekAutoReviewDraft() {
  const data = buildWeekAutoReview();
  $("#weekFocus").value = data.dueThisWeek.slice(0, 3).map((task) => task.title).join("\n");
  $("#weekDone").value = data.completed.length ? data.completed.slice(0, 8).map((task) => task.title).join("\n") : "本周暂无已完成任务记录";
  $("#weekBlocked").value = [
    ...data.overdue.slice(0, 5).map((task) => `逾期：${task.title}`),
    ...data.waiting.slice(0, 5).map((task) => `待对方反馈：${task.title}`)
  ].join("\n") || "暂无明显卡点";
  $("#weekNext").value = data.dueNextWeek.slice(0, 5).map((task) => task.title).join("\n") || "下周暂无已排任务";
}

function dateRangeFrom(startDate, length) {
  return Array.from({ length }, (_, index) => {
    const date = new Date(startDate + "T00:00:00");
    date.setDate(date.getDate() + index);
    return formatDate(date);
  });
}

function dateInRange(dateString, start, end) {
  return Boolean(dateString && dateString >= start && dateString <= end);
}

function busiestProject(tasks) {
  const counts = new Map();
  tasks.forEach((task) => {
    const label = getProject(task.projectId)?.name || "未归档任务";
    counts.set(label, (counts.get(label) || 0) + 1);
  });
  const [name, count] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] || [];
  return name ? { name, count } : null;
}

function dayItems(date) {
  return [
    ...state.plans.filter((plan) => plan.date === date),
    ...state.tasks.filter((task) => taskOccursOnDate(task, date))
  ];
}

function todayDueTasks() {
  return state.tasks.filter((task) => isActionableTask(task) && isTaskDueOnDate(task, today()));
}

function taskSort(a, b) {
  return (a.order ?? 9999) - (b.order ?? 9999)
    || priorityWeight(a.priority) - priorityWeight(b.priority)
    || (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31");
}

function todayQueueSort(a, b) {
  return taskSort(a, b)
    || todayQueueWeight(a) - todayQueueWeight(b);
}

function todayQueueWeight(task) {
  if (isOverdue(task)) return 0;
  if (taskOccursOnDate(task, today())) return 1;
  const occurrence = nextOccurrenceDate(task, 7) || task.due;
  const days = daysUntil(occurrence);
  if (days !== null && days >= 0 && days <= 3) return 2;
  if (days !== null && days >= 0 && days <= 7) return 3;
  return 4;
}

function taskScheduleSort(a, b) {
  return (a.startTime || "99:99").localeCompare(b.startTime || "99:99") || taskSort(a, b);
}

function priorityWeight(priority) {
  return { P1: 0, P2: 1, P3: 2 }[priority] ?? 9;
}

function reminderWeight(kind) {
  return { overdue: 0, due: 1, waiting: 2, done: 3 }[kind] ?? 9;
}

function dueBadge(task) {
  if (task.archived) return `<span class="badge">已归档</span>`;
  if (task.status === "delayed") return `<span class="badge delayed">已延期</span>`;
  if (!task.due) return task.startDate ? `<span>${escapeHtml(task.startDate)} 开始</span>` : "";
  if (isOverdue(task)) return `<span class="badge overdue">已逾期</span>`;
  const occurrence = nextOccurrenceDate(task, 30) || task.due;
  const days = daysUntil(occurrence);
  if (days === 0) return `<span class="badge due">今天到期</span>`;
  if (days !== null && days <= 3) return `<span class="badge due">${days} 天后到期</span>`;
  if (task.startDate && task.startDate !== task.due) return `<span>${escapeHtml(task.startDate)} 至 ${escapeHtml(task.due)}</span>`;
  return `<span>${escapeHtml(occurrence)}${task.startTime ? ` ${escapeHtml(task.startTime)}` : ""}</span>`;
}

function taskTimeLabel(task, date = "") {
  if (task.startTime && task.endTime) return `${task.startTime}-${task.endTime}`;
  if (task.startTime) return task.startTime;
  const current = date || task.occurrenceDate || "";
  if (task.startDate && task.due && task.startDate !== task.due) {
    if (current && current < task.due) return "阶段";
    if (current === task.due) return "截止";
    return "阶段";
  }
  if (task.repeat && task.repeat !== "none") return "重复";
  return task.due ? "截止" : "阶段";
}

function taskOccursOnDate(task, date) {
  if (!isActionableTask(task)) return false;
  if (isTaskDueOnDate(task, date)) return true;
  if (task.repeat && task.repeat !== "none") return false;
  if (task.startDate && task.due) {
    const start = task.startDate <= task.due ? task.startDate : task.due;
    const end = task.startDate <= task.due ? task.due : task.startDate;
    return date >= start && date <= end;
  }
  return Boolean(task.startDate && task.startDate === date);
}

function isTaskDueOnDate(task, date) {
  if (!isActionableTask(task)) return false;
  const anchor = taskRepeatAnchor(task);
  if (!anchor) return false;
  if (!task.repeat || task.repeat === "none") return task.due === date;
  if (date < anchor) return false;
  if (anchor === date) return true;
  const start = new Date(anchor + "T00:00:00");
  const current = new Date(date + "T00:00:00");
  const diffDays = Math.round((current - start) / 86400000);
  if (task.repeat === "daily") return diffDays >= 0;
  if (task.repeat === "weekly") return diffDays >= 0 && diffDays % 7 === 0;
  if (task.repeat === "monthly") return current.getDate() === start.getDate();
  return false;
}

function nextOccurrenceDate(task, horizonDays = 14) {
  if (!taskRepeatAnchor(task) || !isActionableTask(task)) return "";
  for (let index = 0; index <= horizonDays; index += 1) {
    const date = todayOffset(index);
    if (isTaskDueOnDate(task, date)) return date;
  }
  return "";
}

function taskRepeatAnchor(task) {
  return task.due || task.startDate || "";
}

function isOverdue(task) {
  return Boolean(task.due && (!task.repeat || task.repeat === "none") && !task.archived && !["done", "delayed", "paused"].includes(task.status) && task.due < today());
}

function isOpenTask(task) {
  return !task.archived && !["done"].includes(task.status);
}

function isActionableTask(task) {
  return isOpenTask(task) && !["delayed", "paused"].includes(task.status);
}

function isNearTermTask(task) {
  if (!isActionableTask(task)) return false;
  if (task.priority === "P1" && !task.due) return true;
  const occurrence = nextOccurrenceDate(task, 7) || task.due;
  const days = daysUntil(occurrence);
  return days !== null && days >= 0 && days <= 7;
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

function nextProjectOrder() {
  return Math.max(0, ...state.projects.map((project) => project.order || 0)) + 10;
}

function nextLinkOrder() {
  return Math.max(0, ...state.links.map((link) => link.order || 0)) + 10;
}

function projectSort(a, b) {
  return (a.order ?? 9999) - (b.order ?? 9999)
    || a.category.localeCompare(b.category)
    || projectProgress(a) - projectProgress(b)
    || a.name.localeCompare(b.name);
}

function normalizeState(input) {
  const base = structuredClone(sampleState);
  const merged = { ...base, ...input };
  merged.meta = { updatedAt: "", cloudUpdatedAt: "", ...(input.meta || {}) };
  merged.ui = { ...base.ui, focusTaskId: "", ...(input.ui || {}) };
  merged.people = (merged.people || base.people).map((person) => ({ note: "", ...person }));
  merged.projects = (merged.projects || []).map((project) => ({
    category: "internal",
    ownerId: "",
    ownerIds: [],
    startDate: "",
    endDate: "",
    status: "active",
    progress: 0,
    goal: "",
    next: "",
    risk: "",
    order: 0,
    updatedAt: today(),
    ...project
  })).map((project, index) => ({
    ...project,
    category: ["client", "people"].includes(project.category) ? "internal" : project.category,
    ownerIds: ownerIdList(project),
    ownerId: ownerIdList(project)[0] || "",
    order: project.order || (index + 1) * 10
  }));
  merged.tasks = (merged.tasks || []).map((task, index) => ({
    category: task.category || "work",
    ownerId: task.ownerId || "",
    ownerIds: [],
    status: task.status || "todo",
    priority: task.priority || "P2",
    startDate: task.startDate || "",
    due: task.due || "",
    startTime: task.startTime || "",
    endTime: task.endTime || "",
    repeat: task.repeat || "none",
    next: task.next || "",
    note: task.note || "",
    noteImages: normalizeTaskImages(task.noteImages || []),
    progressLogs: (task.progressLogs || []).map((log) => ({ images: [], ...log, images: normalizeTaskImages(log.images || []) })),
    tags: task.tags || [],
    archived: Boolean(task.archived),
    isFocus: Boolean(task.isFocus),
    order: task.order ?? (index + 1) * 10,
    createdAt: task.createdAt || today(),
    updatedAt: task.updatedAt || today(),
    ...task
  })).map((task) => ({
    ...task,
    ownerIds: ownerIdList(task),
    ownerId: ownerIdList(task)[0] || "",
    tags: Array.isArray(task.tags) ? task.tags : parseTags(task.tags)
  }));
  merged.plans = (merged.plans || []).map((plan) => ({ date: plan.date || today(), end: "", taskId: "", ...plan }));
  merged.resources = (merged.resources || []).map((resource) => ({ projectId: "", taskId: "", url: "", ...resource }));
  merged.links = (merged.links || []).map((link, index) => ({ icon: "", order: (index + 1) * 10, ...link }));
  merged.documentTemplates = (merged.documentTemplates || DOCUMENT_TEMPLATES).map((template) => ({
    id: template.id || makeId("template"),
    title: template.title || "未命名模板",
    format: template.format || "Word",
    category: template.category || "template",
    desc: template.desc || "",
    sections: Array.isArray(template.sections) ? template.sections : parseTags(template.sections || ""),
    content: template.content || "",
    updatedAt: template.updatedAt || today()
  }));
  const linkCategorySet = new Set([...(input.linkCategories || DEFAULT_LINK_CATEGORIES), ...merged.links.map((link) => link.category).filter(Boolean)]);
  merged.linkCategories = [...linkCategorySet];
  const usedTaskTags = merged.tasks.flatMap((task) => task.tags || []);
  const templateTaskTags = WORK_TEMPLATES.flatMap((template) => template.tasks.flatMap((task) => parseTags(task.tags)));
  const taskTagSet = new Set([...(input.taskTags || DEFAULT_TASK_TAGS), ...templateTaskTags, ...usedTaskTags]);
  merged.taskTags = [...taskTagSet];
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
  if (!applyingCloudState) {
    state.meta = { ...(state.meta || {}), updatedAt: new Date().toISOString() };
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  setSyncStatus(cloudSyncReady ? "本地已保存" : "本地保存");
  scheduleCloudSave();
}

function persistAndRender() {
  persist();
  renderAll();
}

function hasSupabaseConfig() {
  const config = normalizeCloudConfig(activeSupabaseConfig);
  if (!config) return false;
  const values = [config.url, config.anonKey, config.syncKey];
  return values.every((value) => value && !SUPABASE_PLACEHOLDERS.has(value));
}

function normalizeCloudConfig(config) {
  if (!config) return null;
  return {
    url: String(config.url || "").trim(),
    anonKey: String(config.anonKey || "").trim(),
    syncKey: String(config.syncKey || "").trim()
  };
}

function loadCloudConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(CLOUD_CONFIG_KEY) || "null");
    return normalizeCloudConfig(saved) || normalizeCloudConfig(DEFAULT_SUPABASE_CONFIG);
  } catch (error) {
    return normalizeCloudConfig(DEFAULT_SUPABASE_CONFIG);
  }
}

function openCloudConfigDialog() {
  const config = normalizeCloudConfig(activeSupabaseConfig) || {};
  $("#cloudUrl").value = config.url || "";
  $("#cloudAnonKey").value = config.anonKey || "";
  $("#cloudSyncKey").value = config.syncKey || "";
  $("#cloudConfigDialog").showModal();
}

async function saveCloudConfig(event) {
  event.preventDefault();
  const config = normalizeCloudConfig({
    url: $("#cloudUrl").value,
    anonKey: $("#cloudAnonKey").value,
    syncKey: $("#cloudSyncKey").value
  });
  if (!config?.url || !config?.anonKey || !config?.syncKey) {
    window.alert("请把 Supabase Project URL、anon key 和同步口令都填完整。");
    return;
  }
  localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(config));
  activeSupabaseConfig = config;
  cloudClient = null;
  cloudSyncReady = false;
  $("#cloudConfigDialog").close();
  await initCloudSync();
  renderAll();
}

async function clearCloudConfig() {
  if (!window.confirm("只会清除当前浏览器里的云同步配置，不会删除你的工作台数据。继续吗？")) return;
  localStorage.removeItem(CLOUD_CONFIG_KEY);
  activeSupabaseConfig = normalizeCloudConfig(DEFAULT_SUPABASE_CONFIG);
  cloudClient = null;
  cloudSyncReady = false;
  setSyncStatus("本地保存");
  $("#cloudConfigDialog").close();
  await initCloudSync();
}

function setSyncStatus(text, isError = false) {
  const saved = $("#savedState");
  if (!saved) return;
  saved.textContent = text;
  saved.classList.toggle("is-error", isError);
}

async function initCloudSync() {
  if (!hasSupabaseConfig()) {
    cloudClient = null;
    cloudSyncReady = false;
    setSyncStatus("本地保存");
    return;
  }
  if (!window.supabase?.createClient) {
    setSyncStatus("云组件未加载", true);
    return;
  }
  const config = normalizeCloudConfig(activeSupabaseConfig);
  setSyncStatus("云端连接中");
  cloudClient = window.supabase.createClient(config.url, config.anonKey);
  cloudSyncReady = true;
  await pullCloudState({ silent: true });
}

function scheduleCloudSave() {
  if (!cloudSyncReady || applyingCloudState) return;
  window.clearTimeout(cloudSyncTimer);
  cloudSyncTimer = window.setTimeout(() => pushCloudState(false), 900);
}

async function pushCloudState(showToast = false) {
  if (!cloudSyncReady || !cloudClient) {
    if (showToast) window.alert("还没有配置云同步。请打开“数据 → 云同步设置”，填入 Supabase Project URL、anon key 和同步口令。");
    return;
  }
  const config = normalizeCloudConfig(activeSupabaseConfig);
  setSyncStatus("云端同步中");
  const { error } = await cloudClient.rpc("save_flowdesk_state", {
    p_sync_key: config.syncKey,
    p_payload: state
  });
  if (error) {
    setSyncStatus("云同步失败", true);
    if (showToast) window.alert(`云同步失败：${error.message}`);
    return;
  }
  state.meta = { ...(state.meta || {}), cloudUpdatedAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  setSyncStatus("云端已同步");
  if (showToast) window.alert("已经同步到云端。");
}

async function pullCloudState(options = {}) {
  const silent = Boolean(options.silent);
  if (!cloudSyncReady || !cloudClient) {
    if (!silent) window.alert("还没有配置云同步。请打开“数据 → 云同步设置”，填入 Supabase Project URL、anon key 和同步口令。");
    return;
  }
  const config = normalizeCloudConfig(activeSupabaseConfig);
  setSyncStatus("拉取云端中");
  const { data, error } = await cloudClient.rpc("get_flowdesk_state", {
    p_sync_key: config.syncKey
  });
  if (error) {
    setSyncStatus("云同步失败", true);
    if (!silent) window.alert(`拉取云端失败：${error.message}`);
    return;
  }
  if (!data) {
    setSyncStatus("首次云同步");
    await pushCloudState(false);
    return;
  }
  if (silent) {
    const localTime = Date.parse(state.meta?.updatedAt || "");
    const cloudTime = Date.parse(data.meta?.updatedAt || "");
    if (localTime && (!cloudTime || localTime > cloudTime)) {
      await pushCloudState(false);
      return;
    }
  }
  if (!silent && !window.confirm("这会用云端数据覆盖当前浏览器里的本地数据。继续吗？")) {
    setSyncStatus("本地已保存");
    return;
  }
  applyingCloudState = true;
  state = normalizeState(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  applyingCloudState = false;
  setSyncStatus("云端已同步");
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
function getTemplate(id) { return (state.documentTemplates || []).find((template) => template.id === id); }

function categoryLabel(list, id) {
  return list.find((item) => item.id === id)?.label || id || "未分类";
}

function projectStatusLabel(id) {
  return PROJECT_STATUS.find((item) => item.id === id)?.label || id;
}

function taskStatusLabel(id) {
  return STATUS.find((item) => item.id === id)?.label || id;
}

function normalizeUrl(url) {
  if (!url) return "#";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function normalizeText(text) {
  return text.replace(/<[^>]+>/g, " ").replace(/\r/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function cleanCell(value) {
  return String(value ?? "").trim();
}

function firstLine(value) {
  return cleanCell(value).split(/\n/).map((line) => line.trim()).find(Boolean) || "";
}

function getRowValues(row) {
  return row.values || row.cells || [];
}

function findColumn(headers, patterns, fallback) {
  const index = headers.findIndex((header) => patterns.some((pattern) => pattern.test(cleanCell(header))));
  return index >= 0 ? index : fallback;
}

function groupBy(items, getKey) {
  return items.reduce((groups, item) => {
    const key = getKey(item);
    groups[key] ||= [];
    groups[key].push(item);
    return groups;
  }, {});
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

function formatShortDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function normalizeDateParts(year, month, day) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function dateForWeekday(label) {
  const map = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 0, 天: 0 };
  const target = map[label];
  if (target === undefined) return today();
  const date = new Date(today() + "T00:00:00");
  const diff = (target - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + diff);
  return formatDate(date);
}

function nextWeekdayOffset(targetDay) {
  const currentDay = new Date(today() + "T00:00:00").getDay();
  const diff = (targetDay - currentDay + 7) % 7;
  return diff;
}

function formatDate(date) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function timeOptions() {
  const options = [{ id: "", label: "不指定" }];
  for (let hour = 8; hour <= 22; hour += 1) {
    ["00", "30"].forEach((minute) => {
      const time = `${String(hour).padStart(2, "0")}:${minute}`;
      options.push({ id: time, label: time });
    });
  }
  return options;
}

function scheduleTone(index) {
  return ["tone-green", "tone-blue", "tone-pink", "tone-yellow", "tone-violet"][index % 5];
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
