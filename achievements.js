
// ==========================================
// STUDYPILOT - ACHIEVEMENT SYSTEM
// 101 ACHIEVEMENTS
// 100 NORMAL + 1 ETERNAL
// ==========================================

// ==========================================
// SUBJECTS AND STORAGE
// ==========================================

const achievementSubjects = [
    { name: "Mathematics", key: "math" },
    { name: "Science", key: "science" },
    { name: "English", key: "english" },
    { name: "French", key: "french" },
    { name: "Arabic", key: "arabic" },
    { name: "Social Studies", key: "socialStudies" }
];

const CLAIMED_KEY = "studyPilotUnlockedAchievements";
const SESSION_HISTORY_KEY = "studyPilotSessionHistory";
const BREAK_HISTORY_KEY = "studyPilotBreakHistory";
const VISITS_KEY = "studyPilotAchievementCenterVisits";
const SECRET_KEY = "studyPilotSecretDiscovered";
// Server-managed achievements
let serverClaimedAchievementIds = [];

// ==========================================
// STORAGE HELPERS
// ==========================================

function readStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null ? fallback : value;
    } catch (error) {
        return fallback;
    }
}

function getClaimedAchievements() {
    const saved = readStorage(CLAIMED_KEY, []);

    const localClaims = Array.isArray(saved)
        ? saved.filter(id => id !== "eternalDeveloperGift")
        : [];

    return [
        ...new Set([
            ...localClaims,
            ...serverClaimedAchievementIds
        ])
    ];
}

function saveClaimedAchievements(claimed) {
    const localClaims = claimed.filter(
        id => id !== "eternalDeveloperGift"
    );

    localStorage.setItem(
        CLAIMED_KEY,
        JSON.stringify(localClaims)
    );
}
// ==========================================
// SYNC SERVER-MANAGED ACHIEVEMENTS
// ==========================================

async function syncServerAchievements() {
    serverClaimedAchievementIds = [];

    try {
        const { data: userData, error: userError } =
            await window.StudyPilotSupabase.auth.getUser();

        if (userError) throw userError;

        const user = userData.user;

        if (!user) return;

        const { data, error } =
            await window.StudyPilotSupabase
                .from("student_achievements")
                .select("achievement_id")
                .eq("student_id", user.id)
                .eq("achievement_id", 1);

        if (error) throw error;

        if (data && data.length > 0) {
            serverClaimedAchievementIds.push(
                "eternalDeveloperGift"
            );
        }

    } catch (error) {
        console.error(
            "Failed to sync server achievements:",
            error
        );
    }
}
function getSessionHistory() {
    const history = readStorage(SESSION_HISTORY_KEY, []);
    return Array.isArray(history) ? history : [];
}

function getBreakHistory() {
    const history = readStorage(BREAK_HISTORY_KEY, []);
    return Array.isArray(history) ? history : [];
}

// ==========================================
// STUDY SESSION DATA
// ==========================================

function getSubjectSessions() {
    const result = {};

    achievementSubjects.forEach(function(subject) {
        const saved = readStorage(
            "studyTimerState_" + subject.name,
            {}
        );

        result[subject.key] = Math.max(
            0,
            Number(saved.achievementSessions) || 0
        );
    });

    return result;
}

function getTotalSessions() {
    return Object.values(getSubjectSessions()).reduce(
        (total, count) => total + count,
        0
    );
}

function getCompletedSubjects() {
    const sessions = getSubjectSessions();

    return achievementSubjects.filter(function(subject) {
        return sessions[subject.key] > 0;
    });
}

function getValidSessionHistory() {
    return getSessionHistory().filter(function(timestamp) {
        return Number.isFinite(timestamp) &&
            Number.isFinite(new Date(timestamp).getTime());
    });
}

function getUniqueStudyDays() {
    return new Set(
        getValidSessionHistory().map(function(timestamp) {
            return new Date(timestamp).toDateString();
        })
    );
}

function getLongestGapBetweenSessions() {
    const history = getValidSessionHistory().sort((a, b) => a - b);

    let longestGap = 0;

    for (let i = 1; i < history.length; i++) {
        longestGap = Math.max(
            longestGap,
            history[i] - history[i - 1]
        );
    }

    return longestGap;
}

function getSessionsToday() {
    const today = new Date().toDateString();

    return getValidSessionHistory().filter(function(timestamp) {
        return new Date(timestamp).toDateString() === today;
    }).length;
}

function getLongestStudyStreak() {
    const days = Array.from(getUniqueStudyDays())
        .map(day => new Date(day).setHours(0, 0, 0, 0))
        .sort((a, b) => a - b);

    if (days.length === 0) return 0;

    let longest = 1;
    let current = 1;

    for (let i = 1; i < days.length; i++) {
        const difference = days[i] - days[i - 1];

        if (difference === 86400000) {
            current++;
            longest = Math.max(longest, current);
        } else if (difference > 0) {
            current = 1;
        }
    }

    return longest;
}

