document.getElementById("login-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    const form = this;

    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const signInBtn = document.getElementById("signInBtn");

    signInBtn.disabled = true;
    signInBtn.textContent = "Signing You In...";

    try {
        const response = await fetch("/api/login", {
            method: 'POST',
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (data.success) {
            window.location.href = ('/dashboard');
        }

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            success: false,
            message: "Unable to reach the servers"
        });
    } finally {
        signInBtn.disabled = false;
        signInBtn.textContent = "Sign in";
    }

})