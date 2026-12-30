
// ==========================================
// STUDYPILOT - MATHEMATICS TASK MANAGER
// ==========================================


// ==========================================
// MATHEMATICS TASKS - SUPABASE
// ==========================================

let tasks = [];
let completedTasks = [];

const MATH_SUBJECT_ID = 1;
let mathStudentId = null;


// Convert database row into the format used by the UI
function formatMathTask(row) {
    return {
        id: row.id,
        text: row.title,
        dueDate: row.due_date || "",
        priority: row.priority || "medium",
        createdAt: row.created_at
            ? new Date(row.created_at).getTime()
            : null,
        completedAt: row.completed_at || null,
        subject: "Mathematics"
    };
}


// Load tasks from Supabase
async function loadMathTasks() {

    const supabaseClient = window.StudyPilotSupabase;

    if (!supabaseClient) {
        throw new Error("Supabase client is unavailable.");
    }

    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        throw new Error("Could not identify the logged-in student.");
    }

    mathStudentId = userData.user.id;

    const { data, error } = await supabaseClient
        .from("tasks")
        .select("*")
        .eq("student_id", mathStudentId)
        .eq("subject_id", MATH_SUBJECT_ID)
        .order("created_at", { ascending: true });

    if (error) {
        throw error;
    }

    tasks = [];
    completedTasks = [];

    data.forEach(function(row) {

        const formattedTask = formatMathTask(row);

        if (row.is_completed) {
            completedTasks.push(formattedTask);
        } else {
            tasks.push(formattedTask);
        }
    });

    console.log(
        "Mathematics tasks loaded from Supabase:",
        data.length
    );
}


// ==========================================
// SUBJECT SESSION PROGRESS
// ==========================================

let subjectProgress =
    JSON.parse(localStorage.getItem("subjectProgress")) || {};

let subjects = [
    "Mathematics",
    "Science",
    "English",
    "French",
    "Arabic",
    "Social Studies"
];

subjects.forEach(function(subject) {
    if (subjectProgress[subject] === undefined) {
        subjectProgress[subject] = 0;
    }
});


function completeSession() {

    let subjectSelect = document.getElementById("subject-select");

    if (!subjectSelect) return;

    let subject = subjectSelect.value;

    if (subject === "") {
        alert("Please choose a subject first!");
        return;
    }

    if (subjectProgress[subject] < 100) {
        subjectProgress[subject] += 10;
    }

    localStorage.setItem(
        "subjectProgress",
        JSON.stringify(subjectProgress)
    );

    let history = document.getElementById("session-history");

    if (history) {

        let newSession = document.createElement("li");

        newSession.textContent =
            subject + " — Session completed";

        if (history.textContent.includes("No sessions yet")) {
            history.innerHTML = "";
        }

        history.prepend(newSession);
    }

    let progressText =
        document.getElementById("progress-text");

    let progressFill =
        document.getElementById("progress-fill");

    if (progressText) {
        progressText.textContent =
            subject + ": " +
            subjectProgress[subject] + "% completed";
    }

    if (progressFill) {
        progressFill.style.width =
            subjectProgress[subject] + "%";
    }
}


function resetProgress() {

    let subjectSelect = document.getElementById("subject-select");

    if (!subjectSelect) return;

    let subject = subjectSelect.value;

    if (subject === "") {
        alert("Please choose a subject first!");
        return;
    }

    subjectProgress[subject] = 0;

    localStorage.setItem(
        "subjectProgress",
        JSON.stringify(subjectProgress)
    );

    let progressText =
        document.getElementById("progress-text");

    let progressFill =
        document.getElementById("progress-fill");

    if (progressText) {
        progressText.textContent =
            subject + ": 0% completed";
    }

    if (progressFill) {
        progressFill.style.width = "0%";
    }
}


// ==========================================
// ADD A TASK - SUPABASE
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

    if (!mathStudentId) {
        alert("Your account is not ready. Please refresh the page.");
        return;
    }

    const newTask = {
        student_id: mathStudentId,
        subject_id: MATH_SUBJECT_ID,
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

        const savedTask = formatMathTask(data);

        tasks.push(savedTask);

        if (window.StudyPilotTaskTracker) {
            window.StudyPilotTaskTracker.recordTaskCreated(
                savedTask,
                "Mathematics"
            );
        }

        input.value = "";
        dateInput.value = "";
        priorityInput.value = "medium";

        updatePriorityColor();
        showTasks();

    } catch (error) {

        console.error(
            "Could not create Mathematics task:",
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

    const confirmDelete = confirm(
        "Are you sure you want to delete all completed tasks?"
    );

    if (!confirmDelete) return;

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
            .eq("student_id", mathStudentId);

        if (error) throw error;

        completedTasks = [];

        showTasks();

    } catch (error) {

        console.error(
            "Could not clear completed Mathematics tasks:",
            error
        );

        alert("Completed tasks could not be deleted. Please try again.");
    }
}


