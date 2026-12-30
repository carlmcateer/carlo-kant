import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages serves the site from /carlo-kant/, not from the domain root.
  base: "/carlo-kant/",
  plugins: [react()],
});
