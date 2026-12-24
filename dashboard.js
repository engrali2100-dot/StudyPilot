document.addEventListener("DOMContentLoaded", function() {

    const examsContainer = document.getElementById(
        "dashboard-exams-list"
    );

    const STORAGE_KEY = "studyPilotExams";

    let exams = [];

    try {
        const savedExams = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (Array.isArray(savedExams)) {
            exams = savedExams;
        }

    } catch (error) {
        exams = [];
    }
function displayDashboardExams() {

    examsContainer.innerHTML = "";
    exams = exams.filter(function(exam) {
    return new Date(exam.date) > new Date();
});

    if (exams.length === 0) {
        const message = document.createElement("p");

        message.textContent =
            "No upcoming exams. Enjoy your study time!";

        examsContainer.appendChild(message);
        return;
    }
    exams.sort(function(a, b) {
    return new Date(a.date) - new Date(b.date);
});

exams.forEach(function(exam) {

    const examCard = document.createElement("div");

    const examName = document.createElement("h3");
    examName.textContent = exam.name;

    const examSubject = document.createElement("p");
    examSubject.textContent = "Subject: " + exam.subject;

    const examDate = document.createElement("p");
    examDate.textContent =
        new Date(exam.date).toLocaleString();

    examCard.appendChild(examName);
    examCard.appendChild(examSubject);
    examCard.appendChild(examDate);

    examsContainer.appendChild(examCard);

});

}
displayDashboardExams();
function getDashboardStudySessions() {

    const subjects = [
        "Mathematics",
        "Science",
        "English",
        "French",
        "Arabic",
        "Social Studies"
    ];

    let totalSessions = 0;

    subjects.forEach(function(subject) {

        try {
            const saved = JSON.parse(
                localStorage.getItem("studyTimerState_" + subject)
            );

            if (saved) {
                totalSessions += Number(saved.sessions) || 0;
            }

        } catch (error) {
            console.warn(error);
        }

    });

    return totalSessions;
}

const sessionsCount = document.getElementById("study-sessions-count");

if (sessionsCount) {
    sessionsCount.textContent = getDashboardStudySessions();
}
const achievementsCount = document.getElementById(
    "unlocked-achievements-count"
);

let unlockedAchievements = [];

try {
    unlockedAchievements = JSON.parse(
        localStorage.getItem("studyPilotUnlockedAchievements")
    ) || [];
} catch (error) {
    unlockedAchievements = [];
}

if (achievementsCount) {
    achievementsCount.textContent =
        unlockedAchievements.length + " / 6";
}
// ==========================================
// TASK COUNTERS
// ==========================================

function updateDashboardTaskCounts() {

    const subjects = [
        "math",
        "science",
        "english",
        "french",
        "arabic",
        "socialStudies"
    ];

    let totalPending = 0;
    let totalCompleted = 0;

    subjects.forEach(function(subject) {

        try {
            const pending = JSON.parse(
                localStorage.getItem(subject + "Tasks")
            ) || [];

            const completed = JSON.parse(
                localStorage.getItem("completed" +
                subject.charAt(0).toUpperCase() +
                subject.slice(1) + "Tasks")
            ) || [];

            totalPending += Array.isArray(pending)
                ? pending.length : 0;

            totalCompleted += Array.isArray(completed)
                ? completed.length : 0;

        } catch (error) {
            console.warn(error);
        }

    });

    document.getElementById("pending-tasks-count").textContent =
        totalPending;

    document.getElementById("completed-tasks-count").textContent =
        totalCompleted;
}

updateDashboardTaskCounts();
// Automatically update counters when tasks change in another tab
window.addEventListener("storage", function(event) {

    if (
        event.key &&
        (
            event.key.endsWith("Tasks") ||
            event.key.startsWith("completed")
        )
    ) {
        updateDashboardTaskCounts();
    }

});
});