(function () {
    "use strict";

    const API_BASE = "https://placement-preparation-portal-api-xop0.onrender.com/api";
    const STORAGE_PREFIX = "browser:";
    const EXCLUDED_KEYS = new Set([
        "authToken",
        "quizHistory"
    ]);

    let syncTimer = null;
    let syncing = false;
    let syncRequested = false;

    function getToken() {
        return (
            localStorage.getItem("authToken") ||
            sessionStorage.getItem("authToken")
        );
    }

    async function request(endpoint, options = {}) {
        const token = getToken();

        if (!token) {
            throw new Error("Please log in to continue.");
        }

        const headers = {
            ...options.headers,
            Authorization: `Bearer ${token}`
        };

        if (options.body && !headers["Content-Type"]) {
            headers["Content-Type"] = "application/json";
        }

        let response;

        try {
            response = await fetch(`${API_BASE}${endpoint}`, {
                ...options,
                headers
            });
        } catch {
            throw new Error("Cannot connect to the backend.");
        }

        const result = await response.json();

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message || `Request failed (${response.status}).`
            );
        }

        return result;
    }

    async function get(category) {
        return request(`/data/${encodeURIComponent(category)}`);
    }

    async function save(category, recordId, data) {
        return request(
            `/data/${encodeURIComponent(category)}/${encodeURIComponent(recordId)}`,
            {
                method: "PUT",
                body: JSON.stringify({ data })
            }
        );
    }

    async function remove(category, recordId) {
        return request(
            `/data/${encodeURIComponent(category)}/${encodeURIComponent(recordId)}`,
            { method: "DELETE" }
        );
    }

    async function getProfile() {
        return request("/profile");
    }

    async function updateProfile(profile) {
        return request("/profile", {
            method: "PUT",
            body: JSON.stringify(profile)
        });
    }

    function getLocalRecords() {
        const records = [];

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);

            if (!key || EXCLUDED_KEYS.has(key)) {
                continue;
            }

            const value = localStorage.getItem(key);

            if (value === null) {
                continue;
            }

            records.push({ key, value });
        }

        return records;
    }

    async function synchronize() {
        if (!getToken()) return;

        if (syncing) {
            syncRequested = true;
            return;
        }

        syncing = true;

        try {
            const result = await get("other");
            const remoteRecords = result.records || [];

            for (const record of remoteRecords) {
                if (!record.recordId?.startsWith(STORAGE_PREFIX)) {
                    continue;
                }

                const data = record.data;

                if (
                    !data ||
                    typeof data.key !== "string" ||
                    typeof data.value !== "string" ||
                    EXCLUDED_KEYS.has(data.key)
                ) {
                    continue;
                }

                if (localStorage.getItem(data.key) === null) {
                    localStorage.setItem(data.key, data.value);
                }
            }

            const localRecords = getLocalRecords();

            for (const record of localRecords) {
                const payload = JSON.stringify({
                    key: record.key,
                    value: record.value
                });

                if (new Blob([payload]).size > 45000) {
                    console.warn(
                        "Skipped oversized browser record:",
                        record.key
                    );
                    continue;
                }

                await save(
                    "other",
                    STORAGE_PREFIX + record.key,
                    {
                        key: record.key,
                        value: record.value
                    }
                );
            }

            console.log(
                "MongoDB synchronization completed:",
                localRecords.length,
                "browser records."
            );

        } catch (error) {
            console.warn("MongoDB synchronization:", error.message);
        } finally {
            syncing = false;

            if (syncRequested) {
                syncRequested = false;
                scheduleSync();
            }
        }
    }

    function scheduleSync() {
        if (!getToken()) return;

        clearTimeout(syncTimer);

        syncTimer = setTimeout(synchronize, 1000);
    }

    const originalSetItem = Storage.prototype.setItem;
    const originalRemoveItem = Storage.prototype.removeItem;
    const originalClear = Storage.prototype.clear;

    Storage.prototype.setItem = function (key, value) {
        originalSetItem.call(this, key, value);

        if (this === window.localStorage) {
            scheduleSync();
        }
    };

    Storage.prototype.removeItem = function (key) {
        originalRemoveItem.call(this, key);

        if (this === window.localStorage) {
            scheduleSync();
        }
    };

    Storage.prototype.clear = function () {
        originalClear.call(this);

        if (this === window.localStorage) {
            scheduleSync();
        }
    };

    window.addEventListener("storage", function (event) {
        if (event.storageArea === localStorage) {
            scheduleSync();
        }
    });

    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") {
            scheduleSync();
        }
    });

    window.PortalAPI = {
        request,
        get,
        save,
        remove,
        getProfile,
        updateProfile,
        getToken,
        synchronize
    };

    console.log("Placement Preparation Portal API loaded.");

    if (getToken()) {
        synchronize();
    }


    // PORTAL_SHARED_AUTH_UI_LOADER
    function loadSharedAuthUI() {
        const existingScript = document.querySelector('script[src*="auth-ui.js"]');
        if (existingScript) return;
        const authScript = document.createElement("script");
        authScript.src = new URL("./auth-ui.js", window.location.href).href;
        authScript.defer = true;
        document.head.appendChild(authScript);
    }

    loadSharedAuthUI();
})();