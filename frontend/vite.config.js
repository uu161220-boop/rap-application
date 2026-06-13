import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8000,
    strictPort: true, // Ensures Vite fails if 8000 is taken, instead of jumping to 8001
  },
});
