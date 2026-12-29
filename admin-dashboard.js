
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

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {
    createDashboardStyles();
    createLoginScreen();
    createLogoutButton();

    document.querySelector("main").hidden = true;

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        showLoginError(error.message);
        return;
    }

    if (data.session) {
        await verifyDeveloperAccess();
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

        #adminLogin {
            max-width: 430px;
            margin: 70px auto;
            padding: 30px;
            background: white;
            border: 1px solid #dce8f5;
            border-radius: 16px;
            box-shadow: 0 5px 20px rgba(36,59,83,.06);
        }

        #adminLogin h2 {
            margin-bottom: 10px;
            color: #243B53;
        }

        #adminLogin p {
            color: #526579;
            margin-bottom: 22px;
        }

        #adminLogin input {
            width: 100%;
            padding: 13px;
            margin-bottom: 14px;
            border: 1px solid #dce8f5;
            border-radius: 8px;
            font-size: 15px;
        }

        #adminLogin button,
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

        #adminLogin button:disabled {
            opacity: .6;
            cursor: wait;
        }

        #loginError {
            color: #c0392b;
            font-size: 13px;
            margin-top: 14px;
            overflow-wrap: anywhere;
        }

        #adminLogout {
            background: #243B53;
            margin-left: 12px;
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
            #adminLogin {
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

            const { error } = await supabaseClient.auth.signInWithPassword({
                email,
                password
            });

            document.getElementById("adminPassword").value = "";

            button.disabled = false;
            button.textContent = "Sign In";

            if (error) {
                errorBox.textContent = error.message;
                return;
            }

            await verifyDeveloperAccess();
        });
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
        button.hidden = true;
        document.getElementById("loginError").textContent = "";
    });

    document.querySelector("header").appendChild(button);
}

// ==========================================
// AUTHORIZATION
// ==========================================

async function verifyDeveloperAccess() {
    const login = document.getElementById("adminLogin");
    const errorBox = document.getElementById("loginError");

    errorBox.textContent = "Checking developer permissions...";

    const { data, error } = await supabaseClient.rpc(
        "is_developer_admin"
    );

    if (error) {
        errorBox.textContent =
            "Could not verify developer permissions: " + error.message;
        return;
    }

    if (data !== true) {
        await supabaseClient.auth.signOut();

        errorBox.textContent =
            "This account is not authorized to access the developer dashboard.";

        return;
    }

    login.hidden = true;
    document.querySelector("main").hidden = false;
    document.getElementById("adminLogout").hidden = false;
    const { data: factorData, error: factorListError } =
    await supabaseClient.auth.mfa.listFactors();

if (factorListError) {
    errorBox.textContent = factorListError.message;
    return;
}

const hasVerifiedTotp = factorData.totp?.some(
    factor => factor.status === "verified"
);

if (!hasVerifiedTotp) {
    let setupButton = document.getElementById("setupAdminMFAButton");

    if (!setupButton) {
        setupButton = document.createElement("button");
        setupButton.id = "setupAdminMFAButton";
        setupButton.textContent = "Set Up Two-Factor Authentication";
        setupButton.onclick = setupAdminMFA;

        document.getElementById("adminLogout")
            .insertAdjacentElement("afterend", setupButton);
    }
}

    errorBox.textContent = "";

    await loadDashboard();

    stopDashboardRefresh();

    refreshTimer = setInterval(loadDashboard, 30000);
}
async function setupAdminMFA() {
    const { data, error } = await supabaseClient.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "StudyPilot Developer"
    });

    if (error) {
        alert("MFA enrollment failed: " + error.message);
        return;
    }

    const panel = document.createElement("section");
    panel.id = "mfaSetupPanel";

    panel.innerHTML = `
        <h2>Set Up Two-Factor Authentication</h2>
        <p>Scan this QR code with Google Authenticator.</p>
        <img id="mfaQRCode" alt="Authenticator QR Code"
             style="width:220px;max-width:100%;">
        <p>Enter the six-digit code shown in your app:</p>
        <input id="mfaCode"
               type="text"
               inputmode="numeric"
               maxlength="6"
               placeholder="000000">
        <button id="verifyMFAButton">Verify Code</button>
        <p id="mfaMessage"></p>
    `;

    document.querySelector("main").prepend(panel);

    panel.querySelector("#mfaQRCode").src = data.totp.qr_code;

    const factorId = data.id;

    panel.querySelector("#verifyMFAButton").onclick = async () => {
        const code = panel.querySelector("#mfaCode").value.trim();
        const message = panel.querySelector("#mfaMessage");

        if (!/^\d{6}$/.test(code)) {
            message.textContent = "Enter a valid six-digit code.";
            return;
        }

        const { data: challenge, error: challengeError } =
            await supabaseClient.auth.mfa.challenge({
                factorId
            });

        if (challengeError) {
            message.textContent = challengeError.message;
            return;
        }

        const { error: verifyError } =
            await supabaseClient.auth.mfa.verify({
                factorId,
                challengeId: challenge.id,
                code
            });

        if (verifyError) {
            message.textContent = "Verification failed. Try again.";
            return;
        }

        panel.innerHTML = `
            <h2>Two-Factor Authentication Enabled!</h2>
            <p>Your authenticator has been successfully verified.</p>
        `;
    };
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
            throw new Error(errors.map(item => item.error.message).join(" | "));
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
