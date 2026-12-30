
"use strict";

// ==========================================
// SCIENCE TASK MANAGER - SUPABASE
// ==========================================

let tasks = [];
let completedTasks = [];

const SCIENCE_SUBJECT_ID = 2;
let scienceStudentId = null;


// ==========================================
// FORMAT DATABASE TASK
// ==========================================

function formatScienceTask(row) {
    return {
        id: row.id,
        text: row.title,
        dueDate: row.due_date || "",
        priority: row.priority || "medium",
        createdAt: row.created_at
            ? new Date(row.created_at).getTime()
            : null,
        completedAt: row.completed_at || null,
        subject: "Science"
    };
}


// ==========================================
// LOAD TASKS FROM SUPABASE
// ==========================================

async function loadScienceTasks() {

    const supabaseClient = window.StudyPilotSupabase;

    if (!supabaseClient) {
        throw new Error("Supabase client is unavailable.");
    }

    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        throw new Error("Could not identify the logged-in student.");
    }

    scienceStudentId = userData.user.id;

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("*")
        .eq("student_id", scienceStudentId)
        .eq("subject_id", SCIENCE_SUBJECT_ID)
        .order("created_at", { ascending: true });

    if (error) {
        throw error;
    }

    tasks = [];
    completedTasks = [];

    data.forEach(function(row) {

        const formattedTask = formatScienceTask(row);

        if (row.is_completed) {
            completedTasks.push(formattedTask);
        } else {
            tasks.push(formattedTask);
        }
    });

    console.log(
        "Science tasks loaded from Supabase:",
        data.length
    );
}


// ==========================================
// UPDATE DASHBOARD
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
// ADD TASK - SUPABASE
// ==========================================

async function addTask() {

    let input = document.getElementById("task-input");
    let dateInput = document.getElementById("task-date");
    let priorityInput = document.getElementById("task-priority");

    if (!input || !dateInput || !priorityInput) return;

    let taskText = input.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    if (!scienceStudentId) {
        alert("Your account is not ready. Please refresh the page.");
        return;
    }

    const newTask = {
        student_id: scienceStudentId,
        subject_id: SCIENCE_SUBJECT_ID,
        title: taskText,
        due_date: dateInput.value || null,
        priority: priorityInput.value,
        is_completed: false
    };

    try {

        const { data, error } = await window.StudyPilotSupabase
            .from("tasks")
            .insert(newTask)
            .select()
            .single();

        if (error) throw error;

        const savedTask = formatScienceTask(data);

        tasks.push(savedTask);

        if (window.StudyPilotTaskTracker) {
            window.StudyPilotTaskTracker.recordTaskCreated(
                savedTask,
                "Science"
            );
        }

        input.value = "";
        dateInput.value = "";
        priorityInput.value = "medium";

        showTasks();

    } catch (error) {

        console.error(
            "Could not create Science task:",
            error
        );

        alert("Your task could not be saved. Please try again.");
    }
}


// ==========================================
// CLEAR COMPLETED TASKS - SUPABASE
// ==========================================

