const STORAGE_KEY = "tasks";
const THEME_KEY = "theme";

const themeToggleBtn = document.querySelector("#theme-toggle");
const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task");
const errorMsg = document.querySelector("#error-msg");
const tasksToolbar = document.querySelector("#tasks-toolbar");
const tasksList = document.querySelector("#tasks-list");
const emptyState = document.querySelector("#empty-state");
const emptyText = document.querySelector("#empty-text");
const clearCompletedBtn = document.querySelector("#clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

const countAllEl = document.querySelector("#count-all");
const countActiveEl = document.querySelector("#count-active");
const countCompletedEl = document.querySelector("#count-completed");

let tasks = loadTasks();
let currentFilter = "all";

/**
 * Load tasks safely from localStorage and normalize legacy entries.
 */
function loadTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && typeof item.title === "string")
      .map((item, index) => ({
        id: item.id ? String(item.id) : `${Date.now()}-${index}`,
        title: item.title,
        completed: Boolean(item.completed),
      }));
  } catch {
    return [];
  }
}

function saveTasks() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function showError(message) {
  errorMsg.textContent = message;
  taskInput.classList.add("invalid");
}

function clearError() {
  errorMsg.textContent = "";
  taskInput.classList.remove("invalid");
}

function getFilteredTasks() {
  if (currentFilter === "active") return tasks.filter((t) => !t.completed);
  if (currentFilter === "completed") return tasks.filter((t) => t.completed);
  return tasks;
}

function updateToolbar() {
  const total = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = total - completedCount;

  countAllEl.textContent = total;
  countActiveEl.textContent = activeCount;
  countCompletedEl.textContent = completedCount;

  tasksToolbar.hidden = total === 0;
  clearCompletedBtn.hidden = completedCount === 0;
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = `task${task.completed ? " completed" : ""}`;
  li.dataset.id = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `تحديد "${task.title}" كمكتملة`);

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn-action edit-task";
  editBtn.textContent = "تعديل";

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "btn-action delete-task";
  delBtn.textContent = "حذف";

  actions.append(editBtn, delBtn);
  li.append(checkbox, title, actions);
  return li;
}

function renderTasks() {
  updateToolbar();
  tasksList.innerHTML = "";

  const visibleTasks = getFilteredTasks();

  if (visibleTasks.length === 0) {
    emptyState.hidden = false;
    if (tasks.length === 0) {
      emptyText.textContent = "لا توجد مهام حالياً. أضف مهمتك الأولى!";
    } else if (currentFilter === "active") {
      emptyText.textContent = "أحسنت! لا توجد مهام قيد التنفيذ.";
    } else {
      emptyText.textContent = "لا توجد مهام مكتملة بعد.";
    }
    return;
  }

  emptyState.hidden = true;
  const fragment = document.createDocumentFragment();
  visibleTasks.forEach((task) => fragment.appendChild(createTaskElement(task)));
  tasksList.appendChild(fragment);
}

function startEditing(li, task) {
  if (li.querySelector(".task-edit-input")) return;

  const titleEl = li.querySelector(".task-title");
  const input = document.createElement("input");
  input.type = "text";
  input.className = "task-edit-input";
  input.value = task.title;

  titleEl.replaceWith(input);
  input.focus();
  input.select();

  let finished = false;
  const commit = (shouldSave) => {
    if (finished) return;
    finished = true;

    const trimmed = input.value.trim();
    if (shouldSave && trimmed) {
      task.title = trimmed;
      saveTasks();
    }
    renderTasks();
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit(true);
    } else if (e.key === "Escape") {
      commit(false);
    }
  });

  input.addEventListener("blur", () => commit(true));
}

// Add new task
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();

  if (!title) {
    showError("الرجاء كتابة اسم المهمة أولاً");
    taskInput.focus();
    return;
  }

  clearError();
  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    completed: false,
  });

  saveTasks();
  taskInput.value = "";
  taskInput.focus();
  renderTasks();
});

taskInput.addEventListener("input", () => {
  if (errorMsg.textContent) clearError();
});

// Event delegation for task actions (toggle, edit, delete)
tasksList.addEventListener("change", (e) => {
  if (!e.target.classList.contains("task-check")) return;
  const li = e.target.closest(".task");
  const task = tasks.find((t) => t.id === li?.dataset.id);
  if (!task) return;

  task.completed = e.target.checked;
  saveTasks();
  renderTasks();
});

tasksList.addEventListener("click", (e) => {
  const li = e.target.closest(".task");
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.classList.contains("delete-task")) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
    return;
  }

  if (e.target.classList.contains("edit-task")) {
    const task = tasks.find((t) => t.id === id);
    if (task) startEditing(li, task);
  }
});

tasksList.addEventListener("dblclick", (e) => {
  if (!e.target.classList.contains("task-title")) return;
  const li = e.target.closest(".task");
  const task = tasks.find((t) => t.id === li?.dataset.id);
  if (task) startEditing(li, task);
});

// Filter buttons
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderTasks();
  });
});

// Clear completed tasks
clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  renderTasks();
});

// Initial render
function getSystemTheme() {
  return systemThemeQuery.matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const isDark = theme === "dark";
  themeToggleBtn.textContent = isDark ? "☀️" : "🌙";
  themeToggleBtn.setAttribute(
    "aria-label",
    isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن"
  );
}

applyTheme(window.localStorage.getItem(THEME_KEY) || getSystemTheme());

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  window.localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

systemThemeQuery.addEventListener("change", (e) => {
  if (!window.localStorage.getItem(THEME_KEY)) {
    applyTheme(e.matches ? "dark" : "light");
  }
});

renderTasks();
