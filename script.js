document.getElementById("quizForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let score = 0;

    let answers = {
        q1: "b",
        q2: "c",
        q3: "b",
        q4: "c",
        q5: "d"
    };

    let totalQuestions = 5;

    for (let question in answers) {

        let selected = document.querySelector(
            'input[name="' + question + '"]:checked'
        );

        if (selected && selected.value === answers[question]) {
            score++;
        }

    }

    localStorage.setItem("aptitudeScore", score);

document.getElementById("result").innerHTML =
    "Your Score: " + score + " / " + totalQuestions;
});
// Reasoning Quiz Functionality

const reasoningForm = document.getElementById("reasoningQuizForm");

if (reasoningForm) {

    reasoningForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let score = 0;

        let answers = {
            r1: "b",
            r2: "a",
            r3: "a",
            r4: "c",
            r5: "c",
            r6: "c",
            r7: "b",
            r8: "b",
            r9: "d",
            r10: "c"
        };

        let total = 10;

        for (let question in answers) {

            let selected = document.querySelector(
                'input[name="' + question + '"]:checked'
            );

            if (selected && selected.value === answers[question]) {
                score++;
            }

        }

       localStorage.setItem("reasoningScore", score);

document.getElementById("reasoningResult").innerHTML =
    "Your Score: " + score + " / " + total;
    });

}
const codingForm = document.getElementById("codingQuizForm");

if (codingForm) {

    codingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let answers = {
            c1: "b",
            c2: "c",
            c3: "b",
            c4: "c",
            c5: "d"
        };

        let score = 0;

        for (let question in answers) {

            let selected = document.querySelector(
                'input[name="' + question + '"]:checked'
            );

            if (selected && selected.value === answers[question]) {
                score++;
            }
        }

       localStorage.setItem("codingScore", score);

document.getElementById("codingResult").textContent =
    "Your Score: " + score + " / 5";
    });

}
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let studentName = document.getElementById("name").value;

        document.getElementById("registerMessage").textContent =
            "Welcome " + studentName + "! Registration form submitted successfully.";

        registerForm.reset();

    });

}
const loginForm = document.getElementById("loginForm");

// STUDENT LOGIN SYSTEM

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let enteredEmail = document.getElementById("loginEmail").value;

        let registeredEmail = localStorage.getItem("studentEmail");

        if (enteredEmail === registeredEmail && registeredEmail !== null) {

            sessionStorage.setItem("studentLoggedIn", "true");

            alert("Login Successful! Welcome to your Dashboard.");

            window.location.href = "dashboard.html";

        } else {

            alert("Email not registered. Please register first.");

        }

    });

}


const aptitudeDisplay = document.getElementById("aptitudeScore");
const reasoningDisplay = document.getElementById("reasoningScore");
const codingDisplay = document.getElementById("codingScore");

if (aptitudeDisplay) {
    let score = localStorage.getItem("aptitudeScore");

    if (score !== null) {
        aptitudeDisplay.textContent = score + " / 5";
    }
}

if (reasoningDisplay) {
    let score = localStorage.getItem("reasoningScore");

    if (score !== null) {
        reasoningDisplay.textContent = score + " / 10";
    }
}

if (codingDisplay) {
    let score = localStorage.getItem("codingScore");

    if (score !== null) {
        codingDisplay.textContent = score + " / 5";
    }
}
// Contact Form

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let studentName =
            document.getElementById("contactName").value;

        document.getElementById("contactResult").textContent =
            "Thank you, " + studentName +
            "! Your message has been submitted.";

        contactForm.reset();

    });

}
// Forgot Password Form

const forgotForm = document.getElementById("forgotForm");

if (forgotForm) {

    forgotForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let email = document.getElementById("forgotEmail").value;

        document.getElementById("forgotMessage").textContent =
            "Password reset request submitted for " + email;

    });

}<header>
    <h2>Placement Preparation Portal - Admin</h2>

    <nav>
        <a href="index.html">Home</a>
        <a href="dashboard.html">Student Dashboard</a>
        <a href="aptitude.html">Aptitude</a>
        <a href="reasoning.html">Reasoning</a>
        <a href="coding.html">Coding</a>
        <a href="interview.html">Interview</a>
        <a href="contact.html">Contact</a>
    </nav>
</header>
// SHOW AND HIDE PASSWORD

