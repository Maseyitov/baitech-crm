/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    // Путь сайта на сервере (VITE_BASE), по умолчанию — корень домена.
    base: env.VITE_BASE || "/",
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    // В разработке /api проксируется на бэкенд, чтобы не упираться в CORS.
    server: {
      // Порт 3000 — его бэкенд разрешает в CORS. strictPort: если порт занят, Vite не уйдёт
      // молча на 3001 (с другого порта бэкенд отвечал бы ошибкой CORS), а сообщит об этом.
      port: 3000,
      strictPort: true,
      proxy: {
        "/api": {
          target: env.API_PROXY_TARGET || "https://crm.baitech.kg",
          changeOrigin: true,
        },
      },
    },
    build: {
      rolldownOptions: {
        output: {
          // Библиотеки — отдельными файлами: меняются редко и остаются в кэше браузера.
          advancedChunks: {
            groups: [
              {
                name: "react",
                test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/,
              },
              { name: "query", test: /node_modules[\\/]@tanstack[\\/]/ },
              {
                name: "ui",
                test: /node_modules[\\/](radix-ui|@radix-ui|lucide-react|sonner)[\\/]/,
              },
              { name: "forms", test: /node_modules[\\/](react-hook-form|@hookform|zod)[\\/]/ },
              { name: "vendor", test: /node_modules[\\/]/ },
            ],
          },
        },
      },
    },
    test: { environment: "jsdom", env: { VITE_API_URL: "http://localhost:3000/api" } },
  };
});
