import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import tsconfigPaths from "vite-tsconfig-paths"

export default defineConfig({
    server: {
        // IPv4 localhost; pass `--host` to reach the dev server from a phone on the same network.
        host: "127.0.0.1",
        port: 3000
    },
    plugins: [
        tanstackStart({
            srcDirectory: "./app",
            router: {
                routesDirectory: "./routes",
                generatedRouteTree: "./routeTree.gen.ts"
            }
        }),
        tailwindcss(),
        tsconfigPaths(),
        viteReact()
    ]
})
