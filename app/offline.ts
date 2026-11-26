// Updates install in the background and take over on the next launch (see offline/worker.js).
if (import.meta.env.PROD && typeof window !== "undefined" && "serviceWorker" in navigator) {
    void navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .catch((error: unknown) => {
            console.error("Offline setup failed.", error)
        })
}
