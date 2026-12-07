
// TaskFlow - Task Management Application

let tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [
  {
    id: 1,
    title: "Complete Project Design",
    description: "Finish the TaskFlow dashboard design.",
    status: "completed"
  },
  {
    id: 2,
    title: "Develop Task Manager",
    description: "Implement task management features.",
    status: "progress"
  },
  {
    id: 3,
    title: "Review Daily Goals",
    description: "Organize upcoming work and priorities.",
    status: "pending"
  }
];

let currentFilter = "all";
let editingId = null;

const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskStatus = document.getElementById("taskStatus");
const searchInput = document.getElementById("search");
const filterSelect = document.getElementById("filter");
const emptyMessage = document.getElementById("emptyMessage");

// Save tasks
function saveTasks() {
  localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

// Update dashboard statistics
function updateStats() {
  document.getElementById("total").textContent = tasks.length;

  document.getElementById("pending").textContent =
    tasks.filter(t => t.status === "pending").length;

  document.getElementById("progress").textContent =
    tasks.filter(t => t.status === "progress").length;

  document.getElementById("completed").textContent =
    tasks.filter(t => t.status === "completed").length;
}

// Render tasks
function renderTasks() {
  taskList.innerHTML = "";

  const searchTerm = searchInput.value.toLowerCase();

  const filteredTasks = tasks.filter(task => {
    const matchesFilter =
      currentFilter === "all" || task.status === currentFilter;

    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm) ||
      task.description.toLowerCase().includes(searchTerm);

    return matchesFilter && matchesSearch;
  });

  emptyMessage.style.display =
    filteredTasks.length ? "none" : "block";

  filteredTasks.forEach(task => {
    const card = document.createElement("div");
    card.className = "task-item";

    const info = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = task.title;

    const description = document.createElement("p");
    description.textContent = task.description || "No description";

    const status = document.createElement("span");
    status.className = `status ${task.status}`;

    const labels = {
      pending: "Pending",
      progress: "In Progress",
      completed: "Completed"
    };

    status.textContent = labels[task.status];

    info.append(heading, description, status);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.dataset.action = "edit";
    editBtn.dataset.id = task.id;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.id = task.id;

    actions.append(editBtn, deleteBtn);
    card.append(info, actions);
    taskList.appendChild(card);
  });

  updateStats();
}

// Open form
document.getElementById("addBtn").addEventListener("click", () => {
  editingId = null;
  taskForm.reset();
  document.getElementById("formTitle").textContent = "Create New Task";
  taskForm.classList.remove("hidden");
  taskTitle.focus();
});

// Cancel form
document.getElementById("cancelBtn").addEventListener("click", () => {
  taskForm.classList.add("hidden");
  editingId = null;
});

// Add or update task
taskForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = taskTitle.value.trim();
  const description = taskDescription.value.trim();

  if (!title) {
    alert("Please enter a task title.");
    return;
  }

  if (editingId !== null) {
    const task = tasks.find(t => t.id === editingId);

    if (task) {
      task.title = title;
      task.description = description;
      task.status = taskStatus.value;
    }
  } else {
    tasks.unshift({
      id: Date.now(),
      title,
      description,
      status: taskStatus.value
    });
  }

  saveTasks();
  renderTasks();
  taskForm.reset();
  taskForm.classList.add("hidden");
  editingId = null;
});

// Edit and delete tasks
taskList.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "edit") {
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    editingId = id;
    taskTitle.value = task.title;
    taskDescription.value = task.description;
    taskStatus.value = task.status;

    document.getElementById("formTitle").textContent = "Edit Task";

    taskForm.classList.remove("hidden");
    taskTitle.focus();
  }

  if (action === "delete") {
    if (!confirm("Are you sure you want to delete this task?")) {
      return;
    }

    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }
});

// Search tasks
searchInput.addEventListener("input", renderTasks);

// Dropdown filter
filterSelect.addEventListener("change", () => {
  currentFilter = filterSelect.value;
  updateActiveNavigation();
  renderTasks();
});

// Sidebar navigation
document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterSelect.value = currentFilter;
    updateActiveNavigation();
    renderTasks();
  });
});

// Active navigation
function updateActiveNavigation() {
  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.filter === currentFilter
    );
  });
}

// Initial application render
renderTasks();
