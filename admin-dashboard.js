"use strict";

// ==========================================
// STUDYPILOT DEVELOPER DASHBOARD
// ==========================================

const SUPABASE_URL = "https://adtoebriudsckgpjrrcm.supabase.co";
const SUPABASE_KEY = "sb_publishable_FJ5TeyqC3k8Jiqb3fHiArA_CLwVg2KC";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let refreshTimer = null;
let authBusy = false;

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {
    createDashboardStyles();
    createLoginScreen();
    createAuthGate();
    createLogoutButton();

    document.querySelector("main").hidden = true;

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        showLoginError(error.message);
        return;
    }

    if (data.session) {
        document.getElementById("adminLogin").hidden = true;
        await continueAuthentication();
    }
});

// ==========================================
// STYLES
// ==========================================

function createDashboardStyles() {
    const style = document.createElement("style");

    style.textContent = `
        main[hidden] {
            display: none !important;
        }

        #adminLogin,
        #mfaGate {
            max-width: 430px;
            margin: 70px auto;
            padding: 30px;
            background: white;
            border: 1px solid #dce8f5;
            border-radius: 16px;
            box-shadow: 0 5px 20px rgba(36,59,83,.06);
        }

        #adminLogin h2,
        #mfaGate h2 {
            margin-bottom: 10px;
            color: #243B53;
        }

        #adminLogin p,
        #mfaGate p {
            color: #526579;
            margin-bottom: 18px;
        }

        #adminLogin input,
        #mfaGate input {
            box-sizing: border-box;
            width: 100%;
            padding: 13px;
            margin-bottom: 14px;
            border: 1px solid #dce8f5;
            border-radius: 8px;
            font-size: 15px;
        }

        #adminLogin button,
        #mfaGate button,
        #adminLogout {
            padding: 12px 18px;
            background: #3989E8;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: bold;
        }

        #adminLogin button {
            width: 100%;
        }

        #adminLogin button:disabled,
        #mfaGate button:disabled {
            opacity: .6;
            cursor: wait;
        }

        #loginError,
        #mfaMessage {
            color: #c0392b;
            font-size: 13px;
            margin-top: 14px;
            overflow-wrap: anywhere;
        }

        #adminLogout {
            background: #243B53;
            margin-left: 12px;
        }

        #mfaQRCode {
            display: block;
            width: 220px;
            max-width: 100%;
            margin: 20px auto;
        }

        #mfaGate {
            text-align: center;
        }

        #dashboardStatus {
            color: #526579;
            margin-bottom: 18px;
            font-size: 13px;
        }

        .data-table {
            width: 100%;
            border-collapse: collapse;
        }

        .data-table th,
        .data-table td {
            padding: 12px 8px;
            border-bottom: 1px solid #dce8f5;
            text-align: left;
            font-size: 14px;
        }

        @media(max-width: 480px) {
            #adminLogin,
            #mfaGate {
                margin: 35px 20px;
            }
        }
    `;

    document.head.appendChild(style);
}

// ==========================================
// LOGIN SCREEN
// ==========================================

function createLoginScreen() {
    const login = document.createElement("section");

    login.id = "adminLogin";

    login.innerHTML = `
        <h2>Developer Login</h2>
        <p>Sign in with your authorized StudyPilot developer account.</p>

        <form id="adminLoginForm">
            <input
                id="adminEmail"
                type="email"
                placeholder="Email address"
                autocomplete="username"
                required
            >

            <input
                id="adminPassword"
                type="password"
                placeholder="Password"
                autocomplete="current-password"
                required
            >

            <button id="loginButton" type="submit">
                Sign In
            </button>

            <div id="loginError" role="alert"></div>
        </form>
    `;

    document.querySelector("main").before(login);

    document.getElementById("adminLoginForm")
        .addEventListener("submit", async (event) => {
            event.preventDefault();

            const button = document.getElementById("loginButton");
            const errorBox = document.getElementById("loginError");

            button.disabled = true;
            button.textContent = "Signing in...";
            errorBox.textContent = "";

            const email = document.getElementById("adminEmail").value;
            const password = document.getElementById("adminPassword").value;

            try {
                const { error } =
                    await supabaseClient.auth.signInWithPassword({
                        email,
                        password
                    });

                document.getElementById("adminPassword").value = "";

                if (error) {
                    errorBox.textContent = error.message;
                    return;
                }

                login.hidden = true;

                await continueAuthentication();

            } catch (error) {
                errorBox.textContent = error.message;

            } finally {
                button.disabled = false;
                button.textContent = "Sign In";
            }
        });
}

