// The build injects a version and the list of emitted client files.
const build = "__OFFLINE_BUILD__"

self.addEventListener("install", (event) => {
    event.waitUntil(precache())
})

// No skipWaiting: a new build waits until every open copy of the app is closed,
// so an update can never reload the page in the middle of someone's lab.
async function precache() {
    const cache = await caches.open(build.cacheName)
    await cache.addAll(build.urls.map((url) => new Request(url, { cache: "reload" })))
}

self.addEventListener("activate", (event) => {
    event.waitUntil(activate())
})

async function activate() {
    const keys = await caches.keys()
    await Promise.all(
        keys
            .filter((key) => key.startsWith(build.cachePrefix) && key !== build.cacheName)
            .map((key) => caches.delete(key))
    )
    await self.clients.claim()
}

self.addEventListener("fetch", (event) => {
    const { request } = event
    const url = new URL(request.url)
    if (request.method !== "GET" || url.origin !== self.location.origin) return

    if (request.mode === "navigate") {
        event.respondWith(serveCached(build.shell, request))
    } else if (build.urls.includes(url.pathname)) {
        event.respondWith(serveCached(url.pathname, request))
    }
})

async function serveCached(path, request) {
    const cache = await caches.open(build.cacheName)
    return (await cache.match(path)) ?? fetch(request)
}
