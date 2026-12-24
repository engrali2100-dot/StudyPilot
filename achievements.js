
// ==========================================
// STUDYPILOT - SHARED ACHIEVEMENT SYSTEM
// ==========================================

const subjects = [
    "Mathematics",
    "Science",
    "English",
    "French",
    "Arabic",
    "Social Studies"
];

// GET TOTAL COMPLETED SESSIONS

function getTotalSessions() {
    let total = 0;

    subjects.forEach(subject => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("studyTimerState_" + subject)
            );

            if (
                saved &&
                Number.isFinite(Number(saved.achievementSessions))
            ) {
                total += Math.max(
                    0,
                    Number(saved.achievementSessions)
                );
            }
        } catch (error) {
            console.warn("Could not read timer data:", subject);
        }
    });

    return total;
}
// GET SUBJECTS WITH COMPLETED SESSIONS

function getCompletedSubjects() {
    return subjects.filter(subject => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("studyTimerState_" + subject)
            );

            return saved && Number(saved.achievementSessions) > 0;
        } catch (error) {
            return false;
        }
    });
}

// UPDATE A BADGE

function updateBadge(cardId, statusId, unlocked) {
    const status = document.getElementById(statusId);

    if (!status) return;

    // Find the badge card automatically
    const card = cardId
        ? document.getElementById(cardId)
        : status.closest(".achievement-card");

    if (card) {
        card.classList.toggle("unlocked", unlocked);
    }

    status.textContent = unlocked
        ? "🏆 Unlocked!"
        : "🔒 Locked";
}

// UPDATE ALL ACHIEVEMENTS

function updateAchievements() {

    const total = getTotalSessions();
    const completedSubjects = getCompletedSubjects();

    const achievements = {
        firstSession: total >= 1,
        fiveSessions: total >= 5,
        bookworm: total >= 10,
        dedicated: total >= 25,
        expert: total >= 50,
        allRounder: completedSubjects.length === 6
    };

    // FULL ACHIEVEMENT CENTER

    updateBadge(
        "first-session-card",
        "first-session-status",
        achievements.firstSession
    );

    updateBadge(
        "five-sessions-card",
        "five-sessions-status",
        achievements.fiveSessions
    );

    updateBadge(
        "bookworm-card",
        "bookworm-status",
        achievements.bookworm
    );

    updateBadge(
        "dedicated-card",
        "dedicated-status",
        achievements.dedicated
    );

    updateBadge(
        "expert-card",
        "expert-status",
        achievements.expert
    );

    updateBadge(
        "all-rounder-card",
        "all-rounder-status",
        achievements.allRounder
    );

    // HOMEPAGE PREVIEW
    // These use the same achievement data.

    const unlockedCount = Object.values(achievements)
        .filter(Boolean).length;

    // UPDATE SUMMARY IF IT EXISTS

    const totalUnlocked = document.getElementById("total-unlocked");

    if (totalUnlocked) {
        totalUnlocked.textContent =
            unlockedCount + " / 6 Badges Unlocked";
    }

    const totalSessions = document.getElementById("total-sessions");

    if (totalSessions) {
        totalSessions.textContent =
            "Total study sessions: " + total;
    }

    const progressBar = document.getElementById(
        "achievement-progress-bar"
    );

    if (progressBar) {
        progressBar.style.width =
            (unlockedCount / 6 * 100) + "%";
    }
}

// INITIALIZE AND REFRESH

document.addEventListener("DOMContentLoaded", updateAchievements);

// Refresh when returning to the page
window.addEventListener("focus", updateAchievements);

// Refresh when timer data changes in another tab
window.addEventListener("storage", updateAchievements);