// ==========================================
// TASK DATA
// ==========================================

function getAllTasks() {
    let pending = [];
    let completed = [];

    achievementSubjects.forEach(function(subject) {
        const pendingTasks = readStorage(
            subject.key + "Tasks",
            []
        );

        const completedTasks = readStorage(
            "completed" +
            subject.key.charAt(0).toUpperCase() +
            subject.key.slice(1) + "Tasks",
            []
        );

        if (Array.isArray(pendingTasks)) {
            pending = pending.concat(pendingTasks);
        }

        if (Array.isArray(completedTasks)) {
            completed = completed.concat(completedTasks);
        }
    });

    return { pending, completed };
}

function getCompletedTaskObjects() {
    return getAllTasks().completed.filter(function(task) {
        return typeof task === "object" && task !== null;
    });
}

function getCompletedTaskCount() {
    return getAllTasks().completed.length;
}

function getPendingTaskCount() {
    return getAllTasks().pending.length;
}

function getTotalTaskCount() {
    const tasks = getAllTasks();
    return tasks.pending.length + tasks.completed.length;
}

function hasCompletedOverdueTask() {
    return getCompletedTaskObjects().some(function(task) {
        return task.dueDate &&
            task.completedAt &&
            task.completedAt.slice(0, 10) > task.dueDate;
    });
}

function hasCompletedEarlyTask() {
    return getCompletedTaskObjects().some(function(task) {
        return task.dueDate &&
            task.completedAt &&
            task.completedAt.slice(0, 10) < task.dueDate;
    });
}

// ==========================================
// BREAK DATA
// ==========================================

function getQualifyingBreaks() {
    return getBreakHistory().filter(function(item) {
        return Number(item.durationMs) >= 5 * 60 * 1000 &&
            item.afterSessionAt !== null &&
            item.afterSessionAt !== undefined;
    });
}

function hasQualifyingBreak() {
    return getQualifyingBreaks().length > 0;
}

function getTotalBreakMinutes() {
    return getQualifyingBreaks().reduce(function(total, item) {
        return total + Number(item.durationMs || 0);
    }, 0) / 60000;
}

function getBreakDays() {
    return new Set(
        getQualifyingBreaks()
            .filter(item => Number.isFinite(item.startedAt))
            .map(item => new Date(item.startedAt).toDateString())
    );
}

// ==========================================
// ACHIEVEMENT CREATOR
// ==========================================

function makeAchievement(
    id,
    icon,
    title,
    description,
    message,
    rarity,
    condition,
    secret
) {
    const achievement = {
        id,
        icon,
        title,
        description,
        message,
        rarity,
        condition
    };

    if (secret) {
        achievement.secret = true;
    }

    return achievement;
}

// ==========================================
// ORIGINAL 30 ACHIEVEMENTS
// ORIGINAL IDS PRESERVED
// ==========================================

