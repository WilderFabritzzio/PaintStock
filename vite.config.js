const {defineConfig}=require("vite");
const path = require("path");

module.exports = defineConfig({
    root: path.join(__dirname, "frontend"),
    base: "./",
    server: {
        port: 5173,
        strictPort: true
    },
    build: {
        outDir: "dist",
        emptyOutDir: true,
    }
});
