
"use strict";

/*
 * StudyPilot Developer Dashboard
 * Local admin dashboard logic
 *
 * Analytics connection will be added after
 * we establish a secure backend endpoint.
 */

document.addEventListener("DOMContentLoaded", () => {
    initializeDashboard();
});

function initializeDashboard() {
    setInitialMetricValues();
    showAnalyticsConnectionStatus();
    updateLastUpdatedTime();
}

function setInitialMetricValues() {
    const metricIds = [
        "onlineVisitors",
        "totalVisitors",
        "totalPageViews",
        "todayVisitors"
    ];

    metricIds.forEach((id) => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = "—";
        }
    });
}

function showAnalyticsConnectionStatus() {
    const activity = document.getElementById("liveActivity");
    const popularPages = document.getElementById("popularPages");
    const recentViews = document.getElementById("recentPageViews");

    if (activity) {
        activity.innerHTML = `
            <p class="empty-state">
                Analytics connection pending.
            </p>
        `;
    }

    if (popularPages) {
        popularPages.innerHTML = `
            <p class="empty-state">
                No analytics data available yet.
            </p>
        `;
    }

    if (recentViews) {
        recentViews.innerHTML = `
            <tr>
                <td colspan="4">
                    Analytics connection pending.
                </td>
            </tr>
        `;
    }
}

function updateLastUpdatedTime() {
    console.log(
        "StudyPilot Developer Dashboard initialized:",
        new Date().toLocaleString()
    );
}