function togglePassword(inputId, button) {

    let passwordInput = document.getElementById(inputId);

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        button.textContent = "Hide Password";

    } else {

        passwordInput.type = "password";
        button.textContent = "Show Password";

    }

}
// PASSWORD STRENGTH CHECKER

const regPassword = document.getElementById("regPassword");

if (regPassword) {

    regPassword.addEventListener("input", function () {

        let password = regPassword.value;
        let strength = document.getElementById("passwordStrength");

        if (password.length === 0) {
            strength.textContent = "";
        }

        else if (password.length < 8) {
            strength.textContent = "Weak Password";
            strength.style.color = "red";
        }

        else if (
            /[A-Z]/.test(password) &&
            /[a-z]/.test(password) &&
            /[0-9]/.test(password) &&
            /[^A-Za-z0-9]/.test(password)
        ) {
            strength.textContent = "Strong Password";
            strength.style.color = "green";
        }

        else {
            strength.textContent = "Medium Password";
            strength.style.color = "orange";
        }

    });

}
// APTITUDE TOPIC SEARCH

const topicSearch = document.getElementById("topicSearch");

if (topicSearch) {

    topicSearch.addEventListener("input", function () {

        let searchValue = topicSearch.value.toLowerCase();

        let topics = document.querySelectorAll("#topics .card");

        topics.forEach(function (card) {

            let topicName = card.textContent.toLowerCase();

            if (topicName.includes(searchValue)) {
                card.style.display = "";
            } else {
                card.style.display = "none";
            }

        });

    });

}
// DARK MODE FEATURE

// Create dark mode button
const darkModeButton = document.createElement("button");

darkModeButton.id = "darkModeButton";
darkModeButton.textContent = "🌙 Dark Mode";

document.body.appendChild(darkModeButton);

// Check previously selected mode
if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark-mode");
    darkModeButton.textContent = "☀️ Light Mode";
}

// Button click event
darkModeButton.addEventListener("click", function () {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        localStorage.setItem("darkMode", "enabled");
        darkModeButton.textContent = "☀️ Light Mode";

    } else {

        localStorage.setItem("darkMode", "disabled");
        darkModeButton.textContent = "🌙 Dark Mode";

    }

});
// SAVE STUDENT DETAILS AFTER REGISTRATION

document.addEventListener("submit", function(event) {

    if (event.target.id === "registerForm") {

        const name = document.getElementById("studentName").value;
        const email = document.getElementById("studentEmail").value;

        localStorage.setItem("studentName", name);
        localStorage.setItem("studentEmail", email);

    }

}, true);


// DISPLAY STUDENT NAME ON DASHBOARD

const welcomeStudent = document.getElementById("welcomeStudent");

if (welcomeStudent) {

    const studentName = localStorage.getItem("studentName");

    if (studentName) {
        welcomeStudent.textContent = "Welcome, " + studentName + "! 👋";
    }

}
// STUDENT LOGOUT SYSTEM

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        sessionStorage.removeItem("studentLoggedIn");

        alert("You have successfully logged out!");

        window.location.href = "login.html";

    });

}
function connectBackend() {

    fetch("http://localhost:3000/api/test")

        .then(response => response.json())

        .then(data => {
            document.getElementById("backendMessage").innerText =
                data.message;
        })

        .catch(error => {
            document.getElementById("backendMessage").innerText =
                "Backend connection failed!";
            console.log(error);
        });
}
// STUDENT REGISTRATION - BACKEND CONNECTION

const backendRegisterForm = document.getElementById("registerForm");

if (backendRegisterForm) {

    backendRegisterForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("studentName").value;
        const email = document.getElementById("studentEmail").value;
        const password = document.getElementById("regPassword").value;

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

            alert(data.message);

        } catch (error) {

            alert("Backend connection failed!");

            console.log(error);

        }

    });

}
// STUDENT REGISTRATION WITH MONGODB

const mongodbRegisterForm = document.getElementById("registerForm");

if (mongodbRegisterForm) {

    mongodbRegisterForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("studentName").value;
        const email = document.getElementById("studentEmail").value;
        const password = document.getElementById("regPassword").value;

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

            document.getElementById("registerMessage").innerText = data.message;

        } catch (error) {

            document.getElementById("registerMessage").innerText =
                "Backend connection failed!";

            console.log(error);
        }

    });

}