// ==========================================
// SHOW TASKS
// ==========================================

function showTasks() {

    let taskList = document.getElementById("task-list");
    let completedList = document.getElementById("completed-list");
    let counter = document.getElementById("task-counter");

    // TASK SUMMARY

    let total = tasks.length + completedTasks.length;

    let totalElement = document.getElementById("total-tasks");
    let pendingElement = document.getElementById("pending-tasks");
    let completedElement = document.getElementById("completed-tasks");

    if (totalElement) {
        totalElement.textContent = total;
    }

    if (pendingElement) {
        pendingElement.textContent = tasks.length;
    }

    if (completedElement) {
        completedElement.textContent = completedTasks.length;
    }

    // TASK PROGRESS

    let progress = total === 0
        ? 0
        : Math.round((completedTasks.length / total) * 100);

    let progressText =
        document.getElementById("task-progress-text");

    let progressFill =
        document.getElementById("task-progress-fill");

    if (progressText) {
        progressText.textContent = progress + "%";
    }

    if (progressFill) {
        progressFill.style.width = progress + "%";
    }

    if (!taskList || !completedList) return;

    taskList.innerHTML = "";
    completedList.innerHTML = "";

    if (counter) {
        counter.textContent =
            tasks.length + " tasks remaining";
    }

    // TODAY'S DATE

    let now = new Date();

    let today =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");

    // TOMORROW'S DATE

    let tomorrowDate = new Date();

    tomorrowDate.setDate(
        tomorrowDate.getDate() + 1
    );

    let tomorrow =
        tomorrowDate.getFullYear() + "-" +
        String(tomorrowDate.getMonth() + 1).padStart(2, "0") + "-" +
        String(tomorrowDate.getDate()).padStart(2, "0");

    // DISPLAY PENDING TASKS

    tasks.forEach(function(task, index) {

        let newTask = document.createElement("li");

        // CHECKBOX

        let checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        // TASK NAME

        let taskName = document.createElement("span");

        taskName.textContent = task.text;

        // PRIORITY

        let priority = document.createElement("span");

        priority.textContent =
            task.priority.toUpperCase();

        priority.className =
            "priority-" + task.priority;

        // DUE DATE

        let date = document.createElement("span");

        if (task.dueDate) {
            date.textContent = " | Due: " + task.dueDate;
        } else {
            date.textContent = " | No deadline";
        }

        // DEADLINE WARNINGS

        let warning = document.createElement("strong");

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
                    .eq("student_id", mathStudentId);

                if (error) throw error;

                task.text = newText.trim();

                showTasks();

            } catch (error) {

                console.error(
                    "Could not update Mathematics task:",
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

            try {

                const { error } = await window.StudyPilotSupabase
                    .from("tasks")
                    .delete()
                    .eq("id", task.id)
                    .eq("student_id", mathStudentId);

                if (error) throw error;

                tasks.splice(index, 1);

                showTasks();

            } catch (error) {

                console.error(
                    "Could not delete Mathematics task:",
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
                    .eq("student_id", mathStudentId)
                    .select()
                    .single();

                if (error) throw error;

                const completedTask = formatMathTask(data);

                completedTasks.push(completedTask);

                if (window.StudyPilotTaskTracker) {
                    window.StudyPilotTaskTracker.recordTaskCompleted(
                        completedTask,
                        "Mathematics"
                    );
                }

                tasks.splice(index, 1);

                showTasks();

            } catch (error) {

                console.error(
                    "Could not complete Mathematics task:",
                    error
                );

                checkbox.checked = false;
                checkbox.disabled = false;

                alert("Your task could not be completed. Please try again.");
            }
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

    // DISPLAY COMPLETED TASKS

    completedTasks.forEach(function(task) {

        let newTask = document.createElement("li");

        let taskText =
            typeof task === "string"
                ? task
                : task.text;

        newTask.textContent = "✓ " + taskText;

        completedList.appendChild(newTask);
    });
}


// ==========================================
// PRIORITY DROPDOWN COLORS
// ==========================================

let prioritySelect =
    document.getElementById("task-priority");


function updatePriorityColor() {

    if (!prioritySelect) return;

    prioritySelect.classList.remove(
        "priority-high",
        "priority-medium",
        "priority-low"
    );

    prioritySelect.classList.add(
        "priority-" + prioritySelect.value
    );
}


if (prioritySelect) {

    prioritySelect.addEventListener(
        "change",
        updatePriorityColor
    );

    updatePriorityColor();
}


// ==========================================
// DAILY CHECKLIST
// ==========================================

let dailyTasks =
    JSON.parse(localStorage.getItem("dailyTasks")) || [];

let dailyTaskHistory =
    JSON.parse(localStorage.getItem("dailyTaskHistory")) || [];

let checklistDate =
    localStorage.getItem("checklistDate");


function saveDailyTasks() {

    localStorage.setItem(
        "dailyTasks",
        JSON.stringify(dailyTasks)
    );

    localStorage.setItem(
        "dailyTaskHistory",
        JSON.stringify(dailyTaskHistory)
    );

    localStorage.setItem(
        "checklistDate",
        checklistDate
    );
}


function getTodayDate() {

    let today = new Date();

    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
}


function checkNewDay() {

    let today = getTodayDate();

    if (checklistDate !== today) {

        if (checklistDate !== null && dailyTasks.length > 0) {

            dailyTaskHistory.unshift({
                date: checklistDate,
                tasks: dailyTasks
            });
        }

        dailyTasks = [];

        checklistDate = today;

        saveDailyTasks();
    }
}


function addDailyTask() {

    let input =
        document.getElementById("daily-task-input");

    if (!input) return;

    let taskText = input.value.trim();

    if (taskText === "") {
        alert("Please enter a goal!");
        return;
    }

    dailyTasks.push({
        text: taskText,
        completed: false
    });

    input.value = "";

    saveDailyTasks();

    showDailyTasks();
}


function deleteDailyTask(index) {

    dailyTasks.splice(index, 1);

    saveDailyTasks();

    showDailyTasks();
}


function toggleDailyTask(index) {

    dailyTasks[index].completed =
        !dailyTasks[index].completed;

    saveDailyTasks();

    showDailyTasks();
}


function showDailyTasks() {

    let taskList =
        document.getElementById("daily-task-list");

    let completedList =
        document.getElementById("completed-goals-list");

    let counter =
        document.getElementById("daily-task-counter");

    if (!taskList || !completedList || !counter) return;

    taskList.innerHTML = "";
    completedList.innerHTML = "";

    dailyTasks.forEach(function(task, index) {

        let item = document.createElement("li");

        let checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            toggleDailyTask(index);
        });

        let text = document.createElement("span");

        text.textContent = task.text;

        let editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {

            let newText = prompt(
                "Edit your goal:",
                task.text
            );

            if (newText !== null && newText.trim() !== "") {

                dailyTasks[index].text = newText.trim();

                saveDailyTasks();

                showDailyTasks();
            }
        });

        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteDailyTask(index);
        });

        item.appendChild(checkbox);
        item.appendChild(text);
        item.appendChild(editButton);
        item.appendChild(deleteButton);

        if (task.completed) {
            completedList.appendChild(item);
        } else {
            taskList.appendChild(item);
        }
    });

    let completed = dailyTasks.filter(function(task) {
        return task.completed;
    }).length;

    counter.textContent =
        completed + " of " +
        dailyTasks.length +
        " goals completed";

    if (completedList.children.length === 0) {
        completedList.innerHTML =
            "<li>No completed goals yet.</li>";
    }
}