async function clearCompletedTasks() {

    if (completedTasks.length === 0) {
        alert("There are no completed tasks to clear!");
        return;
    }

    if (!confirm("Are you sure you want to delete all completed tasks?")) {
        return;
    }

    const completedIds = completedTasks
        .map(function(task) {
            return task.id;
        })
        .filter(function(id) {
            return id !== null && id !== undefined;
        });

    if (completedIds.length === 0) {
        alert("Could not identify the completed tasks to delete.");
        return;
    }

    try {

        const { error } = await window.StudyPilotSupabase
            .from("tasks")
            .delete()
            .in("id", completedIds)
            .eq("student_id", scienceStudentId);

        if (error) throw error;

        completedTasks = [];

        showTasks();

    } catch (error) {

        console.error(
            "Could not clear completed Science tasks:",
            error
        );

        alert("Completed tasks could not be deleted. Please try again.");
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

    // CURRENT DATE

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

    tasks.forEach(function(task, index) {

        let newTask = document.createElement("li");

        newTask.className = "science-task-item";


        // CHECKBOX

        let checkbox = document.createElement("input");

        checkbox.type = "checkbox";


        // TASK NAME

        let taskName = document.createElement("span");

        taskName.className = "science-task-name";

        taskName.textContent = task.text;


        // PRIORITY

        let priority = document.createElement("span");

        priority.className = "priority-" + task.priority;

        priority.textContent = task.priority.toUpperCase();


        // DUE DATE

        let date = document.createElement("span");

        date.className = "task-due-date";

        if (task.dueDate) {
            date.textContent = "Due: " + task.dueDate;
        } else {
            date.textContent = "No deadline";
        }


        // DEADLINE WARNING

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
        editButton.type = "button";

        editButton.addEventListener("click", async function() {

            let newText = prompt(
                "Edit your task:",
                task.text
            );

            if (newText === null || newText.trim() === "") {
                return;
            }

            try {

                const { error } = await window.StudyPilotSupabase
                    .from("tasks")
                    .update({
                        title: newText.trim()
                    })
                    .eq("id", task.id)
                    .eq("student_id", scienceStudentId);

                if (error) throw error;

                task.text = newText.trim();

                showTasks();

            } catch (error) {

                console.error(
                    "Could not update Science task:",
                    error
                );

                alert("Your task could not be updated. Please try again.");
            }
        });


        // DELETE BUTTON

        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", async function() {

            if (!confirm("Delete this task?")) {
                return;
            }

            try {

                const { error } = await window.StudyPilotSupabase
                    .from("tasks")
                    .delete()
                    .eq("id", task.id)
                    .eq("student_id", scienceStudentId);

                if (error) throw error;

                tasks.splice(index, 1);

                showTasks();

            } catch (error) {

                console.error(
                    "Could not delete Science task:",
                    error
                );

                alert("Your task could not be deleted. Please try again.");
            }
        });


        // COMPLETE TASK

        checkbox.addEventListener("change", async function() {

            checkbox.disabled = true;

            const completedAt = new Date().toISOString();

            try {

                const { data, error } = await window.StudyPilotSupabase
                    .from("tasks")
                    .update({
                        is_completed: true,
                        completed_at: completedAt
                    })
                    .eq("id", task.id)
                    .eq("student_id", scienceStudentId)
                    .select()
                    .single();

                if (error) throw error;

                const completedTask = formatScienceTask(data);

                completedTasks.push(completedTask);

                if (window.StudyPilotTaskTracker) {
                    window.StudyPilotTaskTracker.recordTaskCompleted(
                        completedTask,
                        "Science"
                    );
                }

                tasks.splice(index, 1);

                showTasks();

            } catch (error) {

                console.error(
                    "Could not complete Science task:",
                    error
                );

                checkbox.checked = false;
                checkbox.disabled = false;

                alert("Your task could not be completed. Please try again.");
            }
        });


        // ADD EVERYTHING TO TASK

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
    // EMPTY PENDING MESSAGE
    // ======================================

    if (tasks.length === 0) {

        let emptyMessage = document.createElement("li");

        emptyMessage.textContent = "No pending tasks. Great work!";

        emptyMessage.className = "empty-task-message";

        taskList.appendChild(emptyMessage);
    }


    // ======================================
    // COMPLETED TASKS
    // ======================================

    completedTasks.forEach(function(task) {

        let newTask = document.createElement("li");

        newTask.className = "science-completed-item";

        let taskText =
            typeof task === "string"
                ? task
                : task.text;

        newTask.textContent = "✓ " + taskText;

        completedList.appendChild(newTask);
    });


    // ======================================
    // EMPTY COMPLETED MESSAGE
    // ======================================

    if (completedTasks.length === 0) {

        let emptyMessage = document.createElement("li");

        emptyMessage.textContent = "No completed tasks yet.";

        emptyMessage.className = "empty-task-message";

        completedList.appendChild(emptyMessage);
    }

    updateDashboard();
}


// ==========================================
// SCIENCE QUICK NOTES
// ==========================================

let scienceNotes =
    JSON.parse(localStorage.getItem("scienceNotes")) || [];

let editingScienceNoteIndex = null;


// SAVE NOTES

function saveScienceNotes() {

    localStorage.setItem(
        "scienceNotes",
        JSON.stringify(scienceNotes)
    );
}


// DISPLAY NOTES

function showScienceNotes() {

    let notesList =
        document.getElementById("science-notes-list");

    if (!notesList) return;

    notesList.innerHTML = "";

    if (scienceNotes.length === 0) {

        let emptyMessage = document.createElement("li");

        emptyMessage.textContent =
            "No notes yet. Add your first note above!";

        notesList.appendChild(emptyMessage);

        return;
    }

    scienceNotes.forEach(function(note, index) {

        let noteCard = document.createElement("li");

        noteCard.className = "quick-note-card";

        let heading = document.createElement("h3");

        heading.textContent = note.title;

        let content = document.createElement("p");

        content.textContent = note.content;

        let editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.type = "button";

        editButton.addEventListener("click", function() {
            editScienceNote(index);
        });

        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteScienceNote(index);
        });

        noteCard.appendChild(heading);
        noteCard.appendChild(content);
        noteCard.appendChild(editButton);
        noteCard.appendChild(deleteButton);

        notesList.appendChild(noteCard);
    });
}


