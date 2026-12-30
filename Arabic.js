
// ==========================================
// ARABIC TASK MANAGER — SUPABASE VERSION
// ==========================================

let tasks = [];
let completedTasks = [];

const ARABIC_SUBJECT_ID = 5;
let arabicStudentId = null;


// ==========================================
// FORMAT DATABASE TASK
// ==========================================

function formatArabicTask(row) {
    return {
        id: row.id,
        text: row.title,
        dueDate: row.due_date || "",
        priority: row.priority || "medium",
        createdAt: row.created_at,
        completedAt: row.completed_at,
        subject: "Arabic"
    };
}


// ==========================================
// LOAD TASKS FROM SUPABASE
// ==========================================

async function loadArabicTasks() {

    const { data: { user }, error: userError } =
        await window.StudyPilotSupabase.auth.getUser();

    if (userError || !user) {
        console.error("Could not identify Arabic student:", userError);
        return;
    }

    arabicStudentId = user.id;

    const { data, error } = await window.StudyPilotSupabase
        .from("tasks")
        .select("*")
        .eq("student_id", arabicStudentId)
        .eq("subject_id", ARABIC_SUBJECT_ID)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Error loading Arabic tasks:", error);
        alert("Could not load your Arabic tasks.");
        return;
    }

    tasks = [];
    completedTasks = [];

    (data || []).forEach(function(row) {

        const task = formatArabicTask(row);

        if (row.is_completed) {
            completedTasks.push(task);
        } else {
            tasks.push(task);
        }
    });

    console.log("Arabic tasks loaded from Supabase:", tasks.length);

    showTasks();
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

async function addTask() {

    let input = document.getElementById("task-input");
    let dateInput = document.getElementById("task-date");
    let priorityInput = document.getElementById("task-priority");

    let taskText = input.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    if (!arabicStudentId) {
        alert("Your account is not ready. Please refresh.");
        return;
    }

    const { data, error } = await window.StudyPilotSupabase
        .from("tasks")
        .insert({
            student_id: arabicStudentId,
            subject_id: ARABIC_SUBJECT_ID,
            title: taskText,
            due_date: dateInput.value || null,
            priority: priorityInput.value,
            is_completed: false
        })
        .select()
        .single();

    if (error) {
        console.error("Error adding Arabic task:", error);
        alert("Could not add your task. Please try again.");
        return;
    }

    const newTask = formatArabicTask(data);

    tasks.push(newTask);

    if (
        window.StudyPilotTaskTracker &&
        typeof window.StudyPilotTaskTracker.recordTaskCreated === "function"
    ) {
        window.StudyPilotTaskTracker.recordTaskCreated(
            newTask,
            "Arabic"
        );
    }

    input.value = "";
    dateInput.value = "";
    priorityInput.value = "medium";

    showTasks();
}


// ==========================================
// CLEAR COMPLETED TASKS
// ==========================================

async function clearCompletedTasks() {

    if (completedTasks.length === 0) {
        alert("There are no completed tasks to clear!");
        return;
    }

    if (!confirm("Are you sure you want to delete all completed tasks?")) {
        return;
    }

    const ids = completedTasks.map(function(task) {
        return task.id;
    });

    const { error } = await window.StudyPilotSupabase
        .from("tasks")
        .delete()
        .in("id", ids)
        .eq("student_id", arabicStudentId)
        .eq("subject_id", ARABIC_SUBJECT_ID);

    if (error) {
        console.error("Error clearing Arabic tasks:", error);
        alert("Could not clear completed tasks. Please try again.");
        return;
    }

    completedTasks = [];

    showTasks();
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
        taskName.className = "arabic-task-name";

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

        editButton.addEventListener("click", async function() {

            let editedTask = prompt("Edit your task:", task.text);

            if (editedTask === null || editedTask.trim() === "") {
                return;
            }

            const { data, error } = await window.StudyPilotSupabase
                .from("tasks")
                .update({
                    title: editedTask.trim()
                })
                .eq("id", task.id)
                .eq("student_id", arabicStudentId)
                .eq("subject_id", ARABIC_SUBJECT_ID)
                .select()
                .maybeSingle();

            if (error || !data) {
                console.error("Error editing Arabic task:", error);
                alert("Could not edit your task. Please try again.");
                return;
            }

            tasks[index] = formatArabicTask(data);

            showTasks();
        });


        // DELETE BUTTON

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function() {

            if (!confirm("Are you sure you want to delete this task?")) {
                return;
            }

            const { error } = await window.StudyPilotSupabase
                .from("tasks")
                .delete()
                .eq("id", task.id)
                .eq("student_id", arabicStudentId)
                .eq("subject_id", ARABIC_SUBJECT_ID);

            if (error) {
                console.error("Error deleting Arabic task:", error);
                alert("Could not delete your task. Please try again.");
                return;
            }

            tasks.splice(index, 1);

            showTasks();
        });


        // COMPLETE TASK

        checkbox.addEventListener("change", async function() {

            checkbox.disabled = true;

            const { data, error } = await window.StudyPilotSupabase
                .from("tasks")
                .update({
                    is_completed: true,
                    completed_at: new Date().toISOString()
                })
                .eq("id", task.id)
                .eq("student_id", arabicStudentId)
                .eq("subject_id", ARABIC_SUBJECT_ID)
                .select()
                .single();

            if (error) {

                console.error("Error completing Arabic task:", error);

                alert("Could not complete your task. Please try again.");

                checkbox.checked = false;
                checkbox.disabled = false;

                return;
            }

            tasks.splice(index, 1);

            const completedTask = formatArabicTask(data);

            completedTasks.push(completedTask);

            if (
                window.StudyPilotTaskTracker &&
                typeof window.StudyPilotTaskTracker.recordTaskCompleted === "function"
            ) {
                window.StudyPilotTaskTracker.recordTaskCompleted(
                    completedTask,
                    "Arabic"
                );
            }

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

        newTask.textContent = "✓ " + task.text;

        completedList.appendChild(newTask);
    });

    updateDashboard();
}