const originalAchievements = [

    makeAchievement(
        "firstSession", "🌟", "First Steps",
        "Complete your first study session.",
        "Every legend starts somewhere. This is your beginning!",
        "COMMON", data => data.total >= 1
    ),

    makeAchievement(
        "fiveSessions", "🚀", "Getting Serious",
        "Complete 5 study sessions.",
        "Wait... you're actually taking this seriously?!",
        "COMMON", data => data.total >= 5
    ),

    makeAchievement(
        "bookworm", "📚", "Bookworm",
        "Complete 10 study sessions.",
        "The books are starting to recognize you.",
        "UNCOMMON", data => data.total >= 10
    ),

    makeAchievement(
        "dedicated", "🔥", "Dedicated Learner",
        "Complete 25 study sessions.",
        "25 sessions?! The training arc is real.",
        "RARE", data => data.total >= 25
    ),

    makeAchievement(
        "expert", "🏅", "Study Expert",
        "Complete 50 study sessions.",
        "You've officially entered academic legend territory.",
        "EPIC", data => data.total >= 50
    ),

    makeAchievement(
        "allRounder", "🎯", "All-Rounder",
        "Complete a session in all six subjects.",
        "Six subjects. Six victories. Absolutely legendary.",
        "LEGENDARY", data => data.subjects.length === 6
    ),

    makeAchievement(
        "trainingArc", "⚔️", "The Training Arc",
        "Complete 3 sessions in one subject.",
        "The montage is officially underway.",
        "UNCOMMON",
        data => Object.values(data.subjectSessions).some(n => n >= 3)
    ),

    makeAchievement(
        "plotArmor", "🛡️", "Plot Armor",
        "Have 3 or more pending tasks.",
        "The workload has entered its villain arc.",
        "COMMON", data => data.pendingTasks >= 3
    ),

    makeAchievement(
        "beyondLimits", "💥", "Beyond Your Limits",
        "Complete 15 study sessions.",
        "PLUS ULTRA! ...But remember to take breaks.",
        "UNCOMMON", data => data.total >= 15
    ),

    makeAchievement(
        "senseisApproval", "🥋", "Sensei's Approval",
        "Complete 5 sessions in every subject.",
        "Your training has impressed the entire dojo.",
        "EPIC",
        data => Object.values(data.subjectSessions).every(n => n >= 5)
    ),

    makeAchievement(
        "taskTerminator", "👹", "Task Terminator",
        "Complete 5 tasks.",
        "Your task list is beginning to fear you.",
        "UNCOMMON", data => data.completedTasks >= 5
    ),

    makeAchievement(
        "legendaryAwakening", "👑", "Legendary Awakening",
        "Complete 100 study sessions.",
        "The final form has been unlocked.",
        "LEGENDARY", data => data.total >= 100
    ),

    makeAchievement(
        "broLockedIn", "🔒", "Bro Locked In",
        "Complete 3 tasks.",
        "No distractions. No excuses. Just tasks.",
        "COMMON", data => data.completedTasks >= 3
    ),

    makeAchievement(
        "academicWeapon", "🧠", "Academic Weapon",
        "Complete 10 tasks.",
        "The syllabus never stood a chance.",
        "RARE", data => data.completedTasks >= 10
    ),

    makeAchievement(
        "booksFearYou", "📖", "The Books Fear You",
        "Complete 20 study sessions.",
        "Even the library is getting nervous.",
        "RARE", data => data.total >= 20
    ),

    makeAchievement(
        "whoLetHimCook", "🍳", "Who Let Him Cook?",
        "Complete a task before its deadline.",
        "A perfectly timed academic masterpiece.",
        "UNCOMMON", function() {
            return hasCompletedEarlyTask();
        }
    ),

    makeAchievement(
        "notADrill", "🚨", "Not a Drill",
        "Complete 3 study sessions in one day.",
        "Three sessions in one day? That's commitment.",
        "RARE", data => data.sessionsToday >= 3
    ),

    makeAchievement(
        "touchGrass", "🌳", "Touch Grass Champion",
        "Take a tracked break of at least 5 minutes after studying.",
        "Rest is part of the strategy. Well played.",
        "UNCOMMON", data => data.qualifyingBreak
    ),

    makeAchievement(
        "curiousOne", "🔍", "The Curious One",
        "Visit the Achievement Center 5 times.",
        "Checking your achievements has become a hobby.",
        "UNCOMMON", data => data.visits >= 5
    ),

    makeAchievement(
        "secretDiscovery", "🕵️",
        "You Weren't Supposed to Find This",
        "Discover the hidden achievement.",
        "Well... you were definitely not supposed to find that.",
        "EPIC", data => data.secretFound, true
    ),

    makeAchievement(
        "overdue404", "⌛", "404: Procrastination Not Found",
        "Complete a task after its deadline.",
        "Late? Maybe. Completed? Absolutely.",
        "UNCOMMON", function() {
            return hasCompletedOverdueTask();
        }
    ),

    makeAchievement(
        "comebackKid", "🔄", "Comeback Kid",
        "Return to studying after at least 7 days away.",
        "The comeback is always stronger.",
        "EPIC", data => data.longestGap >= 7 * 86400000
    ),

    makeAchievement(
        "secretSociety", "🤝", "Secret Society Member",
        "Claim 10 achievements.",
        "Your membership card is in the mail.",
        "RARE", data => data.claimedCount >= 10
    ),

    makeAchievement(
        "consistency", "📅", "Consistency Is Key",
        "Study on 3 different days.",
        "Small steps, repeated. That's the secret.",
        "UNCOMMON", data => data.uniqueDays >= 3
    ),

    makeAchievement(
        "masterOfOne", "🎓", "Master of One",
        "Complete 20 sessions in one subject.",
        "One subject. Twenty victories. Mastered.",
        "EPIC",
        data => Object.values(data.subjectSessions).some(n => n >= 20)
    ),

    makeAchievement(
        "jackOfAllTrades", "🧩", "Jack of All Trades",
        "Complete 5 sessions in at least 5 subjects.",
        "Versatility unlocked.",
        "EPIC",
        data => Object.values(data.subjectSessions).filter(n => n >= 5).length >= 5
    ),

    makeAchievement(
        "plannerPro", "📝", "Planner Pro",
        "Have at least 10 tasks saved.",
        "Organized chaos? More like organized genius.",
        "UNCOMMON", data => data.totalTasks >= 10
    ),

    makeAchievement(
        "halfwayThere", "🏁", "Halfway There",
        "Claim 15 achievements.",
        "Half the collection. Keep going!",
        "LEGENDARY", data => data.claimedCount >= 15
    ),

    makeAchievement(
        "nightOwl", "🦉", "Night Owl",
        "Complete a tracked study session after 10 PM.",
        "The night shift has entered the chat.",
        "UNCOMMON",
        data => data.sessionHistory.some(timestamp =>
            new Date(timestamp).getHours() >= 22
        )
    ),

    makeAchievement(
        "earlyBird", "🐦", "Early Bird",
        "Complete a tracked study session before 7 AM.",
        "The morning has witnessed your dedication.",
        "UNCOMMON",
        data => data.sessionHistory.some(timestamp =>
            new Date(timestamp).getHours() < 7
        )
    )

];

