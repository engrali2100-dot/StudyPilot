
(() => {
    "use strict";

    // ==========================================
    // SOCIAL STUDIES - SUPABASE TASK MANAGER
    // ==========================================

    const SOCIAL_SUBJECT_ID = 6;
    const NOTES_KEY = "socialNotes";

    let tasks = [];
    let completedTasks = [];
    let socialStudentId = null;

    const supabase = window.StudyPilotSupabase;

    // ==========================================
    // FORMAT DATABASE TASK
    // ==========================================

    function formatSocialTask(row) {
        return {
            id: row.id,
            text: row.title,
            dueDate: row.due_date || "",
            priority: row.priority || "medium",
            createdAt: row.created_at,
            completedAt: row.completed_at,
            subject: "Social Studies"
        };
    }

    // ==========================================
    // LOAD TASKS FROM SUPABASE
    // ==========================================

    async function loadSocialTasks() {
        try {
            if (!supabase) {
                throw new Error("Supabase connection is unavailable.");
            }

            const { data: { user }, error: authError } =
                await supabase.auth.getUser();

            if (authError) throw authError;

            if (!user) {
                throw new Error("No authenticated student found.");
            }

            socialStudentId = user.id;

            const { data, error } = await supabase
                .from("tasks")
                .select("*")
                .eq("student_id", socialStudentId)
                .eq("subject_id", SOCIAL_SUBJECT_ID)
                .order("created_at", { ascending: true });

            if (error) throw error;

            tasks = [];
            completedTasks = [];

            data.forEach(row => {
                const task = formatSocialTask(row);

                if (row.is_completed) {
                    completedTasks.push(task);
                } else {
                    tasks.push(task);
                }
            });

            console.log(
                "Social Studies tasks loaded from Supabase:",
                data.length
            );

        } catch (error) {
            console.error("Social Studies loading error:", error);
            alert("Could not load Social Studies tasks. Please refresh.");
        }
    }

    // ==========================================
    // TRACKER HELPERS
    // ==========================================

    function trackCreated(task) {
        if (typeof window.recordTaskCreated === "function") {
            window.recordTaskCreated(task, "Social Studies");
        }
    }

    function trackCompleted(task) {
        if (typeof window.recordTaskCompleted === "function") {
            window.recordTaskCompleted(task, "Social Studies");
        }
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

    async function addTask() {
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

        if (!socialStudentId) {
            alert("Student account not found. Please refresh.");
            return;
        }

        const newTaskData = {
            student_id: socialStudentId,
            subject_id: SOCIAL_SUBJECT_ID,
            title: text,
            due_date: dateInput && dateInput.value
                ? dateInput.value
                : null,
            priority: priorityInput &&
                ["high", "medium", "low"].includes(priorityInput.value)
                    ? priorityInput.value
                    : "medium",
            is_completed: false
        };

        try {
            const { data, error } = await supabase
                .from("tasks")
                .insert(newTaskData)
                .select()
                .single();

            if (error) throw error;

            const newTask = formatSocialTask(data);
            tasks.push(newTask);

            trackCreated(newTask);

            input.value = "";

            if (dateInput) dateInput.value = "";
            if (priorityInput) priorityInput.value = "medium";

            showTasks();
            input.focus();

        } catch (error) {
            console.error("Social Studies add error:", error);
            alert("Could not add task. Please try again.");
        }
    }

    // ==========================================
    // EDIT TASK
    // ==========================================

    async function editTask(index) {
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

        try {
            const { data, error } = await supabase
                .from("tasks")
                .update({
                    title: newText.trim(),
                    due_date: newDate.trim() || null,
                    priority: priority
                })
                .eq("id", task.id)
                .eq("student_id", socialStudentId)
                .eq("subject_id", SOCIAL_SUBJECT_ID)
                .select()
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                throw new Error("Task was not found or could not be updated.");
            }

            tasks[index] = formatSocialTask(data);

            showTasks();

        } catch (error) {
            console.error("Social Studies edit error:", error);
            alert("Could not update task. Please try again.");
        }
    }

    // ==========================================
    // DELETE TASK
    // ==========================================

    async function deleteTask(index) {
        const task = tasks[index];
        if (!task) return;

        if (!confirm("Delete this task?")) return;

        try {
            const { error } = await supabase
                .from("tasks")
                .delete()
                .eq("id", task.id)
                .eq("student_id", socialStudentId)
                .eq("subject_id", SOCIAL_SUBJECT_ID);

            if (error) throw error;

            tasks.splice(index, 1);
            showTasks();

        } catch (error) {
            console.error("Social Studies delete error:", error);
            alert("Could not delete task. Please try again.");
        }
    }

    // ==========================================
    // COMPLETE TASK
    // ==========================================

    async function completeTask(index) {
        const task = tasks[index];
        if (!task) return;

        try {
            const { data, error } = await supabase
                .from("tasks")
                .update({
                    is_completed: true,
                    completed_at: new Date().toISOString()
                })
                .eq("id", task.id)
                .eq("student_id", socialStudentId)
                .eq("subject_id", SOCIAL_SUBJECT_ID)
                .select()
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                throw new Error("Task was not found or could not be completed.");
            }

            const completedTask = formatSocialTask(data);

            tasks.splice(index, 1);
            completedTasks.push(completedTask);

            trackCompleted(completedTask);

            showTasks();

        } catch (error) {
            console.error("Social Studies completion error:", error);
            alert("Could not complete task. Please try again.");
        }
    }

    // ==========================================
    // CLEAR COMPLETED TASKS
    // ==========================================

    async function clearCompletedTasks() {
        if (completedTasks.length === 0) {
            alert("There are no completed tasks!");
            return;
        }

        if (!confirm("Delete all completed tasks?")) return;

        try {
            const completedIds = completedTasks.map(task => task.id);

            const { error } = await supabase
                .from("tasks")
                .delete()
                .in("id", completedIds)
                .eq("student_id", socialStudentId)
                .eq("subject_id", SOCIAL_SUBJECT_ID);

            if (error) throw error;

            completedTasks = [];
            showTasks();

        } catch (error) {
            console.error("Social Studies clear error:", error);
            alert("Could not clear completed tasks. Please try again.");
        }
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
            item.textContent = "✓ " + task.text;
            completedList.appendChild(item);
        });

        updateDashboard();
    }

    // ==========================================
    // QUICK NOTES - LOCAL STORAGE
    // ==========================================

    function loadNotes() {
        try {
            const data = localStorage.getItem(NOTES_KEY);
            const notes = data === null ? [] : JSON.parse(data);

            if (!Array.isArray(notes)) return [];

            return notes.map(note => {
                if (typeof note === "string") {
                    return { title: "Note", content: note };
                }

                return {
                    title: note.title || "",
                    content: note.content || ""
                };
            });

        } catch (error) {
            console.error("Social Notes loading error:", error);
            return [];
        }
    }

    let socialNotes = loadNotes();
    let editingNoteIndex = null;

    function saveSocialNotes() {
        try {
            localStorage.setItem(NOTES_KEY, JSON.stringify(socialNotes));
            return true;
        } catch (error) {
            console.error("Social Notes saving error:", error);
            alert("Could not save your note. Check browser storage.");
            return false;
        }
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
                const titleInput =
                    document.getElementById("social-note-title");

                const contentInput =
                    document.getElementById("social-note-content");

                if (!titleInput || !contentInput) return;

                titleInput.value = note.title;
                contentInput.value = note.content;

                editingNoteIndex = index;

                const saveButton =
                    document.getElementById("save-social-note");

                const cancelButton =
                    document.getElementById("cancel-social-note");

                if (saveButton) saveButton.textContent = "Update Note";
                if (cancelButton) {
                    cancelButton.style.display = "inline-block";
                }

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
        const titleInput =
            document.getElementById("social-note-title");

        const contentInput =
            document.getElementById("social-note-content");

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

        const saveButton =
            document.getElementById("save-social-note");

        const cancelButton =
            document.getElementById("cancel-social-note");

        if (saveButton) saveButton.textContent = "Save Note";
        if (cancelButton) cancelButton.style.display = "none";

        showSocialNotes();
    }

    function cancelSocialNoteEdit() {
        const titleInput =
            document.getElementById("social-note-title");

        const contentInput =
            document.getElementById("social-note-content");

        if (titleInput) titleInput.value = "";
        if (contentInput) contentInput.value = "";

        editingNoteIndex = null;

        const saveButton =
            document.getElementById("save-social-note");

        const cancelButton =
            document.getElementById("cancel-social-note");

        if (saveButton) saveButton.textContent = "Save Note";
        if (cancelButton) cancelButton.style.display = "none";
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================

    async function initializeSocialStudies() {
        const dateInput = document.getElementById("task-date");

        if (dateInput) {
            dateInput.min = getDateString(new Date());
        }

        const saveButton =
            document.getElementById("save-social-note");

        const cancelButton =
            document.getElementById("cancel-social-note");

        if (saveButton) {
            saveButton.addEventListener("click", saveSocialNote);
        }

        if (cancelButton) {
            cancelButton.addEventListener(
                "click",
                cancelSocialNoteEdit
            );
        }

        await loadSocialTasks();

        showTasks();
        showSocialNotes();

        console.log(
            "StudyPilot Social Studies initialized successfully."
        );
    }

    // ==========================================
    // HTML BUTTON ACCESS
    // ==========================================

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