// ==========================================
// MFA GATE
// ==========================================

function createAuthGate() {
    const gate = document.createElement("section");

    gate.id = "mfaGate";
    gate.hidden = true;

    document.getElementById("adminLogin")
        .after(gate);
}

function showMFAMessage(message, isError = true) {
    const box = document.getElementById("mfaMessage");

    if (box) {
        box.textContent = message;
        box.style.color = isError ? "#c0392b" : "#2878C8";
    }
}

// ==========================================
// AUTHENTICATION FLOW
// ==========================================

async function continueAuthentication() {
    if (authBusy) return;

    authBusy = true;

    const gate = document.getElementById("mfaGate");
    const login = document.getElementById("adminLogin");

    login.hidden = true;
    gate.hidden = false;
    document.querySelector("main").hidden = true;
    document.getElementById("adminLogout").hidden = false;

    gate.innerHTML = `
        <h2>Checking Authentication</h2>
        <p>Please wait...</p>
    `;

    try {
        const { data: aalData, error: aalError } =
            await supabaseClient.auth.mfa.getAuthenticatorAssuranceLevel();

        if (aalError) {
            throw aalError;
        }

        const { data: factorData, error: factorError } =
            await supabaseClient.auth.mfa.listFactors();

        if (factorError) {
            throw factorError;
        }

        const verifiedFactors = (factorData.totp || [])
            .filter(factor => factor.status === "verified");

        if (verifiedFactors.length === 0) {
            renderMFAEnrollment();
            return;
        }

        if (aalData.currentLevel !== "aal2") {
            renderMFAChallenge(verifiedFactors[0]);
            return;
        }

        gate.hidden = true;

        await verifyDeveloperAccess();

    } catch (error) {
        gate.hidden = false;

        gate.innerHTML = `
            <h2>Authentication Error</h2>
            <p id="mfaMessage"></p>
        `;

        showMFAMessage(error.message);

    } finally {
        authBusy = false;
    }
}

// ==========================================
// FIRST-TIME MFA ENROLLMENT
// ==========================================

function renderMFAEnrollment() {
    const gate = document.getElementById("mfaGate");

    gate.innerHTML = `
        <h2>Secure Your Developer Account</h2>

        <p>
            Two-factor authentication is required
            before accessing your dashboard.
        </p>

        <button id="startMFAButton">
            Set Up Authenticator
        </button>

        <p id="mfaMessage"></p>
    `;

    document.getElementById("startMFAButton")
        .addEventListener("click", setupAdminMFA);
}

async function setupAdminMFA() {
    const button = document.getElementById("startMFAButton");

    button.disabled = true;
    button.textContent = "Generating QR Code...";

    try {
        const { data, error } =
            await supabaseClient.auth.mfa.enroll({
                factorType: "totp",
                friendlyName: "StudyPilot Developer"
            });

        if (error) {
            throw error;
        }

        const factorId = data.id;

        const gate = document.getElementById("mfaGate");

        gate.innerHTML = `
            <h2>Scan Your QR Code</h2>

            <p>
                Open Google Authenticator and scan
                this QR code.
            </p>

            <img
                id="mfaQRCode"
                alt="Authenticator QR Code"
            >

            <p>
                Enter the six-digit code displayed
                in your authenticator app.
            </p>

            <input
                id="mfaCode"
                type="text"
                inputmode="numeric"
                autocomplete="one-time-code"
                maxlength="6"
                placeholder="000000"
            >

            <button id="verifyMFAButton">
                Verify and Enable
            </button>

            <p id="mfaMessage"></p>
        `;

        document.getElementById("mfaQRCode").src =
            data.totp.qr_code;

        document.getElementById("verifyMFAButton")
            .addEventListener("click", async () => {
                await verifyMFAEnrollment(factorId);
            });

    } catch (error) {
        button.disabled = false;
        button.textContent = "Try Again";
        showMFAMessage(error.message);
    }
}

