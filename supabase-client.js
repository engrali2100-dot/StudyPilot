"use strict";

// ==========================================
// STUDYPILOT - SHARED SUPABASE CONNECTION
// ==========================================

const STUDYPILOT_SUPABASE_URL =
    "https://adtoebriudsckgpjrrcm.supabase.co";

const STUDYPILOT_SUPABASE_KEY =
    "sb_publishable_FJ5TeyqC3k8Jiqb3fHiArA_CLwVg2KC";

// Create one shared Supabase client
window.StudyPilotSupabase = window.supabase.createClient(
    STUDYPILOT_SUPABASE_URL,
    STUDYPILOT_SUPABASE_KEY
);

console.log("StudyPilot Supabase connection initialized.");