// ==========================================
// STUDY MILESTONES (15)
// ==========================================

const studyMilestones = [
    ["sessions30", "📈", "The Climber", 30, "UNCOMMON"],
    ["sessions40", "💎", "Forty Strong", 40, "UNCOMMON"],
    ["sessions50", "🏆", "The Achiever", 50, "RARE"],
    ["sessions60", "🌠", "Sixty Stars", 60, "RARE"],
    ["sessions75", "⚡", "Power Surge", 75, "RARE"],
    ["sessions90", "🎖️", "The Veteran", 90, "EPIC"],
    ["sessions110", "👑", "Beyond the Ordinary", 110, "EPIC"],
    ["sessions130", "💫", "The Long Journey", 130, "EPIC"],
    ["sessions150", "🚀", "Unstoppable Progress", 150, "EPIC"],
    ["sessions175", "🌌", "Galaxy Brain", 175, "LEGENDARY"],
    ["sessions200", "🔥", "The Rising Legend", 200, "LEGENDARY"],
    ["sessions225", "🏅", "Quarter Thousand", 225, "LEGENDARY"],
    ["sessions250", "🌟", "Almost Beyond", 250, "LEGENDARY"],
    ["sessions275", "🏰", "The Final Frontier", 275, "LEGENDARY"],
    ["sessions300", "💠", "Beyond the Horizon", 300, "MYTHIC"]
];

const studyMilestoneAchievements = studyMilestones.map(function(item) {
    return makeAchievement(
        item[0],
        item[1],
        item[2],
        "Complete " + item[3] + " study sessions.",
        "Another milestone conquered. Keep making steady progress!",
        item[4],
        data => data.total >= item[3]
    );
});

// ==========================================
// SUBJECT MASTERY (12)
// ==========================================

const subjectAchievements = [
    makeAchievement(
        "subject10", "📘", "Getting to Know a Subject",
        "Complete 10 sessions in one subject.",
        "One subject is becoming familiar territory.",
        "UNCOMMON",
        data => Object.values(data.subjectSessions).some(n => n >= 10)
    ),

    makeAchievement(
        "subject30", "📚", "Subject Specialist",
        "Complete 30 sessions in one subject.",
        "You're building serious knowledge in one area.",
        "RARE",
        data => Object.values(data.subjectSessions).some(n => n >= 30)
    ),

    makeAchievement(
        "subject50", "🎓", "Subject Champion",
        "Complete 50 sessions in one subject.",
        "A subject champion has entered the chat.",
        "EPIC",
        data => Object.values(data.subjectSessions).some(n => n >= 50)
    ),

    makeAchievement(
        "twoSubjects10", "✌️", "Double Trouble",
        "Complete 10 sessions in two different subjects.",
        "Two subjects, one organized student.",
        "RARE",
        data => Object.values(data.subjectSessions).filter(n => n >= 10).length >= 2
    ),

    makeAchievement(
        "threeSubjects10", "🔺", "Triple Threat",
        "Complete 10 sessions in three different subjects.",
        "Three subjects are getting your attention.",
        "RARE",
        data => Object.values(data.subjectSessions).filter(n => n >= 10).length >= 3
    ),

    makeAchievement(
        "fourSubjects10", "🧭", "The Explorer",
        "Complete 10 sessions in four different subjects.",
        "You're exploring the whole academic map.",
        "EPIC",
        data => Object.values(data.subjectSessions).filter(n => n >= 10).length >= 4
    ),

    makeAchievement(
        "fiveSubjects10", "🌍", "Academic Explorer",
        "Complete 10 sessions in five different subjects.",
        "Five subjects. A whole lot of progress.",
        "EPIC",
        data => Object.values(data.subjectSessions).filter(n => n >= 10).length >= 5
    ),

    makeAchievement(
        "allSubjects10", "🎯", "Ten Across the Board",
        "Complete 10 sessions in all six subjects.",
        "Every subject has received attention.",
        "LEGENDARY",
        data => Object.values(data.subjectSessions).every(n => n >= 10)
    ),

    makeAchievement(
        "twoSubjects20", "⚖️", "Balanced Pair",
        "Complete 20 sessions in two different subjects.",
        "Two strong areas, built one session at a time.",
        "EPIC",
        data => Object.values(data.subjectSessions).filter(n => n >= 20).length >= 2
    ),

    makeAchievement(
        "threeSubjects20", "🧩", "Three-Part Harmony",
        "Complete 20 sessions in three different subjects.",
        "A balanced academic routine is taking shape.",
        "EPIC",
        data => Object.values(data.subjectSessions).filter(n => n >= 20).length >= 3
    ),

    makeAchievement(
        "fourSubjects20", "🏛️", "The Four Pillars",
        "Complete 20 sessions in four different subjects.",
        "Four pillars of progress. Nicely done.",
        "LEGENDARY",
        data => Object.values(data.subjectSessions).filter(n => n >= 20).length >= 4
    ),

    makeAchievement(
        "allSubjects20", "👑", "Master of Every Realm",
        "Complete 20 sessions in all six subjects.",
        "A remarkable achievement across every subject.",
        "LEGENDARY",
        data => Object.values(data.subjectSessions).every(n => n >= 20)
    )
];

