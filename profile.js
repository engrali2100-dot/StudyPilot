
"use strict";

// ==========================================
// STUDYPILOT - PROFILE DASHBOARD
// ==========================================

document.addEventListener("DOMContentLoaded", async function() {

    const supabase = window.StudyPilotSupabase;

    const registrationNameElement =
        document.getElementById("registrationName");

    const displayNameElement =
        document.getElementById("displayName");

    const profileDisplayName =
        document.getElementById("profileDisplayName");

    const profileRegistrationName =
        document.getElementById("profileRegistrationName");

    const editButton =
        document.getElementById("editDisplayName");

    if (!supabase) {
        console.error("Supabase client is unavailable.");
        alert("Could not connect to StudyPilot. Please refresh.");
        return;
    }

    try {

        // Identify the authenticated student
        const { data: userData, error: userError } =
            await supabase.auth.getUser();

        if (userError) throw userError;

        const user = userData.user;

        if (!user) {
            window.location.href = "login.html";
            return;
        }

        // Load the original registration name
        const { data: student, error: studentError } =
            await supabase
                .from("students")
                .select("full_name")
                .eq("id", user.id)
                .maybeSingle();

        if (studentError) throw studentError;

        const registrationName =
            student?.full_name ||
            user.user_metadata?.full_name ||
            "Student";

        // Load the private custom display name
        const displayNameKey =
            `studypilotCustomDisplayName_${user.id}`;

        const customDisplayName =
            localStorage.getItem(displayNameKey);

        const displayName =
            customDisplayName || registrationName;

        // Display the information
        registrationNameElement.textContent =
            registrationName;

        displayNameElement.textContent =
            displayName;

        profileDisplayName.textContent =
            displayName;

        profileRegistrationName.textContent =
            "Registration name: " + registrationName;

        // Change custom display name
        editButton.addEventListener("click", function() {

            const newName = prompt(
                "Enter your new display name:",
                displayName
            );

            if (newName === null) return;

            const cleanedName = newName.trim();

            if (!cleanedName) {
                alert("Please enter a valid name.");
                return;
            }

            localStorage.setItem(
                displayNameKey,
                cleanedName
            );

            displayNameElement.textContent =
                cleanedName;

            profileDisplayName.textContent =
                cleanedName;

            alert("Your display name has been updated!");

        });

    } catch (error) {

        console.error("Profile loading failed:", error);

        alert(
            "Could not load your profile. Please try again."
        );
    }

});

