

/* ==========================================
   STUDYPILOT COMPLETE LANGUAGE SYSTEM
   English / Arabic
========================================== */

const languageKey = "studypilotLanguage";

const translations = {

    // NAVIGATION
    "Home": "الرئيسية",
    "About Us": "من نحن",
    "Our Planner": "مخططنا",
    "How to Use": "طريقة الاستخدام",
    "Contact Us": "تواصل معنا",
    "← Back to Home": "العودة للرئيسية ←",
    "Change Name": "تغيير الاسم",

    // HOMEPAGE
    "WELCOME TO STUDYPILOT": "مرحبًا بك في StudyPilot",
    "Your studies. Your plan. Your progress.": "دراستك. خطتك. تقدمك.",
    "Take control of your academic life. Organize your responsibilities, plan your day, and make room for the things you love.": "تحكّم في حياتك الدراسية. نظّم مسؤولياتك، وخطّط ليومك، واترك وقتًا للأشياء التي تحبها.",
    "Explore Our Planner": "اكتشف مخططنا",
    "Student Workspaces": "مساحات عمل الطلاب",
    "About StudyPilot": "عن StudyPilot",
    "Why StudyPilot?": "لماذا StudyPilot؟",
    "Organize": "نظّم",
    "Focus": "ركّز",
    "Balance": "وازن",
    "Progress": "تقدّم",
    "How It Works": "كيف يعمل؟",
    "How to Use StudyPilot": "كيفية استخدام StudyPilot",
    "Already using our online subject workspaces? You can access them here.": "هل تستخدم مساحات العمل الخاصة بالمواد؟ يمكنك الوصول إليها من هنا.",
    "We'd Love to Hear From You!": "يسعدنا التواصل معك!",
    "Stay tuned for our contact information.": "تابعنا لمعرفة معلومات التواصل.",

    // SUBJECTS
    "Mathematics": "الرياضيات",
    "Science": "العلوم",
    "English": "اللغة الإنجليزية",
    "French": "اللغة الفرنسية",
    "Arabic": "اللغة العربية",
    "Social Studies": "الدراسات الاجتماعية",

    // TASK DASHBOARD
    "Total Tasks": "إجمالي المهام",
    "Task Progress": "تقدم المهام",
    "Pending": "قيد الانتظار",
    "Completed": "مكتملة",

    // SUBJECT TASKS
    "My French Tasks": "مهامي في اللغة الفرنسية",
    "My Mathematics Tasks": "مهامي في الرياضيات",
    "My Science Tasks": "مهامي في العلوم",
    "My English Tasks": "مهامي في اللغة الإنجليزية",
    "My Arabic Tasks": "مهامي في اللغة العربية",
    "My Social Studies Tasks": "مهامي في الدراسات الاجتماعية",

    "Organize your English study sessions, track your progress and achieve your goals.": "نظّم جلسات دراسة اللغة الإنجليزية، وتابع تقدمك، وحقق أهدافك.",
    "Organize your French study sessions, track your progress and achieve your goals.": "نظّم جلسات دراسة اللغة الفرنسية، وتابع تقدمك، وحقق أهدافك.",

    "What do you need to accomplish?": "ما الذي تريد إنجازه؟",

    "Enter a French task...": "أدخل مهمة في اللغة الفرنسية...",
    "Enter a Mathematics task...": "أدخل مهمة في الرياضيات...",
    "Enter a Science task...": "أدخل مهمة في العلوم...",
    "Enter an English task...": "أدخل مهمة في اللغة الإنجليزية...",
    "Enter an Arabic task...": "أدخل مهمة في اللغة العربية...",
    "Enter a Social Studies task...": "أدخل مهمة في الدراسات الاجتماعية...",

    // TASK CONTROLS
    "Due date:": "تاريخ التسليم:",
    "Priority:": "الأولوية:",
    "High": "عالية",
    "Medium": "متوسطة",
    "Low": "منخفضة",
    "HIGH": "عالية",
    "MEDIUM": "متوسطة",
    "LOW": "منخفضة",

    "Add Task": "إضافة مهمة",
    "Pending Tasks": "المهام قيد الانتظار",
    "Completed Tasks": "المهام المكتملة",
    "Clear Completed Tasks": "مسح المهام المكتملة",

    "Edit": "تعديل",
    "Delete": "حذف",

    "Please enter a task!": "من فضلك أدخل مهمة!",
    "There are no completed tasks to clear!": "لا توجد مهام مكتملة لمسحها!",
    "Are you sure you want to delete all completed tasks?": "هل أنت متأكد أنك تريد حذف جميع المهام المكتملة؟",
    "Edit your task:": "عدّل مهمتك:",

    "No deadline": "بدون موعد تسليم",
    "OVERDUE!": "متأخرة!",
    "DUE TODAY!": "موعدها اليوم!",
    "DUE TOMORROW!": "موعدها غدًا!",
    "Due:": "موعد التسليم:",

    "No pending tasks. Great job!": "لا توجد مهام معلقة. أحسنت!",
    "No completed tasks yet.": "لا توجد مهام مكتملة حتى الآن.",

    // TIMER
    "My Study Timer": "مؤقت المذاكرة",
    "Focus on one session at a time!": "ركّز على جلسة واحدة في كل مرة!",
    "Choose your study time:": "اختر مدة المذاكرة:",
    "minutes": "دقائق",
    "minute": "دقيقة",
    "Enter minutes": "أدخل عدد الدقائق",
    "Set Time": "تحديد الوقت",
    "Start": "ابدأ",
    "Pause": "إيقاف مؤقت",
    "Reset": "إعادة ضبط",
    "Completed sessions:": "الجلسات المكتملة:",
    "Choose a time between 1 and 600 minutes.": "اختر مدة بين دقيقة واحدة و600 دقيقة.",
    "Great work! Your study session is complete! 🎉": "عمل رائع! لقد أكملت جلسة المذاكرة! 🎉",

    // NOTES
    "My English Notes": "ملاحظاتي في اللغة الإنجليزية",
    "Save vocabulary, grammar rules and important reminders.": "احفظ المفردات والقواعد والتذكيرات المهمة.",
    "Note title (e.g. Present Perfect)": "عنوان الملاحظة (مثل المضارع التام)",
    "Write your English notes here...": "اكتب ملاحظاتك في اللغة الإنجليزية هنا...",
    "Save Note": "حفظ الملاحظة",
    "Update Note": "تحديث الملاحظة",
    "Cancel": "إلغاء",
    "Saved Notes": "الملاحظات المحفوظة",
    "No saved notes yet.": "لا توجد ملاحظات محفوظة حتى الآن.",
    "Delete this note?": "هل تريد حذف هذه الملاحظة؟",
    "Please enter both a title and note content.": "من فضلك أدخل عنوان الملاحظة ومحتواها.",

    // ACHIEVEMENTS
    "First Steps": "الخطوات الأولى",
    "Getting Serious": "بدأت تأخذ الأمر بجدية",
    "Bookworm": "محب القراءة",
    "Dedicated Learner": "متعلم مجتهد",
    "Study Expert": "خبير المذاكرة",
    "All-Rounder": "متعدد المهارات",

    // ALERTS
    "Please enter your name first!": "من فضلك أدخل اسمك أولاً!",
    "Untitled task": "مهمة بدون عنوان",

    // FOOTER
    "StudyPilot | Your studies. Your plan. Your progress.": "StudyPilot | دراستك. خطتك. تقدمك.",

    // DARK MODE
    "🌙 Dark Mode": "🌙 الوضع الداكن",
    "☀️ Light Mode": "☀️ الوضع الفاتح"
};


