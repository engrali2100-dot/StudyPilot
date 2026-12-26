
// ==========================================
// STUDYPILOT - SHARED STUDY TIMER
// ==========================================


// ==========================================
// SUBJECT IDENTIFICATION
// ==========================================
let breakDisplayInterval = null;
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

const SESSION_HISTORY_KEY = "studyPilotSessionHistory";
const BREAK_HISTORY_KEY = "studyPilotBreakHistory";
const ACTIVE_BREAK_KEY = "studyPilotActiveBreak";


// ==========================================
// SAFE STORAGE HELPERS
// ==========================================

function getStoredArray(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.warn("Could not read storage:", key, error);
        return [];
    }
}

function saveStoredArray(key, array) {
    try {
        localStorage.setItem(key, JSON.stringify(array));
    } catch (error) {
        console.error("Could not save storage:", key, error);
    }
}


// ==========================================
// LOAD SAVED TIMER DATA
// ==========================================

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


// ==========================================
// VALIDATE SAVED DATA
// ==========================================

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


// ==========================================
// SAVE TIMER DATA
// ==========================================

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


// ==========================================
// FORMAT TIME
// ==========================================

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


// ==========================================
// UPDATE TIMER DISPLAY
// ==========================================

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
// STUDY SESSION HISTORY
// ==========================================

function recordCompletedStudySession() {
    const history = getStoredArray(SESSION_HISTORY_KEY);

    history.push(Date.now());

    // Keep the most recent 500 records.
    if (history.length > 500) {
        history.splice(0, history.length - 500);
    }

    saveStoredArray(SESSION_HISTORY_KEY, history);
}


// ==========================================
// BREAK TRACKING
// ==========================================

function getActiveBreak() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(ACTIVE_BREAK_KEY)
        );

        if (
            saved &&
            Number.isFinite(Number(saved.startAt))
        ) {
            return saved;
        }

    } catch (error) {
        console.warn("Could not load active break:", error);
    }

    return null;
}


function saveActiveBreak(breakData) {
    try {
        if (breakData) {
            localStorage.setItem(
                ACTIVE_BREAK_KEY,
                JSON.stringify(breakData)
            );
        } else {
            localStorage.removeItem(ACTIVE_BREAK_KEY);
        }
    } catch (error) {
        console.error("Could not save break:", error);
    }
}


function createBreakControls() {
    const timerButtons = document.querySelector(".timer-buttons");

    if (!timerButtons) return;

    let breakButton = document.getElementById("timer-break");

    if (!breakButton) {
        breakButton = document.createElement("button");
        breakButton.type = "button";
        breakButton.id = "timer-break";
        breakButton.textContent = "Start Break";

        timerButtons.appendChild(breakButton);
    }

    let breakStatus = document.getElementById("timer-break-status");

    if (!breakStatus) {
        breakStatus = document.createElement("p");
        breakStatus.id = "timer-break-status";
        breakStatus.className = "timer-break-status";

        timerButtons.insertAdjacentElement(
            "afterend",
            breakStatus
        );
    }

    breakButton.addEventListener(
        "click",
        toggleBreakTracking
    );

    updateBreakDisplay();
}


function updateBreakDisplay() {
    const breakButton = document.getElementById("timer-break");
    const breakStatus = document.getElementById("timer-break-status");

    if (!breakButton) return;

    const activeBreak = getActiveBreak();

    if (activeBreak) {
        breakButton.textContent = "Finish Break";

        const elapsed = Math.max(
            0,
            Date.now() - Number(activeBreak.startAt)
        );

        const elapsedMinutes = Math.floor(elapsed / 60000);

        if (breakStatus) {
            breakStatus.textContent =
                "Break in progress: " + elapsedMinutes + " minute(s).";
        }

    } else {
        breakButton.textContent = "Start Break";
    }
}


function toggleBreakTracking() {
    const activeBreak = getActiveBreak();
    const breakStatus = document.getElementById("timer-break-status");

    // Finish an existing break.
    if (activeBreak) {
        const now = Date.now();

        const elapsed = now - Number(activeBreak.startAt);

        const minimumBreakDuration = 5 * 60 * 1000;

        saveActiveBreak(null);

        if (elapsed >= minimumBreakDuration) {
            const history = getStoredArray(BREAK_HISTORY_KEY);

            history.push({
                startedAt: Number(activeBreak.startAt),
                finishedAt: now,
                durationMs: elapsed,
                afterSessionAt: activeBreak.afterSessionAt
            });

            if (history.length > 500) {
                history.splice(0, history.length - 500);
            }

            saveStoredArray(BREAK_HISTORY_KEY, history);

            if (breakStatus) {
                breakStatus.textContent =
                    "Break recorded! Enjoy getting back to your plans. 🎉";
            }

        } else {
            if (breakStatus) {
                breakStatus.textContent =
                    "Break ended. A break needs at least 5 minutes to count.";
            }
        }

        updateBreakDisplay();
        return;
    }

    // Start a new break.
    const sessionHistory = getStoredArray(SESSION_HISTORY_KEY);

    const latestSession = sessionHistory.length
        ? Number(sessionHistory[sessionHistory.length - 1])
        : null;

    saveActiveBreak({
        startAt: Date.now(),
        afterSessionAt: latestSession
    });

    updateBreakDisplay();
}


// ==========================================
// FINISH STUDY SESSION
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

        // Record qualifying sessions for achievements.
        recordCompletedStudySession();
    }

    timerState.activeSessionDuration = null;

    saveTimerState();
    updateTimerDisplay();

    // Update dashboard count if it exists.
    const dashboardCount = document.getElementById(
        "study-sessions-count"
    );

    if (dashboardCount) {
        dashboardCount.textContent = getDashboardStudySessions();
    }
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

    // Add break tracking controls.
    createBreakControls();
    if (breakDisplayInterval) {
    clearInterval(breakDisplayInterval);
}

breakDisplayInterval = setInterval(function() {
    updateBreakDisplay();
}, 1000);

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
