
// ==========================================
// STUDYPILOT - SHARED STUDY TIMER
// ==========================================


// IDENTIFY CURRENT SUBJECT

function getTimerSubject() {
    const body = document.body;

    if (body.classList.contains("math-page")) return "Mathematics";
    if (body.classList.contains("science-page")) return "Science";
    if (body.classList.contains("english-page")) return "English";
    if (body.classList.contains("french-page")) return "French";
    if (body.classList.contains("arabic-page")) return "Arabic";
    if (body.classList.contains("social-page")) return "Social Studies";

    return "Mathematics";
}

const timerSubject = getTimerSubject();
const timerStorageKey = "studyTimerState_" + timerSubject;


// LOAD SAVED DATA SAFELY

function loadTimerData() {
    try {
        const saved = localStorage.getItem(timerStorageKey);
        return saved ? JSON.parse(saved) : null;
    } catch (error) {
        console.error("Timer data could not be loaded:", error);
        return null;
    }
}

let timerState = loadTimerData();

if (!timerState || typeof timerState !== "object") {
    timerState = {
        duration: 25,
        remaining: 1500,
        running: false,
        endAt: null,
        sessions: 0,
        achievementSessions: 0,
        activeSessionDuration: null
    };
}


// VALIDATE SAVED DATA

timerState.duration = Number(timerState.duration);

if (
    !Number.isInteger(timerState.duration) ||
    timerState.duration < 1 ||
    timerState.duration > 600
) {
    timerState.duration = 25;
}

timerState.remaining = Number(timerState.remaining);

if (
    !Number.isFinite(timerState.remaining) ||
    timerState.remaining < 0
) {
    timerState.remaining = timerState.duration * 60;
}

timerState.sessions = Math.max(
    0,
    Number(timerState.sessions) || 0
);

timerState.achievementSessions = Math.max(
    0,
    Number(timerState.achievementSessions) || 0
);

timerState.running = Boolean(timerState.running);

if (
    timerState.running &&
    !Number.isFinite(Number(timerState.activeSessionDuration))
) {
    timerState.activeSessionDuration = timerState.duration;
}

if (
    timerState.activeSessionDuration !== null &&
    !Number.isFinite(Number(timerState.activeSessionDuration))
) {
    timerState.activeSessionDuration = null;
}


// SAVE DATA

function saveTimerState() {
    try {
        localStorage.setItem(
            timerStorageKey,
            JSON.stringify(timerState)
        );
    } catch (error) {
        console.error("Timer data could not be saved:", error);
    }
}


// FORMAT TIME

function formatTimerTime(seconds) {
    seconds = Math.max(0, Math.floor(seconds));

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );
}


// UPDATE TIMER DISPLAY

function updateTimerDisplay() {
    const display = document.getElementById("study-timer-display");
    const sessionCount = document.getElementById("timer-session-count");
    const customInput = document.getElementById("study-timer-custom");

    const startButton = document.getElementById("timer-start");
    const pauseButton = document.getElementById("timer-pause");

    if (display) {
        display.textContent = formatTimerTime(timerState.remaining);
    }

    if (sessionCount) {
        sessionCount.textContent = timerState.sessions;
    }

    if (customInput) {
        customInput.value = timerState.duration;
        customInput.disabled = timerState.running;
    }

    if (startButton) {
        startButton.disabled = timerState.running;
    }

    if (pauseButton) {
        pauseButton.disabled = !timerState.running;
    }
}


// ==========================================
// ACHIEVEMENTS
// ==========================================

function checkNewAchievements() {
    const badgeNames = {
        firstSession: "First Steps",
        fiveSessions: "Getting Serious",
        bookworm: "Bookworm",
        dedicated: "Dedicated Learner",
        expert: "Study Expert",
        allRounder: "All-Rounder"
    };

    const subjects = [
        "Mathematics",
        "Science",
        "English",
        "French",
        "Arabic",
        "Social Studies"
    ];

    let total = 0;
    let completedSubjects = 0;

    subjects.forEach(function(subject) {
        try {
            const saved = JSON.parse(
                localStorage.getItem("studyTimerState_" + subject)
            );

            const count = Number(saved?.achievementSessions) || 0;

            total += count;

            if (count > 0) {
                completedSubjects++;
            }

        } catch (error) {
            console.warn("Could not read achievements for " + subject, error);
        }
    });

    const unlocked = [];

    if (total >= 1) unlocked.push("firstSession");
    if (total >= 5) unlocked.push("fiveSessions");
    if (total >= 10) unlocked.push("bookworm");
    if (total >= 25) unlocked.push("dedicated");
    if (total >= 50) unlocked.push("expert");

    if (completedSubjects === 6) {
        unlocked.push("allRounder");
    }

    const storageKey = "studyPilotUnlockedAchievements";

    let previous = [];

    try {
        previous = JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch (error) {
        previous = [];
    }

    const newBadges = unlocked.filter(function(badge) {
        return !previous.includes(badge);
    });

    try {
        localStorage.setItem(storageKey, JSON.stringify(unlocked));
    } catch (error) {
        console.error("Could not save achievements:", error);
    }

    newBadges.forEach(function(badge) {
        alert(
            "🏆 CONGRATULATIONS! 🏆\n\n" +
            "You've unlocked: " + badgeNames[badge] + "!"
        );
    });
}


// ==========================================
// FINISH SESSION
// ==========================================

function finishTimerSession() {
    const qualifiesForAchievement =
        Number(timerState.activeSessionDuration) >= 20;

    timerState.running = false;
    timerState.remaining = 0;
    timerState.endAt = null;

    timerState.sessions++;

    if (qualifiesForAchievement) {
        timerState.achievementSessions++;
    }

    timerState.activeSessionDuration = null;

    saveTimerState();
    updateTimerDisplay();

    alert("Great work! Your study session is complete! 🎉");

    checkNewAchievements();
}


// ==========================================
// COUNTDOWN
// ==========================================

let timerInterval = null;

function updateTimerCountdown() {
    if (!timerState.running || !timerState.endAt) {
        return;
    }

    const remainingMilliseconds = timerState.endAt - Date.now();

    timerState.remaining = Math.max(
        0,
        Math.ceil(remainingMilliseconds / 1000)
    );

    if (timerState.remaining <= 0) {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }

        finishTimerSession();
        return;
    }

    saveTimerState();
    updateTimerDisplay();
}


