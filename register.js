// ==========================================
// PLACEMENT PREPARATION PORTAL
// STUDENT REGISTRATION
// ==========================================

const API_URL = "https://placement-preparation-portal-api-xop0.onrender.com/api";

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        const message = document.getElementById("message");

        if (!name || !email || !password) {
            message.innerText = "Please fill in all required fields.";
            return;
        }

        message.innerText = "Connecting to server...";

        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {

            const response = await fetch(`${API_URL}/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })

            });

            const data = await response.json();

            if (!response.ok || data.success === false) {
                throw new Error(
                    data.message || data.error || "Registration failed."
                );
            }

            message.innerText =
                data.message || "Registration completed successfully!";

            registerForm.reset();

        } catch (error) {

            message.innerText =
                error.message || "Backend connection failed. Please try again.";

            console.error("Registration Error:", error);

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });

}