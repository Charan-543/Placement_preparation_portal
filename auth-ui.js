/* =========================================================
   PLACEMENT PREPARATION PORTAL
   SHARED AUTHENTICATION UI
   ========================================================= */

(function () {
    "use strict";

    if (window.__PORTAL_AUTH_UI_INITIALIZED) {
        return;
    }

    window.__PORTAL_AUTH_UI_INITIALIZED = true;

    const STYLE_ID = "portal-auth-ui-styles";
    const HOST_ID = "portal-auth-ui-host";

    function getToken() {
        return (
            localStorage.getItem("authToken") ||
            sessionStorage.getItem("authToken")
        );
    }

    function getStudentName() {
        return localStorage.getItem("studentName") || "Student";
    }

    function getInitial(name) {
        return name.trim().charAt(0).toUpperCase() || "S";
    }

    /* =====================================================
       SHARED STYLES
       ===================================================== */

    function injectStyles() {
        if (document.getElementById(STYLE_ID)) {
            return;
        }

        const style = document.createElement("style");
        style.id = STYLE_ID;

        style.textContent = `
            .auth-profile-wrapper {
                position: relative;
                display: flex;
                align-items: center;
                font-family: Arial, sans-serif;
            }

            .auth-profile-button {
                display: flex;
                align-items: center;
                gap: 7px;
                padding: 3px 6px;
                border: 1px solid #E5EDF2;
                border-radius: 30px;
                background: #FFFFFF;
                cursor: pointer;
                transition: .2s;
            }

            .auth-profile-button:hover {
                border-color: #54A99A;
                box-shadow: 0 3px 12px rgba(40,120,165,.12);
            }

            .auth-avatar,
            .auth-dropdown-avatar {
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                border-radius: 50%;
                color: #FFFFFF;
                background: linear-gradient(135deg,#2878A5,#54A99A);
                font-weight: 800;
            }

            .auth-avatar {
                width: 39px;
                height: 39px;
                font-size: 16px;
            }

            .auth-profile-arrow {
                padding-right: 5px;
                color: #748493;
                font-size: 14px;
            }

            .auth-profile-dropdown {
                position: absolute;
                top: calc(100% + 12px);
                right: 0;
                z-index: 10002;
                width: 255px;
                padding: 12px;
                border: 1px solid #E5EDF2;
                border-radius: 14px;
                background: #FFFFFF;
                box-shadow: 0 15px 45px rgba(37,59,75,.16);
                opacity: 0;
                visibility: hidden;
                transform: translateY(8px);
                transition: .2s ease;
            }

            .auth-profile-dropdown.show {
                opacity: 1;
                visibility: visible;
                transform: translateY(0);
            }

            .auth-dropdown-header {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 10px 8px 14px;
            }

            .auth-dropdown-avatar {
                width: 42px;
                height: 42px;
                font-size: 17px;
            }

            .auth-student-details {
                min-width: 0;
                display: flex;
                flex-direction: column;
                gap: 4px;
            }

            .auth-student-name {
                overflow: hidden;
                color: #253B4B;
                font-size: 13px;
                font-weight: 700;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .auth-student-email {
                overflow: hidden;
                color: #748493;
                font-size: 11px;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .auth-dropdown-divider {
                height: 1px;
                margin: 5px 0;
                background: #E5EDF2;
            }

            .auth-profile-dropdown a,
            .auth-logout-button {
                display: block;
                box-sizing: border-box;
                width: 100%;
                padding: 11px 10px;
                border: none;
                border-radius: 8px;
                background: transparent;
                color: #253B4B;
                font-family: Arial, sans-serif;
                font-size: 13px;
                text-align: left;
                text-decoration: none;
                cursor: pointer;
                transition: .2s;
            }

            .auth-profile-dropdown a:hover {
                color: #2878A5;
                background: #F1F6F8;
            }

            .auth-logout-button {
                color: #C44D4D;
            }

            .auth-logout-button:hover {
                background: #FFF1F1;
            }

            #${HOST_ID} {
                position: fixed;
                top: 14px;
                right: 20px;
                z-index: 9999;
                display: flex;
                align-items: center;
                font-family: Arial, sans-serif;
            }

            .auth-guest-actions {
                display: flex;
                align-items: center;
                gap: 9px;
            }

            .auth-guest-actions a {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                min-height: 38px;
                padding: 0 16px;
                border: 1px solid #2878A5;
                border-radius: 9px;
                background: #FFFFFF;
                color: #2878A5;
                font-size: 13px;
                font-weight: 700;
                text-decoration: none;
                transition: .2s;
            }

            .auth-guest-actions a.auth-get-started {
                background: #2878A5;
                color: #FFFFFF;
            }

            .auth-guest-actions a:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(40,120,165,.15);
            }

            .auth-welcome-overlay {
                position: fixed;
                inset: 0;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                background: rgba(27,48,64,.48);
                backdrop-filter: blur(7px);
                opacity: 0;
                transition: opacity .35s ease;
            }

            .auth-welcome-overlay.show {
                opacity: 1;
            }

            .auth-welcome-card {
                position: relative;
                width: min(470px,100%);
                padding: 42px 35px;
                overflow: hidden;
                text-align: center;
                background: #FFFFFF;
                border: 1px solid #E5EDF2;
                border-radius: 22px;
                box-shadow: 0 25px 80px rgba(25,55,75,.22);
                transform: translateY(25px);
                transition: transform .35s ease;
            }

            .auth-welcome-overlay.show .auth-welcome-card {
                transform: translateY(0);
            }

            .auth-welcome-card::before {
                content: "";
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 5px;
                background: linear-gradient(
                    90deg,#2878A5,#54A99A,#D6AD72
                );
            }

            .auth-welcome-icon {
                margin-bottom: 18px;
                font-size: 36px;
            }

            .auth-welcome-card h2 {
                margin: 0 0 12px;
                color: #253B4B;
                font-size: 24px;
            }

            .auth-welcome-card p {
                margin: 0 auto 25px;
                max-width: 350px;
                color: #748493;
                font-size: 14px;
                line-height: 1.7;
            }

            .auth-welcome-actions {
                display: flex;
                flex-direction: column;
                gap: 11px;
            }

            .auth-welcome-actions a {
                display: block;
                padding: 13px 20px;
                border-radius: 10px;
                font-size: 14px;
                font-weight: 700;
                text-decoration: none;
            }

            .auth-welcome-login {
                color: #FFFFFF;
                background: #2878A5;
            }

            .auth-welcome-register {
                color: #253B4B;
                background: #F1F6F8;
                border: 1px solid #E5EDF2;
            }

            .auth-welcome-continue {
                margin-top: 18px;
                padding: 7px 12px;
                border: none;
                background: transparent;
                color: #748493;
                font-size: 12px;
                cursor: pointer;
            }

            @media(max-width:720px) {
                #${HOST_ID} {
                    top: 10px;
                    right: 10px;
                }

                .auth-guest-actions {
                    gap: 5px;
                }

                .auth-guest-actions a {
                    min-height: 34px;
                    padding: 0 10px;
                    font-size: 11px;
                }

                .auth-welcome-card {
                    padding: 35px 23px;
                }

                .auth-profile-dropdown {
                    right: 0;
                }
            }
        `;

        document.head.appendChild(style);
    }

    /* =====================================================
       CREATE PROFILE MENU
       ===================================================== */

    function createProfileMenu(container) {
        const studentName = getStudentName();
        const initial = getInitial(studentName);
        const studentEmail =
            localStorage.getItem("studentEmail") || "";

        const wrapper = document.createElement("div");
        wrapper.className = "auth-profile-wrapper";

        wrapper.innerHTML = `
            <button
                class="auth-profile-button"
                type="button"
                aria-label="Open student profile menu"
                aria-expanded="false"
            >
                <span class="auth-avatar"></span>
                <span class="auth-profile-arrow">&#9662;</span>
            </button>

            <div class="auth-profile-dropdown">

                <div class="auth-dropdown-header">
                    <div class="auth-dropdown-avatar"></div>

                    <div class="auth-student-details">
                        <strong class="auth-student-name"></strong>
                        <span class="auth-student-email"></span>
                    </div>
                </div>

                <div class="auth-dropdown-divider"></div>

                <a href="profile.html">My Profile</a>
                <a href="dashboard.html">Dashboard</a>
                <a href="profile.html">Account Settings</a>

                <div class="auth-dropdown-divider"></div>

                <button
                    type="button"
                    class="auth-logout-button"
                >
                    Logout
                </button>

            </div>
        `;

        wrapper.querySelector(".auth-avatar").textContent = initial;
        wrapper.querySelector(".auth-dropdown-avatar").textContent = initial;
        wrapper.querySelector(".auth-student-name").textContent = studentName;
        wrapper.querySelector(".auth-student-email").textContent = studentEmail;

        const button = wrapper.querySelector(".auth-profile-button");
        const dropdown = wrapper.querySelector(".auth-profile-dropdown");

        button.addEventListener("click", function (event) {
            event.stopPropagation();

            const isOpen = dropdown.classList.toggle("show");

            button.setAttribute("aria-expanded", String(isOpen));
        });

        document.addEventListener("click", function (event) {
            if (!wrapper.contains(event.target)) {
                dropdown.classList.remove("show");
                button.setAttribute("aria-expanded", "false");
            }
        });

        wrapper.querySelector(".auth-logout-button")
            .addEventListener("click", logoutStudent);

        container.appendChild(wrapper);
    }

    /* =====================================================
       GUEST MENU
       ===================================================== */

    function createGuestMenu(container) {
        const actions = document.createElement("div");
        actions.className = "auth-guest-actions";

        actions.innerHTML = `
            <a href="login.html">Login</a>
            <a href="register.html" class="auth-get-started">
                Get Started
            </a>
        `;

        container.appendChild(actions);
    }

    /* =====================================================
       LOGOUT
       ===================================================== */

    function logoutStudent() {
        const confirmed = window.confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmed) {
            return;
        }

        localStorage.removeItem("authToken");
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("studentLoggedIn");

        localStorage.removeItem("studentName");
        localStorage.removeItem("studentEmail");
        localStorage.removeItem("studentId");
        localStorage.removeItem("rememberMe");

        sessionStorage.removeItem("authWelcomeDismissed");

        window.location.href = "index.html";
    }

    /* =====================================================
       WELCOME POPUP
       ===================================================== */

    function isHomePage() {
        const path = window.location.pathname.toLowerCase();

        return (
            path.endsWith("/") ||
            path.endsWith("/index.html")
        );
    }

    function showWelcomePopup() {
        if (!isHomePage()) return;

        if (sessionStorage.getItem("authWelcomeDismissed")) {
            return;
        }

        const overlay = document.createElement("div");
        overlay.className = "auth-welcome-overlay";

        overlay.innerHTML = `
            <div class="auth-welcome-card"
                 role="dialog"
                 aria-modal="true">

                <div class="auth-welcome-icon">&#127891;</div>

                <h2>Welcome to Your Career Journey!</h2>

                <p>
                    Build your skills, practise coding and prepare
                    confidently for your dream placement.
                    Your next step starts here.
                </p>

                <div class="auth-welcome-actions">
                    <a href="login.html" class="auth-welcome-login">
                        Login to Your Account
                    </a>

                    <a href="register.html" class="auth-welcome-register">
                        Create a Free Account
                    </a>
                </div>

                <button type="button"
                        class="auth-welcome-continue">
                    Continue Exploring the Portal
                </button>

            </div>
        `;

        document.body.appendChild(overlay);

        requestAnimationFrame(function () {
            overlay.classList.add("show");
        });

        function closePopup() {
            overlay.classList.remove("show");

            sessionStorage.setItem(
                "authWelcomeDismissed",
                "true"
            );

            setTimeout(function () {
                overlay.remove();
            }, 350);
        }

        overlay.querySelector(".auth-welcome-continue")
            .addEventListener("click", closePopup);

        overlay.addEventListener("click", function (event) {
            if (event.target === overlay) {
                closePopup();
            }
        });
    }

    /* =====================================================
       INITIALIZE
       ===================================================== */

    function initializeAuthUI() {
        if (!document.body) return;

        injectStyles();

        const navActions = document.getElementById("navActions");

        let container;

        if (navActions) {
            container = navActions;
        } else {
            container = document.getElementById(HOST_ID);

            if (!container) {
                container = document.createElement("div");
                container.id = HOST_ID;
                document.body.appendChild(container);
            }
        }

        container.innerHTML = "";

        if (getToken()) {
            createProfileMenu(container);
        } else {
            createGuestMenu(container);
            showWelcomePopup();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeAuthUI,
            { once: true }
        );
    } else {
        initializeAuthUI();
    }

    window.addEventListener("storage", function (event) {
        if (
            event.key === "authToken" ||
            event.key === "studentName" ||
            event.key === "studentEmail"
        ) {
            initializeAuthUI();
        }
    });

})();