const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("studentName").value.trim();
        const email = document.getElementById("studentEmail").value.trim();
        const password = document.getElementById("regPassword").value;

        const message = document.getElementById("registerMessage");

        message.innerText = "Connecting to server...";

        try {

            const response = await fetch("http://localhost:3000/api/register", {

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

            message.innerText = data.message;

            if (response.ok) {
                registerForm.reset();
            }

        } catch (error) {

            message.innerText = "Backend connection failed!";

            console.log("Error:", error);

        }

    });

}