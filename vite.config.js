import { defineConfig } from "vite";
export default defineConfig({
  optimizeDeps: { include: ["min2phase.js"] },
  build: { license: true },
});
