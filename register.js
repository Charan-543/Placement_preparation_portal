const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        // Get form values using the correct HTML IDs
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("message");

        // Basic validation
        if (!name || !email || !password) {
            message.innerText = "Please fill in all required fields.";
            return;
        }

        message.innerText = "Connecting to server...";

        try {

            const response = await fetch("http://127.0.0.1:5000/api/register", {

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

            message.innerText = data.message || data.error || "Registration completed.";

            if (response.ok) {

                registerForm.reset();

            }

        } catch (error) {

            message.innerText = "Backend connection failed! Please check whether your server is running.";

            console.error("Registration Error:", error);

        }

    });

}