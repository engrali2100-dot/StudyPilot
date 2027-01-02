
"use strict";

(async function () {

    const ANALYTICS_URL =
        "https://adtoebriudsckgpjrrcm.supabase.co/functions/v1/track-visitor";

    const VISITOR_KEY = "studyPilotVisitorId";

    // Never track the private developer dashboard.
    if (
        window.location.pathname.endsWith("/admin-dashboard.html")
    ) {
        return;
    }

    // Require the shared Supabase client.
    const supabase = window.StudyPilotSupabase;

    if (!supabase) {
        console.warn("Analytics skipped: Supabase unavailable.");
        return;
    }

    // Only track authenticated students.
    try {

        const { data, error } =
            await supabase.auth.getSession();

        if (error || !data.session) {
            return;
        }

    } catch (error) {

        console.error("Analytics authentication check failed:", error);
        return;

    }

    // Generate an anonymous UUID.
    function generateVisitorId() {

        if (crypto.randomUUID) {
            return crypto.randomUUID();
        }

        if (crypto.getRandomValues) {

            const bytes = new Uint8Array(16);
            crypto.getRandomValues(bytes);

            bytes[6] = (bytes[6] & 0x0f) | 0x40;
            bytes[8] = (bytes[8] & 0x3f) | 0x80;

            const hex = [...bytes].map(b =>
                b.toString(16).padStart(2, "0")
            );

            return (
                hex.slice(0, 4).join("") + "-" +
                hex.slice(4, 6).join("") + "-" +
                hex.slice(6, 8).join("") + "-" +
                hex.slice(8, 10).join("") + "-" +
                hex.slice(10, 16).join("")
            );
        }

        return null;
    }

    // Reuse the same anonymous visitor ID across pages.
    function getVisitorId() {

        try {

            let id = localStorage.getItem(VISITOR_KEY);

            if (
                id &&
                /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
            ) {
                return id;
            }

            id = generateVisitorId();

            if (id) {
                localStorage.setItem(VISITOR_KEY, id);
            }

            return id;

        } catch {

            return generateVisitorId();

        }
    }

    const visitorId = getVisitorId();

    if (!visitorId) return;

    const pagePath = window.location.pathname || "/";

    // Record this authenticated visitor.
    fetch(ANALYTICS_URL, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        keepalive: true,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            visitor_id: visitorId,
            page_path: pagePath
        })
    }).catch(() => {
        // Analytics failures must never interrupt the website.
    });

})();
