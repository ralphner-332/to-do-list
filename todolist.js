const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const statusInput = document.getElementById("status-input");
const priorityInput = document.getElementById("priority-input");
const list = document.getElementById("todo-list");
const itemsLeft = document.getElementById("items-left");
const itemsProgress = document.getElementById("items-progress");
const itemsDone = document.getElementById("items-done");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedButton = document.getElementById("clear-completed");

const STORAGE_KEY = "modern-todolist-items";
const STATUS_FLOW = ["pending", "in-progress", "completed"];

function normalizeTodo(todo) {
	if (todo.status && todo.priority) {
		return todo;
	}

	return {
		id: todo.id || createId(),
		text: todo.text || "Untitled Task",
		status: todo.completed ? "completed" : "pending",
		priority: "medium",
	};
}

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").map(normalizeTodo);
let currentFilter = "all";

function saveTodos() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createId() {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getFilteredTodos() {
	if (currentFilter === "pending") {
		return todos.filter((todo) => todo.status === "pending");
	}

	if (currentFilter === "in-progress") {
		return todos.filter((todo) => todo.status === "in-progress");
	}

	if (currentFilter === "completed") {
		return todos.filter((todo) => todo.status === "completed");
	}

	if (currentFilter === "high") {
		return todos.filter((todo) => todo.priority === "high");
	}

	return todos;
}

function updateItemsLeft() {
	const pendingCount = todos.filter((todo) => todo.status === "pending").length;
	const inProgressCount = todos.filter((todo) => todo.status === "in-progress").length;
	const completedCount = todos.filter((todo) => todo.status === "completed").length;
	const label = pendingCount === 1 ? "task" : "tasks";
	itemsLeft.textContent = `${pendingCount} pending ${label}`;
	itemsProgress.textContent = `${inProgressCount} in progress`;
	itemsDone.textContent = `${completedCount} completed`;
}

function formatStatusLabel(status) {
	if (status === "in-progress") {
		return "In Progress";
	}

	return status.charAt(0).toUpperCase() + status.slice(1);
}

function nextStatus(currentStatus) {
	const currentIndex = STATUS_FLOW.indexOf(currentStatus);
	const safeIndex = currentIndex === -1 ? 0 : currentIndex;
	const nextIndex = (safeIndex + 1) % STATUS_FLOW.length;
	return STATUS_FLOW[nextIndex];
}

function renderTodos() {
	const filteredTodos = getFilteredTodos();

	if (filteredTodos.length === 0) {
		list.innerHTML = '<li class="empty-state">No tasks found. Add one above!</li>';
		updateItemsLeft();
		return;
	}

	list.innerHTML = filteredTodos
		.map(
			(todo) => `
				<li class="todo-item status-${todo.status} priority-${todo.priority} ${todo.status === "completed" ? "completed" : ""}" data-id="${todo.id}">
					<input class="todo-checkbox" type="checkbox" ${todo.status === "completed" ? "checked" : ""} aria-label="Mark task complete">
					<div>
						<div class="todo-text">${escapeHtml(todo.text)}</div>
						<div class="todo-meta">
							<span class="pill pill-status-${todo.status}">${formatStatusLabel(todo.status)}</span>
							<span class="pill pill-priority-${todo.priority}">${todo.priority} priority</span>
						</div>
					</div>
					<button class="status-btn" type="button" aria-label="Move to next status">Next Stage</button>
					<button class="delete-btn" type="button" aria-label="Delete task">Delete</button>
				</li>
			`
		)
		.join("");

	updateItemsLeft();
}

function escapeHtml(text) {
	const div = document.createElement("div");
	div.textContent = text;
	return div.innerHTML;
}

form.addEventListener("submit", (event) => {
	event.preventDefault();
	const value = input.value.trim();

	if (!value) {
		return;
	}

	todos.unshift({
		id: createId(),
		text: value,
		status: statusInput.value,
		priority: priorityInput.value,
	});

	saveTodos();
	renderTodos();
	input.value = "";
	input.focus();
});

list.addEventListener("click", (event) => {
	const target = event.target;
	const item = target.closest(".todo-item");

	if (!item) {
		return;
	}

	const todoId = item.dataset.id;
	const todo = todos.find((entry) => entry.id === todoId);

	if (!todo) {
		return;
	}

	if (target.classList.contains("todo-checkbox")) {
		todo.status = target.checked ? "completed" : "pending";
		saveTodos();
		renderTodos();
		return;
	}

	if (target.classList.contains("status-btn")) {
		todo.status = nextStatus(todo.status);
		saveTodos();
		renderTodos();
		return;
	}

	if (target.classList.contains("delete-btn")) {
		todos = todos.filter((entry) => entry.id !== todoId);
		saveTodos();
		renderTodos();
	}
});

filterButtons.forEach((button) => {
	button.addEventListener("click", () => {
		currentFilter = button.dataset.filter;

		filterButtons.forEach((btn) => btn.classList.remove("active"));
		button.classList.add("active");

		renderTodos();
	});
});

clearCompletedButton.addEventListener("click", () => {
	todos = todos.filter((todo) => todo.status !== "completed");
	saveTodos();
	renderTodos();
});

renderTodos();
