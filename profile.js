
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

    const deleteButton =
        document.getElementById("deleteAccountButton");

    const restoreButton =
        document.getElementById("restoreAccountButton");

    if (!supabase) {
        console.error("Supabase client is unavailable.");
        alert("Could not connect to StudyPilot. Please refresh.");
        return;
    }

    try {

        // ==========================================
        // IDENTIFY THE AUTHENTICATED STUDENT
        // ==========================================

        const { data: userData, error: userError } =
            await supabase.auth.getUser();

        if (userError) throw userError;

        const user = userData.user;

        if (!user) {
            window.location.href = "login.html";
            return;
        }

        // ==========================================
        // LOAD STUDENT INFORMATION
        // ==========================================

        const { data: student, error: studentError } =
            await supabase
                .from("students")
                .select("full_name, deletion_requested_at")
                .eq("id", user.id)
                .maybeSingle();

        if (studentError) throw studentError;

        const registrationName =
            student?.full_name ||
            user.user_metadata?.full_name ||
            "Student";

        // ==========================================
        // CUSTOM DISPLAY NAME
        // ==========================================

        const displayNameKey =
            `studypilotCustomDisplayName_${user.id}`;

        let currentDisplayName =
            localStorage.getItem(displayNameKey) ||
            registrationName;

        function updateDisplayName(name) {

            registrationNameElement.textContent =
                registrationName;

            displayNameElement.textContent = name;

            profileDisplayName.textContent = name;

            profileRegistrationName.textContent =
                "Registration name: " + registrationName;
        }

        updateDisplayName(currentDisplayName);

        editButton.addEventListener("click", function() {

            const newName = prompt(
                "Enter your new display name:",
                currentDisplayName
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

            currentDisplayName = cleanedName;

            updateDisplayName(currentDisplayName);

            alert("Your display name has been updated!");

        });

        // ==========================================
        // ACCOUNT DELETION STATUS
        // ==========================================

        const accountSettings =
            document.querySelector(".account-settings");

        const deletionStatus =
            document.createElement("p");

        deletionStatus.id = "deletionStatus";
        deletionStatus.style.marginBottom = "20px";

        if (accountSettings) {
            const firstSetting =
                accountSettings.querySelector(".profile-setting");

            accountSettings.insertBefore(
                deletionStatus,
                firstSetting
            );
        }

        let deletionRequestedAt =
            student?.deletion_requested_at || null;

        function updateDeletionUI() {

            const requestIsPending =
                Boolean(deletionRequestedAt);

            deleteButton.disabled = requestIsPending;
            restoreButton.disabled = !requestIsPending;

            if (requestIsPending) {

                const requestDate =
                    new Date(deletionRequestedAt);

                const formattedDate =
                    requestDate.toLocaleString();

                deletionStatus.textContent =
                    "Deletion request recorded on " +
                    formattedDate +
                    ". Your account is in its 30-day recovery period. " +
                    "You can request restoration while recovery is available.";

            } else {

                deletionStatus.textContent =
                    "Your account is active. No deletion request is pending.";

            }
        }

        updateDeletionUI();

        // ==========================================
        // REQUEST ACCOUNT DELETION
        // ==========================================

      
deleteButton.addEventListener("click", async function() {

    const confirmed = confirm(
        "Are you sure you want to request account deletion?\n\n" +
        "Your account will enter a 30-day recovery period. " +
        "You can request restoration during this period, " +
        "provided deletion processing has not begun.\n\n" +
        "You will be logged out after submitting this request."
    );

    if (!confirmed) return;

    deleteButton.disabled = true;
    deleteButton.textContent = "Processing...";

    try {

        const { data, error } =
            await supabase.rpc("request_account_deletion");

        if (error) throw error;

        deletionRequestedAt = data;

        updateDeletionUI();

        alert(
            "Your deletion request has been recorded.\n\n" +
            "You will now be logged out. " +
            "You can sign in again during the 30-day recovery period " +
            "to restore your account."
        );

        // Log the student out
        const { error: signOutError } =
            await supabase.auth.signOut();

        if (signOutError) {

            console.error("Logout failed:", signOutError);

            alert(
                "Your deletion request was saved, but automatic logout failed. " +
                "Please log out manually."
            );

            return;
        }

        // Return to login page
        window.location.replace("login.html");

    } catch (error) {

        console.error("Account deletion request failed:", error);

        alert(
            "Could not complete your deletion request. Please try again."
        );

    } finally {

        deleteButton.textContent = "Delete Account";
        updateDeletionUI();

    }

});


        // ==========================================
        // RESTORE ACCOUNT
        // ==========================================

        restoreButton.addEventListener("click", async function() {

            if (!deletionRequestedAt) {
                alert("There is no pending deletion request.");
                return;
            }

            const confirmed = confirm(
                "Do you want to restore your StudyPilot account?"
            );

            if (!confirmed) return;

            restoreButton.disabled = true;
            restoreButton.textContent = "Restoring...";

            try {

                const { data, error } =
                    await supabase.rpc(
                        "restore_student_account"
                    );

                if (error) throw error;

                if (data !== true) {
                    throw new Error(
                        "The account could not be restored."
                    );
                }

                deletionRequestedAt = null;

                updateDeletionUI();

                alert(
                    "Your StudyPilot account has been restored successfully!"
                );

            } catch (error) {

                console.error(
                    "Account restoration failed:",
                    error
                );

                alert(
                    "Could not restore your account. " +
                    "The recovery period may have expired, " +
                    "or deletion processing may have begun."
                );

            } finally {

                restoreButton.textContent = "Restore Account";

                updateDeletionUI();

            }

        });

    } catch (error) {

        console.error("Profile loading failed:", error);

        alert(
            "Could not load your profile. Please try again."
        );

    }

});