// ==========================================
// TASK COMPLETION (12)
// ==========================================

const taskMilestones = [
    ["task1", "✏️", "A Task Begins", 1, "COMMON"],
    ["task2", "📌", "Two Down", 2, "COMMON"],
    ["task15", "🗂️", "Task Collector", 5, "COMMON"],
    ["task25", "🎯", "Getting Things Done", 10, "UNCOMMON"],
    ["task30", "📋", "Task Machine", 15, "UNCOMMON"],
    ["task40", "⚙️", "Well-Oiled Planner", 20, "UNCOMMON"],
    ["task50", "🏅", "Fifty Finished", 30, "RARE"],
    ["task75", "🚀", "Task Rocket", 40, "RARE"],
    ["task100", "💯", "Century of Tasks", 50, "EPIC"],
    ["task150", "🌟", "Task Superstar", 60, "EPIC"],
    ["task200", "🏆", "Task Hall of Fame", 75, "LEGENDARY"],
    ["task250", "👑", "Task Royalty", 100, "LEGENDARY"]
];

const taskAchievements = taskMilestones.map(function(item) {
    return makeAchievement(
        item[0],
        item[1],
        item[2],
        "Complete " + item[3] + " tasks.",
        "One more milestone cleared. Your planner is proud.",
        item[4],
        data => data.completedTasks >= item[3]
    );
});

// ==========================================
// CONSISTENCY (10)
// ==========================================

const consistencyMilestones = [
    ["days5", "🗓️", "Five-Day Footsteps", 5, "COMMON"],
    ["days7", "📅", "A Week of Progress", 7, "UNCOMMON"],
    ["days10", "🌱", "Growing Strong", 10, "UNCOMMON"],
    ["days14", "🌿", "Two Weeks of Progress", 14, "UNCOMMON"],
    ["days21", "🌳", "Three Weeks of Progress", 21, "RARE"],
    ["days30", "☀️", "A Month of Momentum", 30, "RARE"],
    ["days35", "🧱", "Building a Foundation", 35, "EPIC"],
    ["days40", "🏔️", "Steady Climber", 40, "EPIC"],
    ["days50", "🌟", "Fifty Days of Progress", 50, "LEGENDARY"],
    ["days60", "🏰", "A Lasting Habit", 60, "LEGENDARY"]
];

const consistencyAchievements = consistencyMilestones.map(function(item) {
    return makeAchievement(
        item[0],
        item[1],
        item[2],
        "Study on " + item[3] + " different days.",
        "Progress grows through consistency, not perfection.",
        item[4],
        data => data.uniqueDays >= item[3]
    );
});

// ==========================================
// BREAKS AND BALANCE (8)
// ==========================================

const breakMilestones = [
    ["breaks2", "🍃", "Second Wind", 2, "COMMON"],
    ["breaks3", "🌿", "Rest Matters", 3, "UNCOMMON"],
    ["breaks5", "🌳", "Break Regular", 5, "UNCOMMON"],
    ["breaks10", "☕", "Tea Break Expert", 7, "UNCOMMON"],
    ["breaks15", "🪴", "Balance Builder", 10, "RARE"],
    ["breaks20", "🌼", "Rest and Reset", 12, "RARE"],
    ["breaks30", "🏕️", "The Recharge Club", 15, "EPIC"],
    ["breaks50", "🌈", "Master of Balance", 20, "LEGENDARY"]
];

const breakAchievements = breakMilestones.map(function(item) {
    return makeAchievement(
        item[0],
        item[1],
        item[2],
        "Record " + item[3] + " qualifying tracked breaks.",
        "Taking breaks is part of a healthy study routine!",
        item[4],
        data => data.qualifyingBreaks >= item[3]
    );
});

// ==========================================
// FUNNY ACHIEVEMENTS (8)
// ==========================================

