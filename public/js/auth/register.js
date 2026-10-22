document.getElementById('registerForm').addEventListener('submit', async function (event) {
    event.preventDefault();
    const form = this;

    const registerbtn = document.getElementById("registerbtn");
    const email = document.getElementById("email");
    const userName = document.getElementById("userName");
    const password = document.getElementById("password");
    const confirPass = document.getElementById("confirm-password");

    registerbtn.disabled = true;
    registerbtn.textContent = "Registering...";
    let isValid = true;

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: email.value,
                username: userName.value,
                password: password.value,
                confirPass: confirPass.value
            })
        });


        const result = await response.json();
        window.alert(result.message || (response.ok ? 'Registration successful' : 'Registration failed'));

        if (!response.ok) {
            showMessage(result.message || "Unable to create your account.", "error");
            submitBtn.disabled = false;
            return;
        }

        // The API sets a session cookie, so registration signs the user in.
        window.location.href = "/dashboard";

    } catch (error) {
        console.error(error.message);
    } finally {
        registerbtn.disabled = false;
        registerbtn.textContent = 'Create an account';
    }
    // const form = event.currentTarget;
    // const formData = new FormData(form);
    // const response = await fetch('/api/auth/register', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //         email: formData.get('email'),
    //         username: formData.get('userName'),
    //         password: formData.get('password'),
    //         confirPass: formData.get('confirm-password')
    //     })
    // });
})