
const { defineConfig } = require("vite");
const path = require("path");
const mkcert = require("vite-plugin-mkcert").default;

module.exports = defineConfig({
    root: path.join(__dirname, "frontend"),
    base: "./",

    plugins: [
        mkcert()
    ],

        server: {
            host: "0.0.0.0",
            port: 5173,
            strictPort: true,
            https: true,

            proxy: {
                "/api": {
                    target: "http://localhost:3000",
                    changeOrigin: true
                }
            }
        },

    build: {
        outDir: "dist",
        emptyOutDir: true,
    }
});