function showDailyTaskHistory() {

    let history =
        document.getElementById("daily-task-history");

    if (!history) return;

    history.innerHTML = "";

    if (dailyTaskHistory.length === 0) {

        history.textContent =
            "No previous checklists yet.";

        return;
    }

    dailyTaskHistory.forEach(function(day) {

        let section = document.createElement("div");

        let heading = document.createElement("h3");

        heading.textContent = day.date;

        let list = document.createElement("ul");

        day.tasks.forEach(function(task) {

            let item = document.createElement("li");

            item.textContent =
                (task.completed ? "✓ " : "○ ") +
                task.text;

            list.appendChild(item);
        });

        section.appendChild(heading);
        section.appendChild(list);

        history.appendChild(section);
    });
}


// ==========================================
// PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", async function() {

    // LOAD TASKS FROM SUPABASE

    try {

        await loadMathTasks();

        showTasks();

    } catch (error) {

        console.error(
            "Mathematics tasks failed to load:",
            error
        );

        alert(
            "Could not load your Mathematics tasks. Please refresh the page."
        );
    }

    // PREVENT PAST DUE DATES

    let dateInput =
        document.getElementById("task-date");

    if (dateInput) {
        dateInput.min = getTodayDate();
    }

    // SUBJECT PROGRESS SELECTOR

    let subjectSelect =
        document.getElementById("subject-select");

    if (subjectSelect) {

        subjectSelect.addEventListener("change", function() {

            let subject = this.value;

            if (subject === "") {

                document.getElementById("progress-text").textContent =
                    "Choose a subject";

                document.getElementById("progress-fill").style.width =
                    "0%";

                return;
            }

            document.getElementById("progress-text").textContent =
                subject + ": " +
                subjectProgress[subject] +
                "% completed";

            document.getElementById("progress-fill").style.width =
                subjectProgress[subject] + "%";
        });
    }

    // DAILY CHECKLIST

    checkNewDay();

    showDailyTasks();

    showDailyTaskHistory();
});