const funnyAchievements = [
    makeAchievement(
        "taskPile", "📦", "The Task Mountain",
        "Have 5 or more pending tasks.",
        "That mountain isn't going to climb itself.",
        "UNCOMMON", data => data.pendingTasks >= 5
    ),

    makeAchievement(
        "taskEmpire", "🏢", "Task Empire",
        "Have 10 or more pending tasks.",
        "Your to-do list has established its own government.",
        "RARE", data => data.pendingTasks >= 10
    ),

    makeAchievement(
        "taskOverlord", "👾", "Task Overlord",
        "Complete at least 10 tasks while having no pending tasks.",
        "The task list has officially surrendered.",
        "EPIC",
        data => data.completedTasks >= 10 && data.pendingTasks === 0
    ),

    makeAchievement(
        "organizedChaos", "🌀", "Organized Chaos",
        "Save at least 25 tasks.",
        "Somehow, the chaos has a plan.",
        "RARE", data => data.totalTasks >= 25
    ),

    makeAchievement(
        "taskUniverse", "🌌", "The Task Universe",
        "Save at least 50 tasks.",
        "Your planner needs its own galaxy.",
        "EPIC", data => data.totalTasks >= 50
    ),

    makeAchievement(
        "oneMoreSession", "➕", "Just One More",
        "Complete 2 study sessions in one day.",
        "Just one more... famous last words.",
        "UNCOMMON", data => data.sessionsToday >= 2
    ),

    makeAchievement(
        "achievementTourist", "🧳", "Achievement Tourist",
        "Visit the Achievement Center 10 times.",
        "You know this place a little too well.",
        "UNCOMMON", data => data.visits >= 10
    ),

    makeAchievement(
        "emptyList", "🧹", "Clean Slate",
        "Complete at least 10 tasks and have no pending tasks.",
        "A completely clear task list. Beautiful.",
        "EPIC",
        data => data.completedTasks >= 10 && data.pendingTasks === 0
    )
];

// ==========================================
// SECRET ACHIEVEMENTS (5)
// ==========================================

const secretAchievements = [
    makeAchievement(
        "secretCollector25", "🗝️", "The Collector",
        "Claim 25 achievements.",
        "You have quite the collection.",
        "RARE",
        data => data.claimedCount >= 25,
        true
    ),

    makeAchievement(
        "secretCollector50", "💠", "The Vault Keeper",
        "Claim 50 achievements.",
        "Half the collection is yours.",
        "EPIC",
        data => data.claimedCount >= 50,
        true
    ),

    makeAchievement(
        "secretVisitor", "👁️", "The Regular",
        "Visit the Achievement Center 20 times.",
        "You seem to know every corner of this place.",
        "UNCOMMON",
        data => data.visits >= 20,
        true
    ),

    makeAchievement(
        "secretBreakMaster", "🌴", "Breaktime Connoisseur",
        "Record 20 qualifying tracked breaks.",
        "You understand that rest belongs in the plan.",
        "EPIC",
        data => data.qualifyingBreaks >= 20,
        true
    ),

    makeAchievement(
        "secretTaskLegend", "🏆", "The Task Legend",
        "Complete 100 tasks.",
        "The task list tells stories about you.",
        "LEGENDARY",
        data => data.completedTasks >= 100,
        true
    )
];

// ==========================================
// ETERNAL ACHIEVEMENT
// ==========================================

const eternalAchievement = makeAchievement(
    "eternalDeveloperGift",
    "♾️",
    "The Chosen One",
    "Personally awarded by the StudyPilot developer.",
    "Some achievements are earned. This one is given.",
    "ETERNAL",
    function() {
        return false;
    }
);

// ==========================================
// COMBINE ALL 101 ACHIEVEMENTS
// ==========================================

const achievements = [
    ...originalAchievements,
    ...studyMilestoneAchievements,
    ...subjectAchievements,
    ...taskAchievements,
    ...consistencyAchievements,
    ...breakAchievements,
    ...funnyAchievements,
    ...secretAchievements,
    eternalAchievement
];

// ==========================================
// ACHIEVEMENT DATA
// ==========================================

function getAchievementData() {
    const claimed = getClaimedAchievements();
    const sessionHistory = getValidSessionHistory();

    return {
        total: getTotalSessions(),
        subjects: getCompletedSubjects(),
        subjectSessions: getSubjectSessions(),

        pendingTasks: getPendingTaskCount(),
        completedTasks: getCompletedTaskCount(),
        totalTasks: getTotalTaskCount(),

        sessionsToday: getSessionsToday(),
        uniqueDays: getUniqueStudyDays().size,
        longestStreak: getLongestStudyStreak(),
        longestGap: getLongestGapBetweenSessions(),

        qualifyingBreak: hasQualifyingBreak(),
        qualifyingBreaks: getQualifyingBreaks().length,
        totalBreakMinutes: getTotalBreakMinutes(),
        breakDays: getBreakDays().size,

        visits: Number(localStorage.getItem(VISITS_KEY)) || 0,
        secretFound: localStorage.getItem(SECRET_KEY) === "true",

        claimedCount: claimed.length,
        sessionHistory
    };
}

// ==========================================
// CHECK ELIGIBILITY
// ==========================================

