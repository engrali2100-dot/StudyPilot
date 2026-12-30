

"use strict";

// ==========================================
// STUDYPILOT - AUTHENTICATION GUARD
// ==========================================

const SUPABASE_URL = "https://adtoebriudsckgpjrrcm.supabase.co";
const SUPABASE_KEY = "sb_publishable_FJ5TeyqC3k8Jiqb3fHiArA_CLwVg2KC";

document.addEventListener("DOMContentLoaded", async () => {

    try {
       const supabaseClient = window.StudyPilotSupabase;

        // CHECK LOGIN SESSION
        const { data, error } = await supabaseClient.auth.getSession();

        if (error || !data.session) {
            window.location.replace("login.html");
            return;
        }

        document.body.classList.add("authenticated");
        // ==========================================
// MIGRATE OLD LOCAL TASKS TO SUPABASE
// ==========================================

try {
    const studentId = data.session.user.id;

    const migrationResult =
        await window.StudyPilotTaskMigration.migrate(studentId);

    console.log("Task migration result:", migrationResult);

} catch (migrationError) {
    console.error("Task migration could not finish:", migrationError);
}

        // LOGOUT BUTTON
        const logoutButton = document.getElementById("logoutButton");

        if (logoutButton) {
            logoutButton.addEventListener("click", async () => {

                logoutButton.disabled = true;
                logoutButton.textContent = "Logging out...";

                const { error } = await supabaseClient.auth.signOut();

                if (error) {
                    console.error("Logout failed:", error);
                    logoutButton.disabled = false;
                    logoutButton.textContent = "Logout";
                    alert("Logout failed. Please try again.");
                    return;
                }

                window.location.replace("login.html");
            });
        }

    } catch (error) {
        console.error("Authentication check failed:", error);
        window.location.replace("login.html");
    }

});