/* ==========================================
   LANGUAGE STORAGE
========================================== */

function getLanguage() {
    return localStorage.getItem(languageKey) || "en";
}


/* ==========================================
   TRANSLATE TEXT
========================================== */

function translateText(text, language) {

    if (language === "en") {

        return text.replace(
            "لو انت بصيت كويس و بتقرا الرسالة دي, اطلع بدعوة حلوة منك لاختي الله يرحمها",
            "If you took a moment to read this, please make a kind du'a for my sister. May Allah have mercy on her."
        );
    }

    const trimmed = text.trim();
    const normalized = trimmed.replace(/\s+/g, " ");

    // Exact translations
    if (translations[normalized]) {
        return text.replace(trimmed, translations[normalized]);
    }

    let result = text;

    // Prayer message
    result = result.replace(
        "لو انت بصيت كويس و بتقرا الرسالة دي, اطلع بدعوة حلوة منك لاختي الله يرحمها",
        "لو قرأت هذه الرسالة، فلا تنسَ الدعاء لأختي. رحمها الله."
    );

    // Task counter
    result = result.replace(
        /(\d+)\s+tasks remaining/g,
        "$1 مهام متبقية"
    );

    result = result.replace(
        /(\d+)\s+task remaining/g,
        "$1 مهمة متبقية"
    );

    // Dynamic task priorities and dates
    result = result.replace(/\bHIGH\b/g, "عالية");
    result = result.replace(/\bMEDIUM\b/g, "متوسطة");
    result = result.replace(/\bLOW\b/g, "منخفضة");

    result = result.replace(/\bDue:/g, "موعد التسليم:");
    result = result.replace(/\bNo deadline\b/g, "بدون موعد تسليم");

    // Personalized welcome message
    result = result.replace(
        /^Welcome to StudyPilot,\s*(.+)!$/,
        "مرحبًا بك في StudyPilot، $1!"
    );

    // Achievement messages
    result = result.replace(
        "🏆 CONGRATULATIONS! 🏆",
        "🏆 تهانينا! 🏆"
    );

    result = result.replace(
        "You've unlocked:",
        "لقد حصلت على:"
    );

    return result;
}