// ==========================================
// START TIMER
// ==========================================

function startStudyTimer() {
    if (timerState.running) return;

    if (timerState.remaining <= 0) {
        timerState.remaining = timerState.duration * 60;
    }

    if (timerState.activeSessionDuration === null) {
        timerState.activeSessionDuration = timerState.duration;
    }

    timerState.running = true;

    timerState.endAt =
        Date.now() + timerState.remaining * 1000;

    saveTimerState();
    updateTimerDisplay();

    if (timerInterval) {
        clearInterval(timerInterval);
    }

    timerInterval = setInterval(updateTimerCountdown, 250);
}


// ==========================================
// PAUSE TIMER
// ==========================================

function pauseStudyTimer() {
    if (!timerState.running) return;

    updateTimerCountdown();

    if (!timerState.running) return;

    timerState.running = false;
    timerState.endAt = null;

    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    saveTimerState();
    updateTimerDisplay();
}


// ==========================================
// RESET TIMER
// ==========================================

function resetStudyTimer() {
    timerState.running = false;
    timerState.endAt = null;

    timerState.remaining = timerState.duration * 60;

    // Reset cancels the current session.
    timerState.activeSessionDuration = null;

    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    saveTimerState();
    updateTimerDisplay();
}


// ==========================================
// CHANGE TIMER DURATION
// ==========================================

function changeStudyTimerDuration() {
    const input = document.getElementById("study-timer-custom");

    if (!input || timerState.running) return;

    const minutes = Number(input.value);

    if (
        !Number.isInteger(minutes) ||
        minutes < 1 ||
        minutes > 600
    ) {
        alert("Choose a time between 1 and 600 minutes.");

        input.value = timerState.duration;
        return;
    }

    timerState.duration = minutes;
    timerState.remaining = minutes * 60;

    timerState.activeSessionDuration = null;

    saveTimerState();
    updateTimerDisplay();
}


// ==========================================
// DASHBOARD TOTAL STUDY SESSIONS
// ==========================================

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

            if (saved && Number.isFinite(Number(saved.sessions))) {
                totalSessions += Math.max(0, Number(saved.sessions));
            }

        } catch (error) {
            console.warn(error);
        }
    });

    return totalSessions;
}


// ==========================================
// INITIALIZE TIMER
// ==========================================

function initializeStudyTimer() {

    // Update homepage dashboard if present.
    const sessionsCount = document.getElementById(
        "study-sessions-count"
    );

    if (sessionsCount) {
        sessionsCount.textContent = getDashboardStudySessions();
    }

    const startButton = document.getElementById("timer-start");
    const pauseButton = document.getElementById("timer-pause");
    const resetButton = document.getElementById("timer-reset");

    const customInput = document.getElementById("study-timer-custom");
    const setCustomButton = document.getElementById("timer-set-custom");

    // Stop if this page does not contain a timer.
    if (
        !startButton ||
        !pauseButton ||
        !resetButton ||
        !customInput ||
        !setCustomButton
    ) {
        return;
    }

    // Prevent duplicate event listeners.
    if (startButton.dataset.timerInitialized === "true") {
        return;
    }

    startButton.dataset.timerInitialized = "true";

    startButton.addEventListener("click", startStudyTimer);
    pauseButton.addEventListener("click", pauseStudyTimer);
    resetButton.addEventListener("click", resetStudyTimer);

    setCustomButton.addEventListener(
        "click",
        changeStudyTimerDuration
    );

    customInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            changeStudyTimerDuration();
        }
    });

    // Restore running timer after refreshing.
    if (timerState.running && timerState.endAt) {

        updateTimerCountdown();

        if (timerState.running) {
            timerInterval = setInterval(
                updateTimerCountdown,
                250
            );
        }

    } else {
        updateTimerDisplay();
    }

    saveTimerState();
}


// ==========================================
// SAFE PAGE INITIALIZATION
// ==========================================

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeStudyTimer,
        { once: true }
    );
} else {
    initializeStudyTimer();
}