// ==========================================
// VERIFY FIRST-TIME ENROLLMENT
// ==========================================

async function verifyMFAEnrollment(factorId) {
    const button = document.getElementById("verifyMFAButton");
    const code = document.getElementById("mfaCode").value.trim();

    if (!/^\d{6}$/.test(code)) {
        showMFAMessage("Enter a valid six-digit code.");
        return;
    }

    button.disabled = true;
    button.textContent = "Verifying...";

    try {
        const { data: challenge, error: challengeError } =
            await supabaseClient.auth.mfa.challenge({
                factorId
            });

        if (challengeError) {
            throw challengeError;
        }

        const { error: verifyError } =
            await supabaseClient.auth.mfa.verify({
                factorId,
                challengeId: challenge.id,
                code
            });

        if (verifyError) {
            throw verifyError;
        }

        const gate = document.getElementById("mfaGate");

        gate.innerHTML = `
            <h2>Authenticator Enabled!</h2>
            <p>Your developer account is now protected.</p>
            <p>Checking your developer permissions...</p>
        `;

        await continueAuthentication();

    } catch (error) {
        button.disabled = false;
        button.textContent = "Verify and Enable";

        showMFAMessage(error.message);
    }
}

// ==========================================
// MFA LOGIN CHALLENGE
// ==========================================

function renderMFAChallenge(factor) {
    const gate = document.getElementById("mfaGate");

    gate.innerHTML = `
        <h2>Two-Factor Verification</h2>

        <p>
            Open Google Authenticator and enter
            your current six-digit code.
        </p>

        <input
            id="mfaCode"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            maxlength="6"
            placeholder="000000"
        >

        <button id="verifyMFAButton">
            Verify and Continue
        </button>

        <p id="mfaMessage"></p>
    `;

    document.getElementById("verifyMFAButton")
        .addEventListener("click", async () => {
            await verifyMFALogin(factor.id);
        });
}

async function verifyMFALogin(factorId) {
    const button = document.getElementById("verifyMFAButton");
    const code = document.getElementById("mfaCode").value.trim();

    if (!/^\d{6}$/.test(code)) {
        showMFAMessage("Enter a valid six-digit code.");
        return;
    }

    button.disabled = true;
    button.textContent = "Verifying...";

    try {
        const { data: challenge, error: challengeError } =
            await supabaseClient.auth.mfa.challenge({
                factorId
            });

        if (challengeError) {
            throw challengeError;
        }

        const { error: verifyError } =
            await supabaseClient.auth.mfa.verify({
                factorId,
                challengeId: challenge.id,
                code
            });

        if (verifyError) {
            throw verifyError;
        }

        document.getElementById("mfaGate").hidden = true;

        await continueAuthentication();

    } catch (error) {
        button.disabled = false;
        button.textContent = "Verify and Continue";

        showMFAMessage(error.message);
    }
}

// ==========================================
// DEVELOPER AUTHORIZATION
// ==========================================