/* ==========================================
   PRESERVE ORIGINAL TEXT
========================================== */

const originalTextNodes = new WeakMap();
const originalAttributes = new WeakMap();

function translateTextNode(node, language) {

    if (!originalTextNodes.has(node)) {
        originalTextNodes.set(node, node.nodeValue);
    }

    const original = originalTextNodes.get(node);

    node.nodeValue = translateText(original, language);
}


function translateElementAttributes(element, language) {

    const attributes = [
        "placeholder",
        "title",
        "aria-label"
    ];

    attributes.forEach(function(attribute) {

        if (!element.hasAttribute(attribute)) return;

        let saved = originalAttributes.get(element);

        if (!saved) {
            saved = {};
            originalAttributes.set(element, saved);
        }

        if (saved[attribute] === undefined) {
            saved[attribute] = element.getAttribute(attribute);
        }

        element.setAttribute(
            attribute,
            translateText(saved[attribute], language)
        );
    });
}


/* ==========================================
   TRANSLATE PAGE ELEMENTS
========================================== */

function translateElement(element, language) {

    if (!element || element.nodeType !== Node.ELEMENT_NODE) {
        return;
    }

    if (
        element.tagName === "SCRIPT" ||
        element.tagName === "STYLE" ||
        element.tagName === "TEXTAREA"
    ) {
        return;
    }

    if (element.isContentEditable) return;

    translateElementAttributes(element, language);

    element.childNodes.forEach(function(node) {

        if (node.nodeType === Node.TEXT_NODE) {

            translateTextNode(node, language);

        } else if (node.nodeType === Node.ELEMENT_NODE) {

            translateElement(node, language);
        }
    });
}


/* ==========================================
   APPLY LANGUAGE
========================================== */

function applyLanguage(language) {

    document.documentElement.lang =
        language === "ar" ? "ar" : "en";

    document.documentElement.dir =
        language === "ar" ? "rtl" : "ltr";

    translateElement(document.body, language);

    const button = document.getElementById("language-toggle");

    if (button) {

        button.textContent =
            language === "ar" ? "English" : "العربية";
    }
}


/* ==========================================
   AUTOMATIC TRANSLATION OF NEW CONTENT
========================================== */

let languageObserver = null;




/* ==========================================
   CREATE LANGUAGE BUTTON
========================================== */

function createLanguageButton() {

    const nav = document.querySelector(
        ".navbar, .subject-navbar"
    );

    if (!nav || document.getElementById("language-toggle")) {
        return;
    }

    const button = document.createElement("button");

    button.id = "language-toggle";
    button.type = "button";
    button.className = "language-button";

    button.addEventListener("click", function() {

        const newLanguage =
            getLanguage() === "en" ? "ar" : "en";

        localStorage.setItem(languageKey, newLanguage);

        applyLanguage(newLanguage);
    });

    nav.appendChild(button);
}


/* ==========================================
   TRANSLATE ALERTS AND PROMPTS
========================================== */

const originalAlert = window.alert.bind(window);
const originalConfirm = window.confirm.bind(window);
const originalPrompt = window.prompt.bind(window);

window.alert = function(message) {

    return originalAlert(
        translateText(String(message), getLanguage())
    );
};

window.confirm = function(message) {

    return originalConfirm(
        translateText(String(message), getLanguage())
    );
};

window.prompt = function(message, defaultValue) {

    return originalPrompt(
        translateText(String(message), getLanguage()),
        defaultValue
    );
};


/* ==========================================
   PAGE INITIALIZATION
========================================== */

document.addEventListener("DOMContentLoaded", function() {

    createLanguageButton();

    applyLanguage(getLanguage());

    startLanguageObserver();

});


/* ==========================================
   DARK MODE
========================================== */

