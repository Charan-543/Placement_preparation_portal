// ==========================================
// PLACEMENT PREPARATION PORTAL
// STUDENT LOGIN WITH JWT AUTHENTICATION
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const API_URL = "https://placement-preparation-portal-api-xop0.onrender.com/api";

    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const rememberMe = document.getElementById("rememberMe");
    const message = document.getElementById("message");

    if (!loginForm) {
        console.error("Login form not found.");
        return;
    }

    const loginButton = loginForm.querySelector(
        'button[type="submit"]'
    );

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = emailInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        if (!email || !password) {
            message.style.color = "#d9534f";
            message.textContent = "Please enter your email and password.";
            return;
        }

        loginButton.disabled = true;
        loginButton.textContent = "Signing in...";

        message.style.color = "#2878A5";
        message.textContent = "Connecting to server...";

        try {

            const response = await fetch(
                `${API_URL}/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Invalid email or password."
                );
            }

            const student = data.student;

            if (!student || !student.id) {
                throw new Error("Student information is missing.");
            }

            if (!data.token) {
                throw new Error("Authentication token was not received.");
            }

            // Save authentication token persistently.
            localStorage.setItem("authToken", data.token);

            // Maintain compatibility with existing portal pages.
            sessionStorage.setItem("authToken", data.token);
            sessionStorage.setItem("studentLoggedIn", "true");

            // Save student information.
            localStorage.setItem("studentName", student.name || "");
            localStorage.setItem("studentEmail", student.email || "");
            localStorage.setItem("studentId", student.id);

            // Remember Me.
            if (rememberMe && rememberMe.checked) {
                localStorage.setItem("rememberMe", "true");
            } else {
                localStorage.removeItem("rememberMe");
            }

            message.style.color = "#24966f";
            message.textContent = "Login successful! Redirecting...";

            loginButton.textContent = "Login Successful";

            console.log("Login successful.");
            console.log(
                "Authentication token saved:",
                Boolean(localStorage.getItem("authToken"))
            );

            setTimeout(function () {
                window.location.href = "index.html";
            }, 1000);

        } catch (error) {

            console.error("Login Error:", error);

            message.style.color = "#d9534f";
            message.textContent =
                error.message || "Unable to login. Please try again.";

            loginButton.disabled = false;
            loginButton.textContent = "Login to Your Account →";

        }

    });

});