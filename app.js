
const KEY = "little-progress-goals";
let tasks = JSON.parse(localStorage.getItem(KEY) || "[]");

const save = () => localStorage.setItem(KEY, JSON.stringify(tasks));
const container = document.getElementById("tasks");

function render() {
  container.innerHTML = "";
  document.getElementById("total").textContent =
    tasks.length + (tasks.length === 1 ? " GOAL" : " GOALS");

  if (!tasks.length) {
    container.innerHTML = '<div class="empty">Your journey starts with one little step ✦</div>';
    return;
  }

  tasks.forEach((task, i) => {
    const card = document.createElement("article");
    card.className = "task";
    card.style.setProperty("--task-color", task.color);

    card.innerHTML = `
      <div class="task-top">
        <span class="task-name">${escapeHTML(task.name)}</span>
        <span class="percent">${task.progress}/100</span>
      </div>

    <div class="pixel-bar">
  <div class="pixel-track">
    <div class="pixel-fill" style="width: ${task.progress}%"></div>
  </div>
  <div class="pixel-track">
    <div class="pixel-fill" style="width: ${task.progress}%"></div>
  </div>
  <div class="pixel-static-line"></div>
</div>

      <div class="task-bottom">
        <div class="controls">
          <button data-action="minus" data-i="${i}">−1</button>
          <button class="plus" data-action="plus" data-i="${i}">+1</button>
        </div>
        <div class="controls">
          <input type="color" value="${task.color}" data-action="color" data-i="${i}">
          <button data-action="edit" data-i="${i}">EDIT</button>
          <button class="delete" data-action="delete" data-i="${i}">×</button>
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

document.getElementById("addBtn").addEventListener("click", () => {
  const input = document.getElementById("taskName");
  const name = input.value.trim();
  if (!name) return;

  tasks.push({
    name,
    progress: 0,
    color: "#b49ae9"
  });

  input.value = "";
  save();
  render();
});

document.getElementById("taskName").addEventListener("keydown", e => {
  if (e.key === "Enter") {
    document.getElementById("addBtn").click();
  }
});

container.addEventListener("click", e => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;

  const i = Number(button.dataset.i);
  const action = button.dataset.action;

  if (!tasks[i]) return;

  if (action === "plus") {
    tasks[i].progress = Math.min(100, tasks[i].progress + 1);
  }

  if (action === "minus") {
    tasks[i].progress = Math.max(0, tasks[i].progress - 1);
  }

  if (action === "edit") {
    const name = prompt("Rename your goal:", tasks[i].name);
    if (name && name.trim()) {
      tasks[i].name = name.trim();
    }
  }

  if (action === "delete") {
    if (!confirm("Delete this goal?")) return;
    tasks.splice(i, 1);
  }

  save();
  render();
});

container.addEventListener("input", e => {
  if (e.target.dataset.action !== "color") return;

  const i = Number(e.target.dataset.i);
  if (!tasks[i]) return;

  tasks[i].color = e.target.value;
  save();

  const card = e.target.closest(".task");
  card.style.setProperty("--task-color", e.target.value);
});

render();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js");
}