// ==========================================
// ARABIC QUICK NOTES
// ==========================================

// Quick Notes intentionally remain in localStorage.

let arabicNotes =
    JSON.parse(localStorage.getItem("arabicNotes")) || [];

let editingArabicNote = null;

function saveArabicNotes() {
    localStorage.setItem(
        "arabicNotes",
        JSON.stringify(arabicNotes)
    );
}


// DISPLAY SAVED NOTES

function showArabicNotes() {

    let notesList = document.getElementById("arabic-notes-list");

    if (!notesList) return;

    notesList.innerHTML = "";

    if (arabicNotes.length === 0) {

        let emptyMessage = document.createElement("li");

        emptyMessage.textContent = "No saved notes yet.";
        emptyMessage.className = "empty-task-message";

        notesList.appendChild(emptyMessage);

        return;
    }

    arabicNotes.forEach(function(note, index) {

        let card = document.createElement("li");
        card.className = "quick-note-card";

        let title = document.createElement("h3");
        title.textContent = note.title;
        title.dir = "auto";

        let content = document.createElement("p");
        content.textContent = note.content;
        content.dir = "auto";


        // EDIT NOTE

        let editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {

            document.getElementById("arabic-note-title").value =
                note.title;

            document.getElementById("arabic-note-content").value =
                note.content;

            editingArabicNote = index;

            document.getElementById("save-arabic-note").textContent =
                "Update Note";

            document.getElementById("cancel-arabic-note").style.display =
                "inline-block";
        });


        // DELETE NOTE

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            if (confirm("Delete this note?")) {

                arabicNotes.splice(index, 1);

                saveArabicNotes();
                showArabicNotes();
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

function saveArabicNote() {

    let titleInput = document.getElementById("arabic-note-title");
    let contentInput = document.getElementById("arabic-note-content");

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

    if (editingArabicNote !== null) {
        arabicNotes[editingArabicNote] = note;
    } else {
        arabicNotes.push(note);
    }

    saveArabicNotes();
    showArabicNotes();
    resetArabicNoteForm();
}


// RESET NOTE EDITOR

function resetArabicNoteForm() {

    document.getElementById("arabic-note-title").value = "";
    document.getElementById("arabic-note-content").value = "";

    editingArabicNote = null;

    document.getElementById("save-arabic-note").textContent =
        "Save Note";

    document.getElementById("cancel-arabic-note").style.display =
        "none";
}


// ==========================================
// PAGE STARTUP
// ==========================================

document.addEventListener("DOMContentLoaded", async function() {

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

    // Load tasks from Supabase

    await loadArabicTasks();

    // Display saved notes

    showArabicNotes();

    // Connect Quick Notes buttons

    let saveNoteButton =
        document.getElementById("save-arabic-note");

    let cancelNoteButton =
        document.getElementById("cancel-arabic-note");

    if (saveNoteButton) {
        saveNoteButton.addEventListener("click", saveArabicNote);
    }

    if (cancelNoteButton) {
        cancelNoteButton.addEventListener(
            "click",
            resetArabicNoteForm
        );
    }
});
