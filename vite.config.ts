import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages serves the site from /caro-cant/, not from the domain root.
  base: "/caro-cant/",
  plugins: [react()],
});
