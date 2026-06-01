import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Enable fast refresh for all JSX files
      fastRefresh: true,
    }),
  ],

  // ── Dev Server ────────────────────────────────────────────────────────────
  server: {
    port: 5173,
    open: true,           // Auto-open browser on npm run dev
    strictPort: false,    // Use next available port if 5173 is busy
    cors: true,
  },

  // ── Preview Server (npm run preview) ─────────────────────────────────────
  preview: {
    port: 4173,
    open: true,
  },

  // ── Path Aliases ──────────────────────────────────────────────────────────
  resolve: {
    alias: {
      "@":           path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
      "@pages":      path.resolve(__dirname, "./src/pages"),
      "@services":   path.resolve(__dirname, "./src/services"),
      "@hooks":      path.resolve(__dirname, "./src/hooks"),
      "@utils":      path.resolve(__dirname, "./src/utils"),
      "@context":    path.resolve(__dirname, "./src/context"),
      "@prompts":    path.resolve(__dirname, "./src/prompts"),
      "@styles":     path.resolve(__dirname, "./src/styles"),
    },
  },

  // ── Build Options ─────────────────────────────────────────────────────────
  build: {
    outDir:           "dist",
    sourcemap:        false,     // Set to true for debugging production builds
    minify:           "esbuild", // Fastest minification
    target:           "es2020",
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Split vendor libraries into separate chunk for better caching
        manualChunks: {
          "react-vendor":  ["react", "react-dom", "react-router-dom"],
          "chart-vendor":  ["recharts"],
          "icons-vendor":  ["lucide-react"],
        },
      },
    },
  },

  // ── Optimise Dependencies ─────────────────────────────────────────────────
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "recharts",
      "lucide-react",
    ],
  },

  // ── Define global constants ───────────────────────────────────────────────
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version || "1.0.0"),
  },
});