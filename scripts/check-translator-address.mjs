import assert from "node:assert/strict"
import { request } from "node:http"
import { previewBuilt } from "./preview-built.mjs"

// Exercise the built preview adapter, not a synthetic Request without a socket.
process.env.TRANSLATOR_PER_MINUTE = "1"
delete process.env.TRANSLATOR_TRUST_PROXY
const server = await previewBuilt({ host: "127.0.0.1", port: 0 })

function post(port, localAddress, forwardedFor) {
    return new Promise((resolve, reject) => {
        const req = request(
            {
                host: "127.0.0.1",
                port,
                localAddress,
                path: "/api/translate",
                method: "POST",
                headers: { "content-type": "application/json", "x-forwarded-for": forwardedFor }
            },
            (res) => {
                res.resume()
                res.on("end", () => resolve(res.statusCode))
            }
        )
        req.on("error", reject)
        req.end("{}")
    })
}

try {
    const port = server.httpServer.address().port
    assert.equal(await post(port, "127.0.0.1", "198.51.100.1"), 400)
    assert.equal(await post(port, "127.0.0.1", "198.51.100.2"), 429)
    process.env.TRANSLATOR_TRUST_PROXY = "1"
    assert.equal(await post(port, "127.0.0.1", "198.51.100.3, 192.0.2.1"), 400)
    assert.equal(await post(port, "127.0.0.1", "198.51.100.3, 192.0.2.2"), 429)
    assert.equal(await post(port, "127.0.0.1", "198.51.100.4"), 400)
    console.log("Built translator checks forwarding header trust")
} finally {
    await server.close()
}