async function verifyDeveloperAccess() {
    const login = document.getElementById("adminLogin");
    const gate = document.getElementById("mfaGate");

    gate.hidden = false;
    gate.innerHTML = `
        <h2>Checking Developer Permissions</h2>
        <p>Please wait...</p>
    `;

    try {
        const { data: aalData, error: aalError } =
            await supabaseClient.auth.mfa.getAuthenticatorAssuranceLevel();

        if (aalError) throw aalError;

        if (aalData.currentLevel !== "aal2") {
            throw new Error("MFA verification is required.");
        }

        const { data, error } = await supabaseClient.rpc(
            "is_registered_developer"
        );

        if (error) throw error;

        if (data !== true) {
            await supabaseClient.auth.signOut();

            gate.hidden = true;
            login.hidden = false;
            document.getElementById("adminLogout").hidden = true;

            showLoginError(
                "This account is not authorized to access the developer dashboard."
            );

            return;
        }

        gate.hidden = true;
        login.hidden = true;
        document.querySelector("main").hidden = false;
        document.getElementById("adminLogout").hidden = false;

               await loadDashboard();
        await loadStudentDirectory();
        await loadEternalHistory();

        stopDashboardRefresh();

       refreshTimer = setInterval(async () => {
    await loadDashboard();
    await loadStudentDirectory();
    await loadEternalHistory();
}, 30000);

    } catch (error) {
        gate.hidden = false;
        gate.innerHTML = `
            <h2>Access Verification Failed</h2>
            <p id="mfaMessage"></p>
        `;

        showMFAMessage(error.message);
    }
}
// ==========================================
// LOGOUT
// ==========================================

function createLogoutButton() {
    const button = document.createElement("button");

    button.id = "adminLogout";
    button.textContent = "Log Out";
    button.hidden = true;

    button.addEventListener("click", async () => {
        stopDashboardRefresh();

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert("Logout failed: " + error.message);
            return;
        }

        document.querySelector("main").hidden = true;

        document.getElementById("adminLogin").hidden = false;
        document.getElementById("mfaGate").hidden = true;

        button.hidden = true;

        document.getElementById("loginError").textContent = "";
    });

    document.querySelector("header").appendChild(button);
}

// ==========================================
// HELPERS
// ==========================================

function firstRow(data) {
    if (Array.isArray(data)) {
        return data[0] || {};
    }

    return data || {};
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleString();
}

function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "—";
    return cell;
}

function showTableMessage(element, message, columns = 2) {
    element.replaceChildren();

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = columns;
    cell.textContent = message;

    row.appendChild(cell);
    element.appendChild(row);
}

function stopDashboardRefresh() {
    if (refreshTimer) {
        clearInterval(refreshTimer);
        refreshTimer = null;
    }
}

function showLoginError(message) {
    document.getElementById("loginError").textContent = message;
}

// ==========================================
// LOAD ANALYTICS
// ==========================================

async function loadDashboard() {
    const status = document.getElementById("dashboardStatus");

    if (status) {
        status.textContent = "Refreshing analytics...";
    }

    try {
        const results = await Promise.all([
            supabaseClient.rpc("get_site_analytics_summary"),
            supabaseClient.rpc("get_online_visitors"),
            supabaseClient.rpc("get_live_site_activity"),
            supabaseClient.rpc("get_popular_site_pages"),
            supabaseClient.rpc("get_recent_site_page_views")
        ]);

        const errors = results.filter(result => result.error);

        if (errors.length > 0) {
            throw new Error(
                errors.map(item => item.error.message).join(" | ")
            );
        }

        const summary = firstRow(results[0].data);

        document.getElementById("totalVisitors").textContent =
            summary.unique_visitors ?? 0;

        document.getElementById("todayVisitors").textContent =
            summary.today_page_views ?? 0;

        const onlineData = results[1].data;

        const onlineCount = Array.isArray(onlineData)
            ? Number(onlineData[0] ?? 0)
            : Number(onlineData ?? 0);

        document.getElementById("onlineVisitors").textContent =
            Number.isFinite(onlineCount) ? onlineCount : 0;

        renderLiveActivity(results[2].data || []);
        renderPopularPages(results[3].data || []);
        renderRecentViews(results[4].data || []);

        if (status) {
            status.textContent =
                "Last updated: " + new Date().toLocaleTimeString();
        }

    } catch (error) {
        console.error("Dashboard analytics error:", error);

        if (status) {
            status.textContent = "Analytics error: " + error.message;
        }
    }
}

