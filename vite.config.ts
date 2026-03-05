import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

import Components from "unplugin-vue-components/vite";
import { VantResolver } from "unplugin-vue-components/resolvers";

import path from "path";

process.env.BROWSER = "chrome";

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        Components({
            resolvers: [VantResolver()],
        }),
    ],
    server: {
        open: true, // 运行 npm run dev 时自动打开浏览器
        port: 5173,
        proxy: {
            "/api": {
                // 遇到 /api 开头的请求
                target: "http://localhost:8088", // 转发给后端
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, ""),
            },
        },
    },
    resolve: {
        alias: {
            // 告诉 Vite：@ 就等于当前目录下的 src 文件夹
            "@": path.resolve(__dirname, "src"),
        },
    },
    css: {
        preprocessorOptions: {
            scss: {
                // 自动在每个 scss 文件的头部，注入这行引入代码
                additionalData: `@use "@/assets/styles/utils.scss" as *;`,
            },
        },
    },
});
