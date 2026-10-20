document.getElementById("login-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const signInBtn = document.getElementById("signInBtn");

    signInBtn.disabled = true;
    signInBtn.textContent = "Signing You In...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        const dashboardUrl = data.dashboardUrl;

        if (response.ok && data.success) {
            window.location.replace(dashboardUrl);
        } else {
            window.alert(data.message || "Unable to sign in.");
        }

    } catch (error) {
        console.error(error.message);
        window.alert("Unable to reach the server. Please try again.");
    } finally {
        signInBtn.disabled = false;
        signInBtn.textContent = "Sign in";
    }

})