
// ==========================================
// ENGLISH TASK MANAGER
// ==========================================

let tasks = JSON.parse(localStorage.getItem("englishTasks")) || [];

// Make sure every task has all required properties
tasks = tasks.map(function(task) {
    if (typeof task === "string") {
        return {
            text: task,
            dueDate: "",
            priority: "medium"
        };
    }

    return {
        text: task.text || "Untitled task",
        dueDate: task.dueDate || "",
        priority: ["high", "medium", "low"].includes(task.priority)
            ? task.priority
            : "medium"
    };
});

let completedTasks =
    JSON.parse(localStorage.getItem("completedEnglishTasks")) || [];

// Save tasks
function saveTasks() {
    localStorage.setItem("englishTasks", JSON.stringify(tasks));

    localStorage.setItem(
        "completedEnglishTasks",
        JSON.stringify(completedTasks)
    );
}

// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {
    let totalTasks = document.getElementById("total-tasks");
    let pendingTasks = document.getElementById("pending-tasks");
    let completedTasksBox = document.getElementById("completed-tasks");

    let progressText = document.getElementById("task-progress-text");
    let progressFill = document.getElementById("task-progress-fill");

    let total = tasks.length + completedTasks.length;
    let pending = tasks.length;
    let completed = completedTasks.length;

    let percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    if (totalTasks) totalTasks.textContent = total;
    if (pendingTasks) pendingTasks.textContent = pending;
    if (completedTasksBox) completedTasksBox.textContent = completed;

    if (progressText) {
        progressText.textContent = percentage + "%";
    }

    if (progressFill) {
        progressFill.style.width = percentage + "%";
    }
}

// ==========================================
// ADD TASK
// ==========================================

function addTask() {
    let input = document.getElementById("task-input");
    let dateInput = document.getElementById("task-date");
    let priorityInput = document.getElementById("task-priority");

    let taskText = input.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        text: taskText,
        dueDate: dateInput.value,
        priority: priorityInput.value
    });

    saveTasks();

    input.value = "";
    dateInput.value = "";
    priorityInput.value = "medium";

    showTasks();
}

// ==========================================
// CLEAR COMPLETED TASKS
// ==========================================

function clearCompletedTasks() {
    if (completedTasks.length === 0) {
        alert("There are no completed tasks to clear!");
        return;
    }

    let confirmDelete = confirm(
        "Are you sure you want to delete all completed tasks?"
    );

    if (confirmDelete) {
        completedTasks = [];
        saveTasks();
        showTasks();
    }
}

// ==========================================
// DISPLAY TASKS
// ==========================================

function showTasks() {
    let taskList = document.getElementById("task-list");
    let completedList = document.getElementById("completed-list");
    let counter = document.getElementById("task-counter");

    if (!taskList || !completedList) return;

    taskList.innerHTML = "";
    completedList.innerHTML = "";

    if (counter) {
        counter.textContent = tasks.length + " tasks remaining";
    }

    let now = new Date();

    let today =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");

    let tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);

    let tomorrow =
        tomorrowDate.getFullYear() + "-" +
        String(tomorrowDate.getMonth() + 1).padStart(2, "0") + "-" +
        String(tomorrowDate.getDate()).padStart(2, "0");

    // PENDING TASKS
    if (tasks.length === 0) {
        let emptyMessage = document.createElement("li");
        emptyMessage.textContent = "No pending tasks. Great job!";
        emptyMessage.className = "empty-task-message";
        taskList.appendChild(emptyMessage);
    }

    tasks.forEach(function(task, index) {
        let newTask = document.createElement("li");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";

        let taskName = document.createElement("span");
        taskName.textContent = task.text;
        taskName.className = "science-task-name";

        let priority = document.createElement("span");
        priority.textContent = task.priority.toUpperCase();
        priority.className = "priority-" + task.priority;

        let date = document.createElement("span");
        date.className = "task-due-date";

        date.textContent = task.dueDate
            ? "Due: " + task.dueDate
            : "No deadline";

        // DEADLINE WARNINGS
        let warning = document.createElement("strong");

        if (task.dueDate && task.dueDate < today) {
            warning.textContent = "OVERDUE!";
            warning.className = "overdue";

        } else if (task.dueDate === today) {
            warning.textContent = "DUE TODAY!";
            warning.className = "due-today";

        } else if (task.dueDate === tomorrow) {
            warning.textContent = "DUE TOMORROW!";
            warning.className = "due-tomorrow";
        }

        // EDIT BUTTON
        let editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            let newText = prompt("Edit your task:", task.text);

            if (newText !== null && newText.trim() !== "") {
                tasks[index].text = newText.trim();
                saveTasks();
                showTasks();
            }
        });

        // DELETE BUTTON
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            tasks.splice(index, 1);
            saveTasks();
            showTasks();
        });

        // COMPLETE TASK
        checkbox.addEventListener("change", function() {
            completedTasks.push(task.text);
            tasks.splice(index, 1);

            saveTasks();
            showTasks();
        });

        // ADD ELEMENTS TO TASK
        newTask.appendChild(checkbox);
        newTask.appendChild(taskName);
        newTask.appendChild(priority);
        newTask.appendChild(date);

        if (warning.textContent !== "") {
            newTask.appendChild(warning);
        }

        newTask.appendChild(editButton);
        newTask.appendChild(deleteButton);

        taskList.appendChild(newTask);
    });

    // COMPLETED TASKS
    if (completedTasks.length === 0) {
        let emptyMessage = document.createElement("li");
        emptyMessage.textContent = "No completed tasks yet.";
        emptyMessage.className = "empty-task-message";
        completedList.appendChild(emptyMessage);
    }

    completedTasks.forEach(function(task) {
        let newTask = document.createElement("li");

        let taskText = typeof task === "string"
            ? task
            : task.text || "Untitled task";

        newTask.textContent = "✓ " + taskText;

        completedList.appendChild(newTask);
    });

    updateDashboard();
}

