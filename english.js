
// ==========================================
// ENGLISH TASK MANAGER — SUPABASE VERSION
// ==========================================

let tasks = [];
let completedTasks = [];

const ENGLISH_SUBJECT_ID = 3;
let englishStudentId = null;


// ==========================================
// FORMAT DATABASE TASK
// ==========================================

function formatEnglishTask(row) {
    return {
        id: row.id,
        text: row.title,
        dueDate: row.due_date || "",
        priority: row.priority || "medium",
        createdAt: row.created_at,
        completedAt: row.completed_at,
        subject: "English"
    };
}


// ==========================================
// LOAD TASKS FROM SUPABASE
// ==========================================

async function loadEnglishTasks() {

    const supabase = window.StudyPilotSupabase;

    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
        console.error("Could not identify English student:", userError);
        alert("Please log in again to load your English tasks.");
        return;
    }

    englishStudentId = user.id;

    const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("student_id", englishStudentId)
        .eq("subject_id", ENGLISH_SUBJECT_ID)
        .order("created_at", { ascending: true });

    if (error) {
        console.error("Error loading English tasks:", error);
        alert("Could not load English tasks. Please refresh the page.");
        return;
    }

    tasks = [];
    completedTasks = [];

    data.forEach(function(row) {

        const formattedTask = formatEnglishTask(row);

        if (row.is_completed) {
            completedTasks.push(formattedTask);
        } else {
            tasks.push(formattedTask);
        }

    });

    console.log("English tasks loaded from Supabase:", data.length);

    updateDashboard();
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

    if (!englishStudentId) {
        alert("Your account is not ready. Please refresh the page.");
        return;
    }

    const { data, error } = await window.StudyPilotSupabase
        .from("tasks")
        .insert({
            student_id: englishStudentId,
            subject_id: ENGLISH_SUBJECT_ID,
            title: taskText,
            due_date: dateInput.value || null,
            priority: priorityInput.value,
            is_completed: false
        })
        .select()
        .single();

    if (error) {
        console.error("Error adding English task:", error);
        alert("Could not add your task. Please try again.");
        return;
    }

    tasks.push(formatEnglishTask(data));

   if (
    window.StudyPilotTaskTracker &&
    typeof window.StudyPilotTaskTracker.recordTaskCreated === "function"
) {
    window.StudyPilotTaskTracker.recordTaskCreated(
        formatEnglishTask(data),
        "English"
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

    let confirmDelete = confirm(
        "Are you sure you want to delete all completed tasks?"
    );

    if (!confirmDelete) return;

    const completedIds = completedTasks.map(function(task) {
        return task.id;
    });

    const { error } = await window.StudyPilotSupabase
        .from("tasks")
        .delete()
        .in("id", completedIds)
        .eq("student_id", englishStudentId)
        .eq("subject_id", ENGLISH_SUBJECT_ID);

    if (error) {
        console.error("Error clearing completed English tasks:", error);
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


    // ======================================
    // PENDING TASKS
    // ======================================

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

editButton.addEventListener("click", async function() {

    let newText = prompt("Edit your task:", task.text);

    if (newText === null || newText.trim() === "") {
        return;
    }

    const { data, error } = await window.StudyPilotSupabase
        .from("tasks")
        .update({
            title: newText.trim()
        })
        .eq("id", task.id)
        .eq("student_id", englishStudentId)
        .eq("subject_id", ENGLISH_SUBJECT_ID)
        .select()
        .maybeSingle();

    if (error || !data) {
        console.error("Error editing English task:", error);
        alert("Could not edit your task. Please try again.");
        return;
    }

    tasks[index] = formatEnglishTask(data);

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
                .eq("student_id", englishStudentId)
                .eq("subject_id", ENGLISH_SUBJECT_ID);

            if (error) {
                console.error("Error deleting English task:", error);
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
                .eq("student_id", englishStudentId)
                .eq("subject_id", ENGLISH_SUBJECT_ID)
                .select()
                .single();

            if (error) {

                console.error("Error completing English task:", error);

                alert("Could not complete your task. Please try again.");

                checkbox.checked = false;
                checkbox.disabled = false;

                return;
            }

      tasks.splice(index, 1);

const completedTask = formatEnglishTask(data);

completedTasks.push(completedTask);

if (
    window.StudyPilotTaskTracker &&
    typeof window.StudyPilotTaskTracker.recordTaskCompleted === "function"
) {
    window.StudyPilotTaskTracker.recordTaskCompleted(
        completedTask,
        "English"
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


    // ======================================
    // COMPLETED TASKS
    // ======================================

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
// ENGLISH QUICK NOTES
// ==========================================

// Quick Notes intentionally remain in localStorage.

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


        // EDIT NOTE BUTTON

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


        // DELETE NOTE BUTTON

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

    await loadEnglishTasks();

    showTasks();


    // Display saved Quick Notes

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