// ==========================================
// LIVE ACTIVITY
// ==========================================

function renderLiveActivity(rows) {
    const container = document.getElementById("liveActivity");

    container.replaceChildren();

    if (!rows.length) {
        container.textContent = "No visitors currently online.";
        return;
    }

    const table = document.createElement("table");
    table.className = "data-table";

    const header = document.createElement("tr");

    ["Current Page", "Last Seen"].forEach(value => {
        const th = document.createElement("th");
        th.textContent = value;
        header.appendChild(th);
    });

    table.appendChild(header);

    rows.forEach(item => {
        const row = document.createElement("tr");

        row.appendChild(createCell(item.current_page));
        row.appendChild(createCell(formatDate(item.last_seen_at)));

        table.appendChild(row);
    });

    container.appendChild(table);
}

// ==========================================
// POPULAR PAGES
// ==========================================

function renderPopularPages(rows) {
    const container = document.getElementById("popularPages");

    container.replaceChildren();

    if (!rows.length) {
        container.textContent = "No page statistics available yet.";
        return;
    }

    const table = document.createElement("table");
    table.className = "data-table";

    const header = document.createElement("tr");

    ["Page", "Views", "Unique Visitors"].forEach(value => {
        const th = document.createElement("th");
        th.textContent = value;
        header.appendChild(th);
    });

    table.appendChild(header);

    rows.slice(0, 3).forEach(item => {
        const row = document.createElement("tr");

        row.appendChild(createCell(item.page_path));
        row.appendChild(createCell(item.total_views));
        row.appendChild(createCell(item.unique_visitors));

        table.appendChild(row);
    });

    container.appendChild(table);
}

// ==========================================
// RECENT PAGE VIEWS
// ==========================================

function renderRecentViews(rows) {
    const container = document.getElementById("recentPageViews");

    container.replaceChildren();

    const tableHeader = document.querySelector(
        "table thead tr"
    );

    if (tableHeader) {
        tableHeader.replaceChildren();

        ["Page", "Viewed At"].forEach(value => {
            const th = document.createElement("th");
            th.textContent = value;
            tableHeader.appendChild(th);
        });
    }

    if (!rows.length) {
        showTableMessage(container, "No recent page views yet.");
        return;
    }

    rows.forEach(item => {
        const row = document.createElement("tr");

        row.appendChild(createCell(item.page_path));
        row.appendChild(createCell(formatDate(item.viewed_at)));

        container.appendChild(row);
    });
}
// ==========================================
// ETERNAL STUDENT DIRECTORY
// ==========================================

let studentDirectoryRows = [];
let studentSearchBound = false;

async function loadStudentDirectory() {
    const status = document.getElementById("studentDirectoryStatus");
    const body = document.getElementById("studentDirectoryBody");

    if (!status || !body) return;

    status.textContent = "Loading students...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "get_student_directory"
        );

        if (error) throw error;

        studentDirectoryRows = data || [];

        if (!studentSearchBound) {
            document.getElementById("studentSearch")
                .addEventListener("input", renderStudentDirectory);

            studentSearchBound = true;
        }

        renderStudentDirectory();

        status.textContent =
            studentDirectoryRows.length +
            " registered students found.";

    } catch (error) {
        console.error("Student directory error:", error);
        status.textContent = "Directory error: " + error.message;
    }
}

// ==========================================
// RENDER STUDENT DIRECTORY
// ==========================================