function applyTheme() {

    const savedTheme = localStorage.getItem("studypilotTheme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

    } else {

        document.body.classList.remove("dark-mode");
    }

    const button = document.getElementById("themeToggle");

    if (button) {

        button.textContent =
            savedTheme === "dark"
                ? "☀️ Light Mode"
                : "🌙 Dark Mode";
    }
}


function createThemeButton() {

    if (document.getElementById("themeToggle")) return;

    const navbar = document.querySelector(
        ".navbar, .subject-navbar"
    );

    if (!navbar) return;

    const button = document.createElement("button");

    button.id = "themeToggle";
    button.type = "button";
    button.textContent = "🌙 Dark Mode";

    button.style.cssText = `
        padding: 9px 15px;
        margin: 5px;
        border: none;
        border-radius: 8px;
        background: #2878C8;
        color: white;
        cursor: pointer;
        font-weight: bold;
    `;

    button.addEventListener("click", function() {

        const isDark =
            document.body.classList.toggle("dark-mode");

        localStorage.setItem(
            "studypilotTheme",
            isDark ? "dark" : "light"
        );

        applyTheme();

    });

    navbar.appendChild(button);
}


document.addEventListener("DOMContentLoaded", function() {

    createThemeButton();

    applyTheme();

});


/* ==========================================
   WELCOME SYSTEM
========================================== */

document.addEventListener("DOMContentLoaded", function() {

    const overlay = document.getElementById("welcomeOverlay");
    const nameInput = document.getElementById("visitorName");
    const saveButton = document.getElementById("saveVisitorName");
    const skipButton = document.getElementById("skipWelcome");
    const navLinks = document.querySelector(".nav-links");

    if (!overlay || !nameInput || !saveButton || !skipButton) {
        return;
    }

    const savedName = localStorage.getItem("studypilotVisitorName");
    const skipped = localStorage.getItem("studypilotWelcomeSkipped");

    function showGreeting(name) {

        const heroContent = document.querySelector(".hero-content");

        if (!heroContent) return;

        let greeting = document.getElementById("visitorGreeting");

        if (!greeting) {

            greeting = document.createElement("p");
            greeting.id = "visitorGreeting";
            greeting.className = "visitor-greeting";

            const heroTitle = heroContent.querySelector("h1");

            if (heroTitle) {
                heroTitle.before(greeting);
            } else {
                heroContent.prepend(greeting);
            }
        }

        greeting.textContent =
            "Welcome to StudyPilot, " + name + "!";

    }

    if (savedName) {

        overlay.style.display = "none";
        showGreeting(savedName);

    } else if (skipped === "true") {

        overlay.style.display = "none";
    }

    saveButton.addEventListener("click", function() {

        const name = nameInput.value.trim();

        if (name === "") {

            alert("Please enter your name first!");
            return;
        }

        localStorage.setItem("studypilotVisitorName", name);

        localStorage.removeItem("studypilotWelcomeSkipped");

        overlay.style.display = "none";

        showGreeting(name);

    });

    nameInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            saveButton.click();
        }

    });

    skipButton.addEventListener("click", function() {

        localStorage.setItem("studypilotWelcomeSkipped", "true");

        overlay.style.display = "none";

    });

    if (navLinks && !document.getElementById("changeNameButton")) {

        const changeButton = document.createElement("button");

        changeButton.id = "changeNameButton";
        changeButton.type = "button";
        changeButton.textContent = "Change Name";

        changeButton.style.cssText = `
            background: #2878C8;
            color: white;
            border: none;
            padding: 9px 14px;
            border-radius: 8px;
            cursor: pointer;
            margin: 5px;
            font-weight: bold;
        `;

        changeButton.addEventListener("click", function() {

            nameInput.value =
                localStorage.getItem("studypilotVisitorName") || "";

            overlay.style.display = "flex";

            nameInput.focus();

        });

        navLinks.appendChild(changeButton);
    }

});


/* ==========================================
   BACK TO TOP
========================================== */

document.addEventListener("DOMContentLoaded", function() {

    const backToTop = document.createElement("button");

    backToTop.id = "backToTop";
    backToTop.type = "button";
    backToTop.innerHTML = "↑";

    backToTop.setAttribute("aria-label", "Back to top");

    document.body.appendChild(backToTop);

    window.addEventListener("scroll", function() {

        if (window.scrollY > 300) {

            backToTop.classList.add("show");

        } else {

            backToTop.classList.remove("show");
        }

    });

    backToTop.addEventListener("click", function() {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});