function getEligibleAchievements() {
    const data = getAchievementData();

    return achievements.filter(function(achievement) {
        // Eternal is manually awarded only.
        if (achievement.rarity === "ETERNAL") {
            return false;
        }

        // Hidden achievements stay hidden until discovery.
        if (achievement.secret && !data.secretFound) {
            return false;
        }

        return achievement.condition(data);
    });
}

// ==========================================
// RARITY CSS CLASS
// ==========================================

function getRarityClass(rarity) {
    return "rarity-" + String(rarity).toLowerCase();
}

// ==========================================
// RENDER ACHIEVEMENT CARDS
// ==========================================


function renderAchievements() {
    const grid = document.getElementById("achievement-grid");
    if (!grid) return;

    const claimed = getClaimedAchievements();
    const eligible = getEligibleAchievements();
  

    grid.innerHTML = "";

    const rarityOrder = [
        "COMMON",
        "UNCOMMON",
        "RARE",
        "EPIC",
        "LEGENDARY",
        "MYTHIC",
        "ETERNAL"
    ];

    rarityOrder.forEach(function(rarity) {
        const group = achievements.filter(function(achievement) {
            return achievement.rarity === rarity;
        });

        if (group.length === 0) return;

        const visibleGroup = group.filter(function(achievement) {
            return !achievement.secret ||
                localStorage.getItem(SECRET_KEY) === "true";
        });

        if (visibleGroup.length === 0) return;

        // Rarity section
        const section = document.createElement("div");
        section.className = "achievement-rarity-section";
        section.classList.add(getRarityClass(rarity));

        const heading = document.createElement("h2");
        heading.className = "achievement-rarity-heading";
      heading.textContent = rarity;

        section.appendChild(heading);

        const groupGrid = document.createElement("div");
        groupGrid.className = "achievement-rarity-grid";

        visibleGroup.forEach(function(achievement) {
            const isClaimed = claimed.includes(achievement.id);

            const isEligible = eligible.some(function(item) {
                return item.id === achievement.id;
            });

            const card = document.createElement("div");
            card.className = "achievement-card";
            card.classList.add(getRarityClass(achievement.rarity));

            if (isClaimed) {
                card.classList.add("unlocked");
            }

            if (isEligible && !isClaimed) {
                card.classList.add("ready-to-claim");
            }

            let statusText = "🔒 Locked";

            if (isClaimed) {
                statusText = "🏆 Claimed!";
            } else if (isEligible) {
                statusText = "🎁 Ready to claim!";
            }

            const icon = document.createElement("div");
            icon.className = "achievement-icon";
            icon.textContent = achievement.icon;

            const title = document.createElement("h3");
            title.textContent = achievement.title;
        

            const description = document.createElement("p");
            description.textContent = achievement.description;
        

            const status = document.createElement("span");
            status.className = "achievement-status";
            status.textContent = statusText;
           
            

            card.appendChild(icon);
            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(status);

            groupGrid.appendChild(card);
        });

        section.appendChild(groupGrid);
        grid.appendChild(section);
    });



}
      



// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary() {
    const claimed = getClaimedAchievements();
    const total = getTotalSessions();

    const totalUnlocked = document.getElementById("total-unlocked");
    const totalSessions = document.getElementById("total-sessions");
    const progressBar = document.getElementById("achievement-progress-bar");

    if (totalUnlocked) {
        totalUnlocked.textContent =
            claimed.length + " / " + achievements.length +
            " Achievements Claimed";
    }

    if (totalSessions) {
        totalSessions.textContent =
            "Total study sessions: " + total;
    }

    if (progressBar) {
        const percentage = Math.min(
            100,
            (claimed.length / achievements.length) * 100
        );

        progressBar.style.width = percentage + "%";
    }
}

// ==========================================
// CELEBRATION POPUP
// ==========================================

let currentAchievement = null;
let popupIsOpen = false;

function showNextAchievement() {
    if (popupIsOpen) return;

    const claimed = getClaimedAchievements();

    const nextAchievement = getEligibleAchievements().find(
        achievement => !claimed.includes(achievement.id)
    );

    if (!nextAchievement) return;

    currentAchievement = nextAchievement;
    popupIsOpen = true;

    const icon = document.getElementById("popup-icon");
    const title = document.getElementById("popup-title");
    const description = document.getElementById("popup-description");
    const message = document.getElementById("popup-message");
    const rarity = document.getElementById("popup-rarity");
    const overlay = document.getElementById("achievement-overlay");

    if (!overlay) {
        popupIsOpen = false;
        currentAchievement = null;
        return;
    }

    if (icon) icon.textContent = nextAchievement.icon;
    if (title) title.textContent = nextAchievement.title;
    if (description) description.textContent = nextAchievement.description;
    if (message) message.textContent = nextAchievement.message;
    if (rarity) {
        rarity.textContent = nextAchievement.rarity;
        rarity.className = getRarityClass(nextAchievement.rarity);
    }
        // Translate popup content
   

   

    overlay.classList.add("show");
    createConfetti();
}

