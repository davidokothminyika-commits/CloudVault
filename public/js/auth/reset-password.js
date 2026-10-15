// CloudVault password reset form.
// Expected backend endpoint: POST /api/auth/reset-password
// Expected JSON body: { token, newPassword }
// The reset token is read from ?token=... or #token=... in the URL.
// The backend must validate/invalidate the token and hash the password before storing it.

const form = document.querySelector("#reset-password-form");
const newPasswordInput = document.querySelector("#new-password");
const confirmPasswordInput = document.querySelector("#confirm-password");
const messageBox = document.querySelector("#page-message");
const submitButton = document.querySelector("#submit-button");
const submitLabel = document.querySelector("#submit-label");
const submitSpinner = document.querySelector("#submit-spinner");

const RESET_ENDPOINT = "/api/auth/reset-password";

function getResetToken() {
  const queryToken = new URLSearchParams(window.location.search).get("token");
  if (queryToken) return queryToken;
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
  return new URLSearchParams(hash).get("token");
}

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = "mb-5 rounded-xl border px-4 py-3 text-sm";
  messageBox.classList.add(...(type === "success"
    ? ["border-emerald-200", "bg-emerald-50", "text-emerald-800"]
    : ["border-rose-200", "bg-rose-50", "text-rose-800"]));
}

function setLoading(loading) {
  submitButton.disabled = loading;
  submitLabel.textContent = loading ? "Updating password…" : "Update password";
  submitSpinner.classList.toggle("hidden", !loading);
}

document.querySelectorAll("[data-toggle-password]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.togglePassword);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Hide" : "Show";
    button.setAttribute("aria-label", `${show ? "Hide" : "Show"} ${input.id === "new-password" ? "new password" : "confirmed password"}`);
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  messageBox.classList.add("hidden");

  const newPassword = newPasswordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const token = getResetToken();

  if (!token) {
    showMessage("This reset link is missing its token. Request a new password-reset link and open it from your email.");
    return;
  }
  if (newPassword.length < 8) {
    showMessage("Your new password must contain at least 8 characters.");
    newPasswordInput.focus();
    return;
  }
  if (newPassword !== confirmPassword) {
    showMessage("The passwords do not match. Please check both fields.");
    confirmPasswordInput.focus();
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(RESET_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ token, newPassword })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || "We couldn't reset your password. The link may have expired.");

    form.reset();
    showMessage(result.message || "Password updated successfully. Redirecting you to login…", "success");
    window.setTimeout(() => window.location.replace("/login?passwordReset=success"), 1600);
  } catch (error) {
    showMessage(error.message || "A network error occurred. Please try again.");
  } finally {
    setLoading(false);
  }
});
