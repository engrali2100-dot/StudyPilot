
// ==========================================
// STUDYPILOT PASSWORD RESET
// ==========================================

const supabaseClient = window.StudyPilotSupabase;

const resetForm = document.getElementById("resetPasswordForm");
const newPasswordInput = document.getElementById("newPassword");
const confirmPasswordInput = document.getElementById("confirmNewPassword");
const resetButton = document.getElementById("resetButton");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const resetMessage = document.getElementById("resetMessage");
const loginLink = document.getElementById("loginLink");

let recoverySessionReady = false;


// ==========================================
// DISPLAY MESSAGE
// ==========================================

function showMessage(message, isError = false) {
    resetMessage.textContent = message;
    resetMessage.style.color = isError ? "#d93025" : "#2878C8";
}


// ==========================================
// CHECK RECOVERY SESSION
// ==========================================

async function initializePasswordReset() {

    if (!supabaseClient) {
        showMessage("StudyPilot could not connect to the authentication service. Please try again later.", true);
        return;
    }

    try {
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) {
            throw error;
        }

        if (!data.session) {
            formTitle.textContent = "Invalid or Expired Link";
            formSubtitle.textContent = "This password recovery link is no longer valid.";
            showMessage("Please return to the login page and request a new password recovery link.", true);
            loginLink.classList.remove("hidden");
            return;
        }

        recoverySessionReady = true;
        resetForm.classList.remove("hidden");

    } catch (error) {
        console.error("Password recovery session error:", error);

        formTitle.textContent = "Something Went Wrong";
        formSubtitle.textContent = "We couldn't verify your recovery link.";
        showMessage("Please request a new password recovery link.", true);
        loginLink.classList.remove("hidden");
    }
}


// ==========================================
// UPDATE PASSWORD
// ==========================================

resetForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (!recoverySessionReady) {
        showMessage("Your recovery session is not ready. Please request a new link.", true);
        return;
    }

    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (newPassword.length < 8) {
        showMessage("Your password must contain at least 8 characters.", true);
        return;
    }

    if (newPassword !== confirmPassword) {
        showMessage("The passwords do not match.", true);
        return;
    }

    resetButton.disabled = true;
    resetButton.textContent = "Updating...";

    try {
        const { error } = await supabaseClient.auth.updateUser({
            password: newPassword
        });

        if (error) {
            throw error;
        }

        await supabaseClient.auth.signOut();

        recoverySessionReady = false;
        resetForm.classList.add("hidden");

        formTitle.textContent = "Password Updated!";
        formSubtitle.textContent = "Your StudyPilot password has been changed successfully.";

        showMessage("You can now log in using your new password.");

        loginLink.classList.remove("hidden");

    } catch (error) {
        console.error("Password update error:", error);

        showMessage(error.message || "We couldn't update your password. Please try again.", true);

        resetButton.disabled = false;
        resetButton.textContent = "Update Password";
    }

});


// ==========================================
// START
// ==========================================

initializePasswordReset();
