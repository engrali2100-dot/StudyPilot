
"use strict";

// ==========================================
// STUDYPILOT - SUPABASE AUTHENTICATION
// ==========================================

// Reuse the shared Supabase client
const supabaseClient = window.StudyPilotSupabase;

// ==========================================
// PAGE ELEMENTS
// ==========================================

const authForm = document.getElementById("authForm");
const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const submitButton = document.getElementById("submitButton");
const switchButton = document.getElementById("switchButton");
const switchText = document.getElementById("switchText");
const confirmPasswordGroup = document.getElementById("confirmPasswordGroup");
const confirmPassword = document.getElementById("confirmPassword");
const password = document.getElementById("password");
const fullNameGroup = document.getElementById("fullNameGroup");
const fullName = document.getElementById("fullName");
const authMessage = document.getElementById("authMessage");
const forgotPasswordButton =
    document.getElementById("forgotPasswordButton");

let isSignUp = false;

// ==========================================
// REDIRECT URLS
// ==========================================

const REDIRECT_URL =
    "https://engrali2100-dot.github.io/StudyPilot/login.html";

const RESET_REDIRECT_URL =
    "https://engrali2100-dot.github.io/StudyPilot/reset-password.html";

// ==========================================
// ROUTE AUTHENTICATED STUDENTS
// ==========================================

async function redirectAuthenticatedStudent() {

    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError) throw userError;

    const user = userData.user;

    if (!user) {
        window.location.replace("login.html");
        return;
    }

    const { data: student, error: studentError } =
        await supabaseClient
            .from("students")
            .select("deletion_requested_at")
            .eq("id", user.id)
            .maybeSingle();

    if (studentError) {
        throw studentError;
    }

    if (student?.deletion_requested_at) {
        window.location.replace("profile.html");
        return;
    }

    window.location.replace("index.html");
}

// ==========================================
// SWITCH BETWEEN SIGN IN AND SIGN UP
// ==========================================

switchButton.addEventListener("click", () => {

    isSignUp = !isSignUp;

    authMessage.textContent = "";
    authForm.reset();

    if (isSignUp) {

        formTitle.textContent = "Create Your Account";
        formSubtitle.textContent =
            "Join StudyPilot and organize your studies.";

        submitButton.textContent = "Create Account";
        switchText.textContent = "Already have an account?";
        switchButton.textContent = "Sign In";

        confirmPasswordGroup.classList.remove("hidden");
        confirmPassword.required = true;

        fullNameGroup.classList.remove("hidden");
        fullName.required = true;

        password.setAttribute("autocomplete", "new-password");

        forgotPasswordButton.classList.add("hidden");

    } else {

        formTitle.textContent = "Welcome Back!";
        formSubtitle.textContent =
            "Sign in to continue your learning journey.";

        submitButton.textContent = "Sign In";
        switchText.textContent = "Don't have an account?";
        switchButton.textContent = "Create Account";

        confirmPasswordGroup.classList.add("hidden");
        confirmPassword.required = false;

        fullNameGroup.classList.add("hidden");
        fullName.required = false;

        password.setAttribute("autocomplete", "current-password");

        forgotPasswordButton.classList.remove("hidden");

    }

});

// ==========================================
// PASSWORD RECOVERY REQUEST
// ==========================================

forgotPasswordButton.addEventListener("click", async () => {

    const email = document.getElementById("email").value.trim();

    authMessage.textContent = "";

    if (!email) {
        authMessage.textContent =
            "Please enter your email address first.";

        document.getElementById("email").focus();
        return;
    }

    forgotPasswordButton.disabled = true;
    forgotPasswordButton.textContent = "Sending...";

    try {

        const { error } =
            await supabaseClient.auth.resetPasswordForEmail(email, {
                redirectTo: RESET_REDIRECT_URL
            });

        if (error) throw error;

        authMessage.textContent =
            "If an account exists for this email, a password recovery link will be sent. Please check your inbox.";

    } catch (error) {

        console.error("Password recovery request error:", error);

        authMessage.textContent =
            "Could not send the recovery email. Please try again.";

    } finally {

        forgotPasswordButton.disabled = false;
        forgotPasswordButton.textContent = "Forgot Password?";

    }

});

// ==========================================
// SIGN UP AND SIGN IN
// ==========================================

authForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const enteredPassword = password.value;

    authMessage.textContent = "";

    if (isSignUp && enteredPassword !== confirmPassword.value) {
        authMessage.textContent = "Passwords do not match.";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Please wait...";

    try {

        if (isSignUp) {

            const { data, error } =
                await supabaseClient.auth.signUp({
                    email: email,
                    password: enteredPassword,
                    options: {
                        emailRedirectTo: REDIRECT_URL,
                        data: {
                            full_name: fullName.value.trim()
                        }
                    }
                });

            if (error) throw error;

            if (data.session) {

                await redirectAuthenticatedStudent();

            } else {

                authMessage.textContent =
                    "Account created! Please check your email and click the confirmation link.";

            }

        } else {

            const { error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: enteredPassword
                });

            if (error) throw error;

            await redirectAuthenticatedStudent();

        }

    } catch (error) {

        console.error("Authentication error:", error);

        authMessage.textContent =
            "Could not complete authentication. Please try again.";

    } finally {

        submitButton.disabled = false;

        submitButton.textContent = isSignUp
            ? "Create Account"
            : "Sign In";

    }

});

// ==========================================
// CHECK EXISTING SESSION
// ==========================================

(async function checkExistingSession() {

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (data.session) {
            await redirectAuthenticatedStudent();
        }

    } catch (error) {

        console.error(
            "Existing session check failed:",
            error
        );

    }

})();