// ADD OR UPDATE NOTE

function saveScienceNote() {

    let titleInput =
        document.getElementById("science-note-title");

    let contentInput =
        document.getElementById("science-note-content");

    if (!titleInput || !contentInput) return;

    let title = titleInput.value.trim();

    let content = contentInput.value.trim();

    if (content === "") {
        alert("Please write something in your note first!");
        return;
    }

    if (title === "") {
        title = "Untitled note";
    }

    if (editingScienceNoteIndex === null) {

        scienceNotes.unshift({
            title: title,
            content: content
        });

    } else {

        scienceNotes[editingScienceNoteIndex] = {
            title: title,
            content: content
        };
    }

    saveScienceNotes();

    showScienceNotes();

    cancelScienceNoteEdit();
}


// EDIT NOTE

function editScienceNote(index) {

    let titleInput =
        document.getElementById("science-note-title");

    let contentInput =
        document.getElementById("science-note-content");

    if (!titleInput || !contentInput) return;

    editingScienceNoteIndex = index;

    titleInput.value = scienceNotes[index].title;

    contentInput.value = scienceNotes[index].content;

    document.getElementById("save-science-note").textContent =
        "Update Note";

    document.getElementById("cancel-science-note").style.display =
        "inline-block";

    titleInput.focus();
}


// CANCEL EDITING

function cancelScienceNoteEdit() {

    let titleInput =
        document.getElementById("science-note-title");

    let contentInput =
        document.getElementById("science-note-content");

    let saveButton =
        document.getElementById("save-science-note");

    let cancelButton =
        document.getElementById("cancel-science-note");

    editingScienceNoteIndex = null;

    if (titleInput) titleInput.value = "";

    if (contentInput) contentInput.value = "";

    if (saveButton) {
        saveButton.textContent = "Save Note";
    }

    if (cancelButton) {
        cancelButton.style.display = "none";
    }
}


// DELETE NOTE

function deleteScienceNote(index) {

    if (!confirm("Are you sure you want to delete this note?")) {
        return;
    }

    scienceNotes.splice(index, 1);

    saveScienceNotes();

    showScienceNotes();
}


// ==========================================
// INITIALIZE EVERYTHING
// ==========================================

document.addEventListener("DOMContentLoaded", async function() {

    // LOAD SCIENCE TASKS FROM SUPABASE

    try {

        await loadScienceTasks();

        showTasks();

    } catch (error) {

        console.error(
            "Science tasks failed to load:",
            error
        );

        alert(
            "Could not load your Science tasks. Please refresh the page."
        );
    }


    // SET MINIMUM DATE

    let dateInput = document.getElementById("task-date");

    if (dateInput) {

        let now = new Date();

        let today =
            now.getFullYear() + "-" +
            String(now.getMonth() + 1).padStart(2, "0") + "-" +
            String(now.getDate()).padStart(2, "0");

        dateInput.min = today;
    }


    // SHOW NOTES

    showScienceNotes();


    // QUICK NOTES BUTTONS

    let saveButton =
        document.getElementById("save-science-note");

    let cancelButton =
        document.getElementById("cancel-science-note");

    if (saveButton) {
        saveButton.addEventListener("click", saveScienceNote);
    }

    if (cancelButton) {
        cancelButton.addEventListener(
            "click",
            cancelScienceNoteEdit
        );
    }
});