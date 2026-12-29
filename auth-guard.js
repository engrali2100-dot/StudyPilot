
"use strict";

// ==========================================
// STUDYPILOT - PAGE AUTHENTICATION GUARD
// ==========================================

const SUPABASE_URL = "https://adtoebriudsckgpjrrcm.supabase.co";

const SUPABASE_KEY = "sb_publishable_FJ5TeyqC3k8Jiqb3fHiArA_CLwVg2KC";

document.addEventListener("DOMContentLoaded", async () => {

    try {
        const supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );

        const { data, error } = await supabaseClient.auth.getSession();

        if (error || !data.session) {
            window.location.replace("login.html");
            return;
        }

        document.body.classList.add("authenticated");

    } catch (error) {
        console.error("Authentication check failed:", error);
        window.location.replace("login.html");
    }

});
