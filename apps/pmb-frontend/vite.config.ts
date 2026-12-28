import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
   const env = loadEnv(mode, import.meta.dirname, "VITE_");
   const apiEndpoint = env.VITE_API_ENDPOINT || env.VITE_API_URL;

   if (!apiEndpoint) {
      throw new Error("VITE_API_ENDPOINT or VITE_API_URL must be configured for the PMB app.");
   }

   return {
      base: process.env.VITE_BASE ?? "/",
      plugins: [react(), tailwindcss(), babel({ presets: [reactCompilerPreset()] })],
      resolve: {
         alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
         },
      },
      server: {
         host: "localhost",
         port: 11006,
         strictPort: true,
         proxy: {
            "/api": { target: apiEndpoint, changeOrigin: true },
            "/public": { target: apiEndpoint, changeOrigin: true },
            "/portal": { target: apiEndpoint, changeOrigin: true },
         },
      },
   };
});
