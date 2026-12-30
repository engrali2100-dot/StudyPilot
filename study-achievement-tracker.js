// ==========================================
// STUDYPILOT - SHARED TASK ACHIEVEMENT TRACKER
// ==========================================

(function() {

    const HISTORY_KEY = "studyPilotTaskHistory";

    function getHistory() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(HISTORY_KEY)
            );

            return Array.isArray(saved) ? saved : [];

        } catch (error) {
            return [];
        }
    }

    function saveHistory(history) {
        localStorage.setItem(
            HISTORY_KEY,
            JSON.stringify(history)
        );
    }

    function recordTaskCreated(task, subject) {

        const history = getHistory();

        task = task && typeof task === "object" ? task : {};

        history.push({
            type: "created",
            text: task.text || "Untitled task",
            subject: subject || task.subject || "Unknown",
            createdAt: Date.now()
        });

        saveHistory(history);
    }

    function recordTaskCompleted(task, subject) {

        const history = getHistory();

        task = task && typeof task === "object" ? task : {};

        history.push({
            type: "completed",
            text: task.text || "Untitled task",
            subject: subject || task.subject || "Unknown",
            dueDate: task.dueDate || "",
            priority: task.priority || "medium",
            createdAt: task.createdAt || null,
            completedAt: new Date().toISOString()
        });

        saveHistory(history);
    }

    function getTaskStatistics() {

        const history = getHistory();

        const created = history.filter(function(item) {
            return item.type === "created";
        });

        const completed = history.filter(function(item) {
            return item.type === "completed";
        });

        return {
            created: created.length,
            completed: completed.length,
            history: history
        };
    }

    window.StudyPilotTaskTracker = {
        recordTaskCreated: recordTaskCreated,
        recordTaskCompleted: recordTaskCompleted,
        getTaskStatistics: getTaskStatistics
    };

})();