function claimAchievement() {
    if (!currentAchievement) return;

    const claimed = getClaimedAchievements();

    if (!claimed.includes(currentAchievement.id)) {
        claimed.push(currentAchievement.id);
        saveClaimedAchievements(claimed);
    }

    const overlay = document.getElementById("achievement-overlay");

    if (overlay) {
        overlay.classList.remove("show");
    }

    currentAchievement = null;
    popupIsOpen = false;

    renderAchievements();
    updateSummary();
    updateAchievementPreview();

    setTimeout(showNextAchievement, 500);
}

// ==========================================
// ETERNAL - DEVELOPER MANUAL AWARD
// ==========================================

// Run developerAwardEternal() in the browser console
// on the student's browser profile to award it.

function developerAwardEternal() {
    const confirmed = confirm(
        "Award The Chosen One to this student?"
    );

    if (!confirmed) return;

    const claimed = getClaimedAchievements();

    if (claimed.includes("eternalDeveloperGift")) {
        alert("This student already has the Eternal achievement!");
        return;
    }

    claimed.push("eternalDeveloperGift");
    saveClaimedAchievements(claimed);

    renderAchievements();
    updateSummary();
    updateAchievementPreview();

    alert("The Eternal achievement has been awarded!");
}

// ==========================================
// CONFETTI
// ==========================================

function createConfetti() {
    const container = document.getElementById("achievement-confetti");
    if (!container) return;

    container.innerHTML = "";

    for (let i = 0; i < 45; i++) {
        const piece = document.createElement("span");

        piece.className = "confetti-piece";
        piece.style.left = Math.random() * 100 + "%";
        piece.style.animationDelay = Math.random() * 2 + "s";
        piece.style.animationDuration =
            (2 + Math.random() * 2) + "s";

        container.appendChild(piece);
    }
}

// ==========================================
// SECRET ACHIEVEMENT DISCOVERY
// Click the first h1 seven times.
// ==========================================

function initializeSecretDiscovery() {
    const heading = document.querySelector("h1");
    if (!heading) return;

    let clicks = 0;
    let lastClick = 0;

    heading.addEventListener("click", function() {
        if (localStorage.getItem(SECRET_KEY) === "true") return;

        const now = Date.now();

        if (now - lastClick > 3000) {
            clicks = 0;
        }

        lastClick = now;
        clicks++;

        if (clicks >= 7) {
            localStorage.setItem(SECRET_KEY, "true");

            renderAchievements();
            updateSummary();
            showNextAchievement();
        }
    });
}

// ==========================================
// DASHBOARD ACHIEVEMENT PREVIEW
// ==========================================

function updateAchievementPreview() {
    const claimed = getClaimedAchievements();
    const eligible = getEligibleAchievements();
    
    

    const previewAchievements = [
        {
            id: "firstSession",
            element: "first-session-status"
        },
        {
            id: "bookworm",
            element: "bookworm-status"
        },
        {
            id: "allRounder",
            element: "all-rounder-status"
        }
    ];

    previewAchievements.forEach(function(achievement) {
        const status = document.getElementById(achievement.element);
        if (!status) return;

        if (claimed.includes(achievement.id)) {
            status.textContent = "🏆 Unlocked!";
        } else if (eligible.some(item => item.id === achievement.id)) {
            status.textContent = "🎁 Ready to claim!";
        } else {
            status.textContent = "🔒 Not unlocked yet";
        }
    });
}

// ==========================================
// REFRESH EVERYTHING
// ==========================================

function updateAchievements() {
    renderAchievements();
    updateSummary();
    updateAchievementPreview();
    showNextAchievement();
}

// ==========================================
// SYSTEM VALIDATION
// ==========================================

function validateAchievementSystem() {
    const ids = achievements.map(item => item.id);
    const uniqueIds = new Set(ids);

    if (achievements.length !== 101) {
        console.error(
            "StudyPilot achievement count error:",
            achievements.length,
            "Expected 101."
        );
    }

    if (uniqueIds.size !== achievements.length) {
        console.error(
            "StudyPilot has duplicate achievement IDs!"
        );
    }

    const rarityCounts = {};

    achievements.forEach(function(achievement) {
        rarityCounts[achievement.rarity] =
            (rarityCounts[achievement.rarity] || 0) + 1;
    });

    console.log(
        "StudyPilot Achievement System:",
        achievements.length,
        "achievements loaded."
    );

    console.log("Rarity breakdown:", rarityCounts);
}

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", async function() {

    const visits = Number(localStorage.getItem(VISITS_KEY)) || 0;
    localStorage.setItem(VISITS_KEY, visits + 1);

    const claimButton = document.getElementById("claim-achievement");

    if (claimButton) {
        claimButton.addEventListener("click", claimAchievement);
    }

    validateAchievementSystem();
    initializeSecretDiscovery();

    // Wait for Supabase awards before rendering
    await syncServerAchievements();

    updateAchievements();

});