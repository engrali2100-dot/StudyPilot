
"use strict";

// ==========================================
// STUDYPILOT - LOCAL TASK MIGRATION
// ==========================================

(function () {

    const MIGRATION_VERSION = "v1";

    // Each subject's real localStorage keys and Supabase ID
    const SUBJECTS = [
        {
            name: "Mathematics",
            id: 1,
            pendingKey: "mathTasks",
            completedKey: "completedMathTasks"
        },
        {
            name: "Science",
            id: 2,
            pendingKey: "scienceTasks",
            completedKey: "completedScienceTasks"
        },
        {
            name: "English",
            id: 3,
            pendingKey: "englishTasks",
            completedKey: "completedEnglishTasks"
        },
        {
            name: "French",
            id: 4,
            pendingKey: "frenchTasks",
            completedKey: "completedFrenchTasks"
        },
        {
            name: "Arabic",
            id: 5,
            pendingKey: "arabicTasks",
            completedKey: "completedArabicTasks"
        },
        {
            name: "Social Studies",
            id: 6,
            pendingKey: "socialTasks",
            completedKey: "completedSocialTasks"
        }
    ];

    const ID_MAP_KEY = "studyPilotTaskMigrationIds_v1";

    // ==========================================
    // READ LOCAL DATA SAFELY
    // ==========================================

    function readTasks(key) {
        try {
            const data = localStorage.getItem(key);

            if (!data) return [];

            const parsed = JSON.parse(data);

            return Array.isArray(parsed) ? parsed : [];

        } catch (error) {
            console.error("Could not read tasks:", key, error);
            throw error;
        }
    }

    // ==========================================
    // NORMALIZE TASK INFORMATION
    // ==========================================

    function normalizeDate(value) {
        if (!value) return null;

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return null;
        }

        return date.toISOString();
    }

    function normalizeTask(rawTask, completed) {

        const task =
            typeof rawTask === "string"
                ? { text: rawTask }
                : rawTask;

        if (!task || typeof task !== "object") {
            return null;
        }

        const text = String(
            task.text || (typeof rawTask === "string"
                ? rawTask
                : "Untitled task")
        ).trim();

        if (!text) return null;

        const priority = ["high", "medium", "low"].includes(
            task.priority
        )
            ? task.priority
            : "medium";

        return {
            title: text,
            due_date: task.dueDate || null,
            priority: priority,
            is_completed: completed,
            created_at: normalizeDate(task.createdAt),
            completed_at: completed
                ? normalizeDate(task.completedAt)
                : null
        };
    }

    // ==========================================
    // STABLE MIGRATION IDENTIFIERS
    // ==========================================

    function createLocalId() {

        if (window.crypto && window.crypto.randomUUID) {
            return window.crypto.randomUUID();
        }

        return "task-" +
            Date.now().toString(36) + "-" +
            Math.random().toString(36).slice(2);
    }

    function loadIdMap() {

        try {
            return JSON.parse(
                localStorage.getItem(ID_MAP_KEY)
            ) || {};

        } catch (error) {
            console.error("Migration ID map error:", error);
            return {};
        }
    }

    function getLocalId(idMap, mapKey, signature, occurrence) {

        if (!idMap[mapKey]) {
            idMap[mapKey] = {};
        }

        if (!idMap[mapKey][signature]) {
            idMap[mapKey][signature] = [];
        }

        const ids = idMap[mapKey][signature];

        if (!ids[occurrence]) {
            ids[occurrence] = createLocalId();
        }

        return ids[occurrence];
    }

    // ==========================================
    // BUILD MIGRATION ROWS
    // ==========================================

    function buildRows(studentId) {

        const idMap = loadIdMap();
        const rows = [];

        SUBJECTS.forEach(function (subject) {

            const pending = readTasks(subject.pendingKey);
            const completed = readTasks(subject.completedKey);

            const taskGroups = [
                {
                    tasks: pending,
                    completed: false,
                    key: subject.pendingKey
                },
                {
                    tasks: completed,
                    completed: true,
                    key: subject.completedKey
                }
            ];

            taskGroups.forEach(function (group) {

                const occurrences = {};

                group.tasks.forEach(function (rawTask) {

                    const normalized = normalizeTask(
                        rawTask,
                        group.completed
                    );

                    if (!normalized) return;

                    const signature = JSON.stringify(normalized);

                    const occurrence = occurrences[signature] || 0;

                    occurrences[signature] = occurrence + 1;

                    const localTaskId = getLocalId(
                        idMap,
                        group.key,
                        signature,
                        occurrence
                    );

                    rows.push({
                        student_id: studentId,
                        subject_id: subject.id,
                        title: normalized.title,
                        due_date: normalized.due_date,
                        priority: normalized.priority,
                        is_completed: normalized.is_completed,
                        local_task_id: localTaskId,

                        ...(normalized.created_at
                            ? { created_at: normalized.created_at }
                            : {}),

                        ...(normalized.completed_at
                            ? { completed_at: normalized.completed_at }
                            : {})
                    });

                });

            });

        });

        // Save IDs BEFORE uploading.
        // This allows retries to reuse the same identifiers.
        localStorage.setItem(
            ID_MAP_KEY,
            JSON.stringify(idMap)
        );

        return rows;
    }

    // ==========================================
    // MAIN MIGRATION FUNCTION
    // ==========================================

    async function migrate(studentId) {

        if (!studentId) {
            throw new Error("Student ID is missing.");
        }

        const migrationKey =
            "studyPilotTasksMigrated_" +
            MIGRATION_VERSION + "_" +
            studentId;

        // Avoid repeating a successful migration.
        if (localStorage.getItem(migrationKey) === "true") {
            console.log("StudyPilot tasks already migrated.");
            return {
                success: true,
                alreadyMigrated: true
            };
        }

        const supabaseClient = window.StudyPilotSupabase;

        if (!supabaseClient) {
            throw new Error("Supabase client is unavailable.");
        }

        console.log("Starting StudyPilot task migration...");

        const rows = buildRows(studentId);

        if (rows.length === 0) {

            localStorage.setItem(migrationKey, "true");

            console.log("No existing tasks to migrate.");

            return {
                success: true,
                migrated: 0
            };
        }

        // Upload all tasks in one operation.
        // The unique index prevents duplicate local task IDs.
        const { data, error } = await supabaseClient
            .from("tasks")
            .upsert(rows, {
                onConflict: "student_id,local_task_id"
            });

        if (error) {
            console.error("Task migration failed:", error);
            throw error;
        }

        // Mark complete only after Supabase confirms success.
        localStorage.setItem(migrationKey, "true");

        console.log(
            "StudyPilot migration completed:",
            rows.length,
            "tasks."
        );

        return {
            success: true,
            migrated: rows.length
        };
    }

    // Make the migration function available to auth-guard.js.
    window.StudyPilotTaskMigration = {
        migrate: migrate
    };

    console.log("StudyPilot migration engine loaded.");

})();