function renderStudentDirectory() {
    const body = document.getElementById("studentDirectoryBody");
    const search = document.getElementById("studentSearch");

    if (!body || !search) return;

    body.replaceChildren();

    const query = search.value.trim().toLowerCase();

    const filtered = studentDirectoryRows.filter(student =>
        (student.full_name || "Unnamed student")
            .toLowerCase()
            .includes(query)
    );

    if (!filtered.length) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.className = "empty-state";
        cell.textContent = "No matching students found.";

        row.appendChild(cell);
        body.appendChild(row);
        return;
    }

    filtered.forEach(student => {
        const row = document.createElement("tr");

        row.appendChild(
            createCell(student.full_name || "Unnamed student")
        );

        row.appendChild(
            createCell(formatDate(student.created_at))
        );

        row.appendChild(
            createCell(
                student.eternal_awarded
                    ? "♾️ The Chosen One"
                    : "Not awarded"
            )
        );

        const actionCell = document.createElement("td");
        const button = document.createElement("button");

        button.textContent = student.eternal_awarded
            ? "Revoke"
            : "Award";

        button.style.cssText = `
            padding: 9px 14px;
            border: none;
            border-radius: 7px;
            background: ${student.eternal_awarded ? "#c0392b" : "#3989E8"};
            color: white;
            cursor: pointer;
            font-weight: bold;
        `;

        button.addEventListener("click", () => {
            if (student.eternal_awarded) {
                revokeEternal(student, button);
            } else {
                awardEternal(student, button);
            }
        });

        actionCell.appendChild(button);
        row.appendChild(actionCell);
        body.appendChild(row);
    });
}

// ==========================================
// AWARD ETERNAL
// ==========================================

async function awardEternal(student, button) {
    const studentName = student.full_name || "this student";

    if (!confirm(
        "Award The Chosen One to " + studentName + "?"
    )) {
        return;
    }

    button.disabled = true;
    button.textContent = "Awarding...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "award_eternal_achievement",
            {
                target_student_id: student.student_id
            }
        );

        if (error) throw error;

        if (data !== true) {
            alert("This student already has ETERNAL.");
        } else {
            alert("ETERNAL successfully awarded!");
        }

        await loadStudentDirectory();
        await loadEternalHistory();

    } catch (error) {
        console.error("ETERNAL award error:", error);
        alert("Award failed: " + error.message);

    } finally {
        button.disabled = false;
    }
}

// ==========================================
// REVOKE ETERNAL
// ==========================================

async function revokeEternal(student, button) {
    const studentName = student.full_name || "this student";

    if (!confirm(
        "Are you sure you want to revoke The Chosen One from " +
        studentName + "?"
    )) {
        return;
    }

    button.disabled = true;
    button.textContent = "Revoking...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "revoke_eternal_achievement",
            {
                target_student_id: student.student_id
            }
        );

        if (error) throw error;

        if (data !== true) {
            alert("This student does not currently have ETERNAL.");
        } else {
            alert("ETERNAL successfully revoked.");
        }

        await loadStudentDirectory();
        await loadEternalHistory();

    } catch (error) {
        console.error("ETERNAL revoke error:", error);
        alert("Revocation failed: " + error.message);

    } finally {
        button.disabled = false;
    }
}

// ==========================================
// ETERNAL AWARD HISTORY
// ==========================================

async function loadEternalHistory() {
    const status = document.getElementById("eternalHistoryStatus");
    const body = document.getElementById("eternalHistoryBody");

    if (!status || !body) return;

    status.textContent = "Loading history...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "get_eternal_award_history"
        );

        if (error) throw error;

        body.replaceChildren();

        if (!data || !data.length) {
            status.textContent = "No ETERNAL awards or revocations yet.";
            return;
        }

        data.forEach(item => {
            const row = document.createElement("tr");

            row.appendChild(
                createCell(item.student_name || "Unnamed student")
            );

            row.appendChild(
                createCell(item.action)
            );

            row.appendChild(
                createCell(formatDate(item.created_at))
            );

            body.appendChild(row);
        });

        status.textContent =
            data.length + " history records.";

    } catch (error) {
        console.error("ETERNAL history error:", error);
        status.textContent = "History error: " + error.message;
    }
}