// ==========================================
// MATHEMATICS QUICK NOTES
// ==========================================

let mathNotes =
    JSON.parse(localStorage.getItem("mathNotes")) || [];

let editingMathNoteIndex = null;


// SAVE NOTES

function saveMathNotes() {

    localStorage.setItem(
        "mathNotes",
        JSON.stringify(mathNotes)
    );
}


// DISPLAY NOTES

function showMathNotes() {

    let notesList =
        document.getElementById("math-notes-list");

    if (!notesList) return;

    notesList.innerHTML = "";

    if (mathNotes.length === 0) {

        let emptyMessage = document.createElement("li");

        emptyMessage.textContent =
            "No notes yet. Add your first note above!";

        notesList.appendChild(emptyMessage);

        return;
    }

    mathNotes.forEach(function(note, index) {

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
            editMathNote(index);
        });

        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteMathNote(index);
        });

        noteCard.appendChild(heading);
        noteCard.appendChild(content);
        noteCard.appendChild(editButton);
        noteCard.appendChild(deleteButton);

        notesList.appendChild(noteCard);
    });
}


// ADD OR UPDATE NOTE

function saveMathNote() {

    let titleInput =
        document.getElementById("math-note-title");

    let contentInput =
        document.getElementById("math-note-content");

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

    if (editingMathNoteIndex === null) {

        mathNotes.unshift({
            title: title,
            content: content
        });

    } else {

        mathNotes[editingMathNoteIndex] = {
            title: title,
            content: content
        };
    }

    saveMathNotes();

    showMathNotes();

    cancelMathNoteEdit();
}


// EDIT NOTE

function editMathNote(index) {

    let titleInput =
        document.getElementById("math-note-title");

    let contentInput =
        document.getElementById("math-note-content");

    if (!titleInput || !contentInput) return;

    editingMathNoteIndex = index;

    titleInput.value = mathNotes[index].title;

    contentInput.value = mathNotes[index].content;

    document.getElementById("save-math-note").textContent =
        "Update Note";

    document.getElementById("cancel-math-note").style.display =
        "inline-block";

    titleInput.focus();
}


// CANCEL EDITING

function cancelMathNoteEdit() {

    let titleInput =
        document.getElementById("math-note-title");

    let contentInput =
        document.getElementById("math-note-content");

    let saveButton =
        document.getElementById("save-math-note");

    let cancelButton =
        document.getElementById("cancel-math-note");

    editingMathNoteIndex = null;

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

function deleteMathNote(index) {

    if (!confirm("Are you sure you want to delete this note?")) {
        return;
    }

    mathNotes.splice(index, 1);

    saveMathNotes();

    showMathNotes();
}


// INITIALIZE QUICK NOTES

document.addEventListener("DOMContentLoaded", function() {

    showMathNotes();

    let saveButton =
        document.getElementById("save-math-note");

    let cancelButton =
        document.getElementById("cancel-math-note");

    if (saveButton) {
        saveButton.addEventListener("click", saveMathNote);
    }

    if (cancelButton) {
        cancelButton.addEventListener(
            "click",
            cancelMathNoteEdit
        );
    }
});