// ==========================================
// ENGLISH QUICK NOTES
// ==========================================

let englishNotes =
    JSON.parse(localStorage.getItem("englishNotes")) || [];

let editingEnglishNote = null;

function saveEnglishNotes() {
    localStorage.setItem(
        "englishNotes",
        JSON.stringify(englishNotes)
    );
}

// DISPLAY NOTES
function showEnglishNotes() {
    let notesList = document.getElementById("english-notes-list");

    if (!notesList) return;

    notesList.innerHTML = "";

    if (englishNotes.length === 0) {
        let emptyMessage = document.createElement("li");
        emptyMessage.textContent = "No saved notes yet.";
        emptyMessage.className = "empty-task-message";
        notesList.appendChild(emptyMessage);
        return;
    }

    englishNotes.forEach(function(note, index) {
        let card = document.createElement("li");
        card.className = "quick-note-card";

        let title = document.createElement("h3");
        title.textContent = note.title;

        let content = document.createElement("p");
        content.textContent = note.content;

        let editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            document.getElementById("english-note-title").value =
                note.title;

            document.getElementById("english-note-content").value =
                note.content;

            editingEnglishNote = index;

            document.getElementById("save-english-note").textContent =
                "Update Note";

            document.getElementById("cancel-english-note").style.display =
                "inline-block";
        });

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            if (confirm("Delete this note?")) {
                englishNotes.splice(index, 1);
                saveEnglishNotes();
                showEnglishNotes();
            }
        });

        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        notesList.appendChild(card);
    });
}

// SAVE OR UPDATE NOTE
function saveEnglishNote() {
    let titleInput = document.getElementById("english-note-title");
    let contentInput = document.getElementById("english-note-content");

    let title = titleInput.value.trim();
    let content = contentInput.value.trim();

    if (title === "" || content === "") {
        alert("Please enter both a title and note content.");
        return;
    }

    let note = {
        title: title,
        content: content
    };

    if (editingEnglishNote !== null) {
        englishNotes[editingEnglishNote] = note;
    } else {
        englishNotes.push(note);
    }

    saveEnglishNotes();
    showEnglishNotes();
    resetEnglishNoteForm();
}

// RESET NOTE EDITOR
function resetEnglishNoteForm() {
    document.getElementById("english-note-title").value = "";
    document.getElementById("english-note-content").value = "";

    editingEnglishNote = null;

    document.getElementById("save-english-note").textContent =
        "Save Note";

    document.getElementById("cancel-english-note").style.display =
        "none";
}

// ==========================================
// PAGE STARTUP
// ==========================================

document.addEventListener("DOMContentLoaded", function() {

    // Set today's date as the earliest allowed deadline
    let dateInput = document.getElementById("task-date");

    if (dateInput) {
        let now = new Date();

        let today =
            now.getFullYear() + "-" +
            String(now.getMonth() + 1).padStart(2, "0") + "-" +
            String(now.getDate()).padStart(2, "0");

        dateInput.min = today;
    }

    // Save normalized tasks and display them
    saveTasks();
    showTasks();

    // Display saved notes
    showEnglishNotes();

    // Connect Quick Notes buttons
    let saveNoteButton =
        document.getElementById("save-english-note");

    let cancelNoteButton =
        document.getElementById("cancel-english-note");

    if (saveNoteButton) {
        saveNoteButton.addEventListener("click", saveEnglishNote);
    }

    if (cancelNoteButton) {
        cancelNoteButton.addEventListener(
            "click",
            resetEnglishNoteForm
        );
    }
});
