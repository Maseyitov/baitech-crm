/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    // В разработке /api проксируется на бэкенд, чтобы не упираться в CORS.
    server: {
      proxy: {
        "/api": {
          target: env.API_PROXY_TARGET || "https://crm.baitech.kg",
          changeOrigin: true,
        },
      },
    },
    test: { environment: "jsdom", env: { VITE_API_URL: "http://localhost:3000/api" } },
  };
});
