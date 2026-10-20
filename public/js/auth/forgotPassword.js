// CloudVault two-step password reset request.
// Step 1: POST /auth/forgotPassword  { email }
// Step 2: POST /auth/validatecode  { code } → { valid: true, resetToken }
// On valid code, redirects to /reset-password?token=<resetToken>

const emailForm = document.querySelector("#email-form");
const emailInput = document.querySelector("#email");
const sendCodeButton = document.querySelector("#send-code-button");
const sendCodeLabel = document.querySelector("#send-code-label");
const sendCodeSpinner = document.querySelector("#send-code-spinner");

const codeStep = document.querySelector("#code-step");
const sentToEmail = document.querySelector("#sent-to-email");
const codeForm = document.querySelector("#code-form");
const codeInput = document.querySelector("#verification-code");
const verifyCodeButton = document.querySelector("#verify-code-button");
const verifyCodeLabel = document.querySelector("#verify-code-label");
const verifyCodeSpinner = document.querySelector("#verify-code-spinner");
const resendCodeButton = document.querySelector("#resend-code");

const messageBox = document.querySelector("#page-message");

const REQUEST_ENDPOINT = "/api/auth/forgotPassword";
const VERIFY_ENDPOINT = "/api/auth/validatecode";
const RESET_PASSWORD_PATH = "/api/auth/reset-password";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function showMessage(message, type = "error") {
    messageBox.textContent = message;
    messageBox.className = "mb-5 rounded-xl border px-4 py-3 text-sm";
    messageBox.classList.add(
        ...(type === "success"
            ? ["border-emerald-200", "bg-emerald-50", "text-emerald-800"]
            : type === "info"
                ? ["border-blue-200", "bg-blue-50", "text-blue-800"]
                : ["border-rose-200", "bg-rose-50", "text-rose-800"])
    );
}

function hideMessage() {
    messageBox.classList.add("hidden");
}

// Lightweight toast that appears bottom-center and auto-dismisses.
function showToast(message, type = "error") {
    const toast = document.createElement("div");
    const palette =
        type === "success"
            ? ["border-emerald-200", "bg-emerald-50", "text-emerald-800"]
            : ["border-rose-200", "bg-rose-50", "text-rose-800"];

    toast.className =
        "fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border px-4 py-3 text-sm shadow-lg shadow-slate-900/5 transition-opacity duration-300 " +
        palette.join(" ");
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.textContent = message;
    document.body.appendChild(toast);

    window.setTimeout(() => {
        toast.style.opacity = "0";
        window.setTimeout(() => toast.remove(), 300);
    }, 3200);
}

function setLoading(button, label, spinner, loading, loadingText, idleText) {
    button.disabled = loading;
    label.textContent = loading ? loadingText : idleText;
    spinner.classList.toggle("hidden", !loading);
}

function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// ---------------------------------------------------------------------------
// Step 1 — request the reset code
// ---------------------------------------------------------------------------

async function requestResetCode(email) {
    const response = await fetch(REQUEST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.sent === false) {
        throw new Error(
            result.message || "We couldn't send the reset code. Please try again."
        );
    }
    return result;
}

emailForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessage();

    const email = emailInput.value.trim();

    if (!email) {
        showMessage("Please enter your email address.");
        emailInput.focus();
        return;
    }
    if (!isValidEmail(email)) {
        showMessage("Please enter a valid email address.");
        emailInput.focus();
        return;
    }

    setLoading(sendCodeButton, sendCodeLabel, sendCodeSpinner, true, "Sending code…", "Send reset code");

    try {
        const result = await requestResetCode(email);

        // Reveal step 2
        sentToEmail.textContent = email;
        codeStep.classList.remove("step-2-hidden");
        showMessage(
            result.developmentCode
                ? `Development reset code: ${result.developmentCode}`
                : "Reset code sent. Check your inbox (and spam folder).",
            result.developmentCode ? "info" : "success"
        );
        codeInput.focus();
    } catch (error) {
        showMessage(error.message || "A network error occurred. Please try again.");
    } finally {
        setLoading(sendCodeButton, sendCodeLabel, sendCodeSpinner, false, "Sending code…", "Send reset code");
    }
});

// ---------------------------------------------------------------------------
// Step 2 — verify the code
// ---------------------------------------------------------------------------

async function verifyResetCode(email, code) {
    const response = await fetch(VERIFY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ code }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.valid || !result.resetToken) {
        throw new Error(result.message || "Invalid or expired code. Please try again.");
    }
    return result;
}

codeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessage();

    const email = emailInput.value.trim();
    const code = codeInput.value.trim();

    if (!code) {
        showToast("Please enter the 6‑digit code.");
        codeInput.focus();
        return;
    }
    if (!/^\d{6}$/.test(code)) {
        showToast("The code must be exactly 6 digits.");
        codeInput.focus();
        return;
    }

    setLoading(verifyCodeButton, verifyCodeLabel, verifyCodeSpinner, true, "Verifying…", "Verify code");

    try {
        const result = await verifyResetCode(email, code);
        showToast("Code verified. Redirecting…", "success");
        window.setTimeout(() => {
            window.location.replace(
                `${RESET_PASSWORD_PATH}?token=${encodeURIComponent(result.resetToken)}`
            );
        }, 900);
    } catch (error) {
        showToast(error.message || "Invalid code. Please try again.");
        codeInput.select();
    } finally {
        setLoading(verifyCodeButton, verifyCodeLabel, verifyCodeSpinner, false, "Verifying…", "Verify code");
    }
});

// Auto-advance / restrict to digits
codeInput.addEventListener("input", () => {
    codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 6);
});

// ---------------------------------------------------------------------------
// Resend code
// ---------------------------------------------------------------------------

resendCodeButton.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    if (!isValidEmail(email)) {
        showToast("Please enter a valid email address first.");
        emailInput.focus();
        return;
    }

    resendCodeButton.disabled = true;
    resendCodeButton.textContent = "Sending…";

    try {
        const result = await requestResetCode(email);
        showToast(
            result.developmentCode
                ? `Development reset code: ${result.developmentCode}`
                : "A new code has been sent to your email.",
            "success"
        );
    } catch (error) {
        showToast(error.message || "Couldn't resend the code. Please try again.");
    } finally {
        resendCodeButton.disabled = false;
        resendCodeButton.textContent = "Resend code";
    }
});