const taskInput = document.getElementById("taskInput");
const dueDateInput = document.getElementById("dueDateInput");
const categoryInput = document.getElementById("categoryInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");
const themeToggle = document.getElementById("themeToggle");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let darkMode = JSON.parse(localStorage.getItem("darkMode")) || false;

if (darkMode) {
  document.body.classList.add("dark");
  if (themeToggle) {
    themeToggle.textContent = "Light Mode";
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function saveTheme() {
  localStorage.setItem("darkMode", JSON.stringify(darkMode));
}

function updateTaskCount() {
  const activeTasks = tasks.filter(task => !task.completed).length;

  if (taskCount) {
    taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? "s" : ""} left`;
  }
}

function formatDate(dateString) {
  if (!dateString) return "No due date";

  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString();
}

function renderTasks() {
  if (!taskList) return;

  taskList.innerHTML = "";

  let filteredTasks = tasks;

  if (currentFilter === "active") {
    filteredTasks = tasks.filter(task => !task.completed);
  } else if (currentFilter === "completed") {
    filteredTasks = tasks.filter(task => task.completed);
  }

  filteredTasks.forEach((task) => {
    const originalIndex = tasks.indexOf(task);

    const li = document.createElement("li");
    li.classList.add("task-item");

    if (task.completed) {
      li.classList.add("completed");
    }

    const taskContent = document.createElement("div");
    taskContent.classList.add("task-content");

    const span = document.createElement("span");
    span.textContent = task.text;

    const taskMeta = document.createElement("div");
    taskMeta.classList.add("task-meta");

    const dateText = document.createElement("p");
    dateText.classList.add("task-date");
    dateText.textContent = `Due: ${formatDate(task.dueDate)}`;

    const categoryText = document.createElement("p");
    categoryText.classList.add("task-category");
    categoryText.textContent = task.category || "General";

    taskMeta.appendChild(dateText);
    taskMeta.appendChild(categoryText);

    taskContent.appendChild(span);
    taskContent.appendChild(taskMeta);

    const buttonGroup = document.createElement("div");
    buttonGroup.classList.add("task-actions");

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.classList.add("edit-btn");

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("delete-btn");

    span.addEventListener("click", () => {
      tasks[originalIndex].completed = !tasks[originalIndex].completed;
      saveTasks();
      renderTasks();
    });

    editBtn.addEventListener("click", () => {
      const updatedText = prompt("Edit your task:", task.text);

      if (updatedText === null) return;

      const trimmedText = updatedText.trim();

      if (trimmedText === "") return;

      tasks[originalIndex].text = trimmedText;
      saveTasks();
      renderTasks();
    });

    deleteBtn.addEventListener("click", () => {
      tasks.splice(originalIndex, 1);
      saveTasks();
      renderTasks();
    });

    buttonGroup.appendChild(editBtn);
    buttonGroup.appendChild(deleteBtn);

    li.appendChild(taskContent);
    li.appendChild(buttonGroup);

    taskList.appendChild(li);
  });

  updateTaskCount();
}

function addTask() {
  if (!taskInput) return;

  const text = taskInput.value.trim();
  const dueDate = dueDateInput ? dueDateInput.value : "";
  const category = categoryInput ? categoryInput.value : "";

  if (text === "") return;

  tasks.push({
    text: text,
    dueDate: dueDate,
    category: category,
    completed: false
  });

  saveTasks();
  renderTasks();

  taskInput.value = "";
  if (dueDateInput) dueDateInput.value = "";
  if (categoryInput) categoryInput.value = "";
}

if (addTaskBtn) {
  addTaskBtn.addEventListener("click", addTask);
}

if (taskInput) {
  taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      addTask();
    }
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    renderTasks();
  });
});

if (clearCompletedBtn) {
  clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    darkMode = !darkMode;
    document.body.classList.toggle("dark");
    themeToggle.textContent = darkMode ? "Light Mode" : "Dark Mode";
    saveTheme();
  });
}

renderTasks();