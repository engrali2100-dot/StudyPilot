
"use strict";

// ==========================================
// STUDYPILOT - SUPABASE AUTHENTICATION
// ==========================================

const SUPABASE_URL = "https://adtoebriudsckgpjrrcm.supabase.co";

const SUPABASE_KEY = "sb_publishable_FJ5TeyqC3k8Jiqb3fHiArA_CLwVg2KC";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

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
const authMessage = document.getElementById("authMessage");

let isSignUp = false;

// ==========================================
// EMAIL CONFIRMATION REDIRECT
// ==========================================

const REDIRECT_URL =
    "https://engrali2100-dot.github.io/StudyPilot/login.html";

// ==========================================
// SWITCH BETWEEN SIGN IN AND SIGN UP
// ==========================================

switchButton.addEventListener("click", () => {
    isSignUp = !isSignUp;

    authMessage.textContent = "";
    authForm.reset();

    if (isSignUp) {
        formTitle.textContent = "Create Your Account";
        formSubtitle.textContent = "Join StudyPilot and organize your studies.";
        submitButton.textContent = "Create Account";
        switchText.textContent = "Already have an account?";
        switchButton.textContent = "Sign In";

        confirmPasswordGroup.classList.remove("hidden");
        confirmPassword.required = true;
        password.setAttribute("autocomplete", "new-password");

    } else {
        formTitle.textContent = "Welcome Back!";
        formSubtitle.textContent = "Sign in to continue your learning journey.";
        submitButton.textContent = "Sign In";
        switchText.textContent = "Don't have an account?";
        switchButton.textContent = "Create Account";

        confirmPasswordGroup.classList.add("hidden");
        confirmPassword.required = false;
        password.setAttribute("autocomplete", "current-password");
    }
});

// ==========================================
// AUTHENTICATION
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

            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: enteredPassword,
                options: {
                    emailRedirectTo: REDIRECT_URL
                }
            });

            if (error) throw error;

            if (data.session) {
                window.location.href = "index.html";
            } else {
                authMessage.textContent =
                    "Account created! Please check your email and click the confirmation link.";
            }

        } else {

            const { error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: enteredPassword
            });

            if (error) throw error;

            window.location.href = "index.html";
        }

    } catch (error) {

        authMessage.textContent = error.message;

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

supabaseClient.auth.getSession().then(({ data }) => {
    if (data.session) {
        window.location.href = "index.html";
    }
});
