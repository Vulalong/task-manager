// ------- SELECT ELEMENTS -------
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const filterButtons = document.querySelectorAll(".filter-btn");

// ------- EVENT: CREATE -------
taskForm.addEventListener("submit", function (e) {
  e.preventDefault();
  const taskText = taskInput.value.trim();
  if (taskText === "") return;

  const newTask = { text: taskText, completed: false }; // store as object
  addTask(newTask);
  taskInput.value = "";
});

// Add + render task
function addTask(task) {
  saveTaskToStorage(task);
  renderTask(task);
}

// Render ONE task
function renderTask(task) {
  const li = document.createElement("li");
  li.className = task.completed ? "completed" : "";

  li.innerHTML = `
    <input type="checkbox" class="complete-checkbox" ${
      task.completed ? "checked" : ""
    }>
    <span class="task-text">${task.text}</span>
    <div class="actions">
      <button class="edit-btn">Edit</button>
      <button class="delete-btn">Delete</button>
    </div>
  `;

  // COMPLETE toggle
  li.querySelector(".complete-checkbox").addEventListener(
    "change",
    function () {
      task.completed = !task.completed;
      updateTaskInStorage(task);
      li.classList.toggle("completed");
    }
  );

  // DELETE
  li.querySelector(".delete-btn").addEventListener("click", function () {
    li.remove();
    removeTaskFromStorage(task);
  });

  // EDIT
  li.querySelector(".edit-btn").addEventListener("click", function () {
    const span = li.querySelector(".task-text");
    const input = document.createElement("input");
    input.type = "text";
    input.value = span.textContent;
    span.replaceWith(input);
    input.focus();

    // Save on Enter or blur
    function saveEdit() {
      const newText = input.value.trim();
      if (newText) {
        task.text = newText;
        updateTaskInStorage(task);
        span.textContent = newText;
      }
      input.replaceWith(span);
    }

    input.addEventListener("blur", saveEdit);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") saveEdit();
    });
  });

  taskList.appendChild(li);
}

// ------- LOCAL STORAGE HELPERS -------
function getTasksFromStorage() {
  return JSON.parse(localStorage.getItem("tasks")) || [];
}

function setTasksToStorage(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function saveTaskToStorage(task) {
  const tasks = getTasksFromStorage();
  tasks.push(task);
  setTasksToStorage(tasks);
}

function removeTaskFromStorage(task) {
  let tasks = getTasksFromStorage();
  tasks = tasks.filter(
    (t) => !(t.text === task.text && t.completed === task.completed)
  );
  setTasksToStorage(tasks);
}

function updateTaskInStorage(updatedTask) {
  let tasks = getTasksFromStorage();
  const index = tasks.findIndex((t) => t.text === updatedTask.text);
  if (index > -1) {
    tasks[index] = updatedTask;
    setTasksToStorage(tasks);
  }
}

// ------- FILTER TASKS -------
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    taskList.innerHTML = ""; // clear
    let tasks = getTasksFromStorage();
    if (filter === "active") tasks = tasks.filter((t) => !t.completed);
    if (filter === "completed") tasks = tasks.filter((t) => t.completed);
    tasks.forEach(renderTask);
  });
});

// ------- LOAD ON STARTUP -------
document.addEventListener("DOMContentLoaded", function () {
  const tasks = getTasksFromStorage();
  tasks.forEach(renderTask);
});
