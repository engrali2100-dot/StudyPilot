
(() => {
    "use strict";

    // ==========================================
    // SOCIAL STUDIES - TASK MANAGER
    // ==========================================

    const TASK_KEY = "socialTasks";
    const COMPLETED_KEY = "completedSocialTasks";
    const NOTES_KEY = "socialNotes";

    function loadData(key, fallback) {
        try {
            const data = localStorage.getItem(key);
            return data === null ? fallback : JSON.parse(data);
        } catch (error) {
            console.error("Storage loading error:", key, error);
            return fallback;
        }
    }

    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error("Storage saving error:", key, error);
            alert("Could not save your changes. Check your browser storage.");
            return false;
        }
    }

    // ==========================================
    // LOAD TASKS
    // ==========================================

    let tasks = loadData(TASK_KEY, []);
    let completedTasks = loadData(COMPLETED_KEY, []);

    if (!Array.isArray(tasks)) tasks = [];
    if (!Array.isArray(completedTasks)) completedTasks = [];

    tasks = tasks.map(task => {
        if (typeof task === "string") {
            return {
                text: task,
                dueDate: "",
                priority: "medium"
            };
        }

        return {
            text: task.text || "",
            dueDate: task.dueDate || "",
            priority: ["high", "medium", "low"].includes(task.priority)
                ? task.priority
                : "medium"
        };
    });

    completedTasks = completedTasks.map(task =>
        typeof task === "string" ? task : task.text || ""
    );

    function saveTasks() {
        const firstSave = saveData(TASK_KEY, tasks);
        const secondSave = saveData(COMPLETED_KEY, completedTasks);

        return firstSave && secondSave;
    }

    // ==========================================
    // DASHBOARD
    // ==========================================

    function updateDashboard() {
        const total = tasks.length + completedTasks.length;
        const completed = completedTasks.length;

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        const totalElement = document.getElementById("total-tasks");
        const pendingElement = document.getElementById("pending-tasks");
        const completedElement = document.getElementById("completed-tasks");

        const progressText = document.getElementById("task-progress-text");
        const progressFill = document.getElementById("task-progress-fill");

        const counter = document.getElementById("task-counter");

        if (totalElement) totalElement.textContent = total;
        if (pendingElement) pendingElement.textContent = tasks.length;
        if (completedElement) completedElement.textContent = completed;

        if (progressText) {
            progressText.textContent = percentage + "%";
        }

        if (progressFill) {
            progressFill.style.width = percentage + "%";
        }

        if (counter) {
            counter.textContent = tasks.length + " tasks remaining";
        }
    }

    // ==========================================
    // ADD TASK
    // ==========================================

    function addTask() {
        const input = document.getElementById("task-input");
        const dateInput = document.getElementById("task-date");
        const priorityInput = document.getElementById("task-priority");

        if (!input) return;

        const text = input.value.trim();

        if (!text) {
            alert("Please enter a task!");
            input.focus();
            return;
        }

        const task = {
            text: text,
            dueDate: dateInput ? dateInput.value : "",
            priority: priorityInput &&
                ["high", "medium", "low"].includes(priorityInput.value)
                    ? priorityInput.value
                    : "medium"
        };

        tasks.push(task);

        if (!saveTasks()) {
            tasks.pop();
            return;
        }

        input.value = "";

        if (dateInput) dateInput.value = "";
        if (priorityInput) priorityInput.value = "medium";

        showTasks();
        input.focus();
    }

    // ==========================================
    // EDIT TASK
    // ==========================================

    function editTask(index) {
        const task = tasks[index];
        if (!task) return;

        const newText = prompt("Edit task:", task.text);

        if (newText === null) return;

        if (!newText.trim()) {
            alert("Task cannot be empty.");
            return;
        }

        const newDate = prompt(
            "Enter a new due date (YYYY-MM-DD), or leave empty:",
            task.dueDate
        );

        if (newDate === null) return;

        const newPriority = prompt(
            "Enter priority: high, medium or low",
            task.priority
        );

        if (newPriority === null) return;

        const priority = newPriority.trim().toLowerCase();

        if (!["high", "medium", "low"].includes(priority)) {
            alert("Please enter high, medium or low.");
            return;
        }

        const oldTask = { ...task };

        tasks[index] = {
            text: newText.trim(),
            dueDate: newDate.trim(),
            priority: priority
        };

        if (!saveTasks()) {
            tasks[index] = oldTask;
            return;
        }

        showTasks();
    }

    // ==========================================
    // DELETE TASK
    // ==========================================

    function deleteTask(index) {
        if (!tasks[index]) return;

        if (!confirm("Delete this task?")) return;

        const deleted = tasks.splice(index, 1)[0];

        if (!saveTasks()) {
            tasks.splice(index, 0, deleted);
            return;
        }

        showTasks();
    }

    // ==========================================
    // COMPLETE TASK
    // ==========================================

    function completeTask(index) {
        const task = tasks[index];
        if (!task) return;

        tasks.splice(index, 1);
        completedTasks.push(task.text);

        if (!saveTasks()) {
            completedTasks.pop();
            tasks.splice(index, 0, task);
            return;
        }

        showTasks();
    }

    // ==========================================
    // CLEAR COMPLETED TASKS
    // ==========================================

    function clearCompletedTasks() {
        if (completedTasks.length === 0) {
            alert("There are no completed tasks!");
            return;
        }

        if (!confirm("Delete all completed tasks?")) return;

        const oldCompleted = [...completedTasks];
        completedTasks = [];

        if (!saveTasks()) {
            completedTasks = oldCompleted;
            return;
        }

        showTasks();
    }

    // ==========================================
    // DISPLAY TASKS
    // ==========================================

    function getDateString(date) {
        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    function showTasks() {
        const taskList = document.getElementById("task-list");
        const completedList = document.getElementById("completed-list");

        if (!taskList || !completedList) {
            updateDashboard();
            return;
        }

        taskList.innerHTML = "";
        completedList.innerHTML = "";

        const today = getDateString(new Date());

        const tomorrowDate = new Date();
        tomorrowDate.setDate(tomorrowDate.getDate() + 1);

        const tomorrow = getDateString(tomorrowDate);

        tasks.forEach((task, index) => {
            const item = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.setAttribute("aria-label", "Complete task");

            checkbox.addEventListener("change", () => {
                completeTask(index);
            });

            const name = document.createElement("span");
            name.className = "social-task-name";
            name.textContent = task.text;

            const priority = document.createElement("span");
            priority.className = "priority-" + task.priority;
            priority.textContent = task.priority.toUpperCase();

            const date = document.createElement("span");
            date.className = "task-due-date";
            date.textContent = task.dueDate
                ? "Due: " + task.dueDate
                : "No deadline";

            const warning = document.createElement("strong");

            if (task.dueDate && task.dueDate < today) {
                warning.textContent = " OVERDUE!";
                warning.className = "overdue";
            } else if (task.dueDate === today) {
                warning.textContent = " DUE TODAY!";
                warning.className = "due-today";
            } else if (task.dueDate === tomorrow) {
                warning.textContent = " DUE TOMORROW!";
                warning.className = "due-tomorrow";
            }

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => editTask(index));

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteTask(index));

            item.append(
                checkbox,
                name,
                priority,
                date
            );

            if (warning.textContent) {
                item.appendChild(warning);
            }

            item.append(editButton, deleteButton);
            taskList.appendChild(item);
        });

        completedTasks.forEach(task => {
            const item = document.createElement("li");
            item.textContent = "✓ " + task;
            completedList.appendChild(item);
        });

        updateDashboard();
    }

    // ==========================================
    // QUICK NOTES
    // ==========================================

    let socialNotes = loadData(NOTES_KEY, []);
    if (!Array.isArray(socialNotes)) socialNotes = [];

    socialNotes = socialNotes.map(note => {
        if (typeof note === "string") {
            return { title: "Note", content: note };
        }

        return {
            title: note.title || "",
            content: note.content || ""
        };
    });

    let editingNoteIndex = null;

    function saveSocialNotes() {
        return saveData(NOTES_KEY, socialNotes);
    }

    function showSocialNotes() {
        const list = document.getElementById("social-notes-list");
        if (!list) return;

        list.innerHTML = "";

        if (socialNotes.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No notes yet. Add your first note!";
            empty.className = "empty-notes-message";
            list.appendChild(empty);
            return;
        }

        socialNotes.forEach((note, index) => {
            const card = document.createElement("div");
            card.className = "quick-note-card";

            const title = document.createElement("h3");
            title.textContent = note.title;

            const content = document.createElement("p");
            content.textContent = note.content;

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                const titleInput = document.getElementById("social-note-title");
                const contentInput = document.getElementById("social-note-content");

                if (!titleInput || !contentInput) return;

                titleInput.value = note.title;
                contentInput.value = note.content;

                editingNoteIndex = index;

                const saveButton = document.getElementById("save-social-note");
                const cancelButton = document.getElementById("cancel-social-note");

                if (saveButton) saveButton.textContent = "Update Note";
                if (cancelButton) cancelButton.style.display = "inline-block";

                titleInput.focus();
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                if (!confirm("Delete this note?")) return;

                const deleted = socialNotes.splice(index, 1)[0];

                if (!saveSocialNotes()) {
                    socialNotes.splice(index, 0, deleted);
                    return;
                }

                showSocialNotes();
            });

            card.append(title, content, editButton, deleteButton);
            list.appendChild(card);
        });
    }

    function saveSocialNote() {
        const titleInput = document.getElementById("social-note-title");
        const contentInput = document.getElementById("social-note-content");

        if (!titleInput || !contentInput) return;

        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (!title || !content) {
            alert("Please enter both a title and note content.");
            return;
        }

        const note = { title, content };

        if (editingNoteIndex !== null) {
            const oldNote = socialNotes[editingNoteIndex];
            socialNotes[editingNoteIndex] = note;

            if (!saveSocialNotes()) {
                socialNotes[editingNoteIndex] = oldNote;
                return;
            }
        } else {
            socialNotes.push(note);

            if (!saveSocialNotes()) {
                socialNotes.pop();
                return;
            }
        }

        titleInput.value = "";
        contentInput.value = "";

        editingNoteIndex = null;

        const saveButton = document.getElementById("save-social-note");
        const cancelButton = document.getElementById("cancel-social-note");

        if (saveButton) saveButton.textContent = "Save Note";
        if (cancelButton) cancelButton.style.display = "none";

        showSocialNotes();
    }

    function cancelSocialNoteEdit() {
        const titleInput = document.getElementById("social-note-title");
        const contentInput = document.getElementById("social-note-content");

        if (titleInput) titleInput.value = "";
        if (contentInput) contentInput.value = "";

        editingNoteIndex = null;

        const saveButton = document.getElementById("save-social-note");
        const cancelButton = document.getElementById("cancel-social-note");

        if (saveButton) saveButton.textContent = "Save Note";
        if (cancelButton) cancelButton.style.display = "none";
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    function initializeSocialStudies() {
        const dateInput = document.getElementById("task-date");

        if (dateInput) {
            dateInput.min = getDateString(new Date());
        }

        const saveButton = document.getElementById("save-social-note");
        const cancelButton = document.getElementById("cancel-social-note");

        if (saveButton) {
            saveButton.addEventListener("click", saveSocialNote);
        }

        if (cancelButton) {
            cancelButton.addEventListener("click", cancelSocialNoteEdit);
        }

        showTasks();
        showSocialNotes();

        console.log("StudyPilot Social Studies initialized successfully.");
    }

    // Make inline HTML buttons work.
    window.addTask = addTask;
    window.clearCompletedTasks = clearCompletedTasks;

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeSocialStudies,
            { once: true }
        );
    } else {
        initializeSocialStudies();
    }

})();
// MAKE HTML BUTTON FUNCTIONS ACCESSIBLE
window.addTask = addTask;
window.clearCompletedTasks = clearCompletedTasks;