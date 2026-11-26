import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/ba41-02233a-diagnostic/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "icons/*.png", "images/*.webp"],
      manifest: {
        name: "BA41-02233A Kart Doktoru",
        short_name: "Kart Doktoru",
        description:
          "Samsung NP530U4E / BA41-02233A anakart için adım adım, ölçüm tabanlı arıza teşhis rehberi.",
        lang: "tr",
        dir: "ltr",
        theme_color: "#0a1220",
        background_color: "#0a1220",
        display: "standalone",
        orientation: "portrait",
        start_url: "./",
        scope: "./",
        categories: ["education", "utilities", "productivity"],
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Termux/Node 26: the worker-based terser step used by workbox-build
        // can exit early. Development mode still emits a working service
        // worker, just without minification.
        mode: "development",
        disableDevLogs: true,
        globPatterns: ["**/*.{js,css,html,svg,png,webp,jpg,json}"],
        cleanupOutdatedCaches: true,
        navigateFallback: "index.html",
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
