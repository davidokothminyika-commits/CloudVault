document.getElementById('registerForm').addEventListener('submit', async function (event) {
    const form = this;
    event.preventDefault();

    const email = document.getElementById('email');
    const userName = document.getElementById('username');
    const password = document.getElementById('password');
    const confirmPass = document.getElementById('confirm-password');

    const data = await fetch('/api/auth/register')
})