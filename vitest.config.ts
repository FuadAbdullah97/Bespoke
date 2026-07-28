import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["@testing-library/jest-dom/vitest"],
    globals: true,
  },
  resolve: {
    // The working copy is accessed through a filesystem junction (to avoid
    // an apostrophe in the real path breaking Vite's URL-based module
    // resolution on Windows) — preserving symlinks keeps all resolved paths
    // on the junction path instead of the real path.
    preserveSymlinks: true,
    alias: {
      "@": rootDir,
    },
  },
});
