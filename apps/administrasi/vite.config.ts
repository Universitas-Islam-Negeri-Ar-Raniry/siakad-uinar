import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
   const env = loadEnv(mode, import.meta.dirname, "VITE_");
   const apiEndpoint = env.VITE_API_ENDPOINT;

   if (!apiEndpoint) {
      throw new Error("VITE_API_ENDPOINT must be configured for the administrasi app.");
   }

   return {
      base: "/administrasi/",
      plugins: [react(), tailwindcss(), babel({ presets: [reactCompilerPreset()] })],
      resolve: {
         alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
         },
      },
      server: {
         host: "localhost",
         port: 11002,
         strictPort: true,
         proxy: {
            "/auth": apiEndpoint,
            "/beranda": apiEndpoint,
            "/pengguna": apiEndpoint,
            "/aplikasi-internal": apiEndpoint,
            "/sinkron-data": apiEndpoint,
         },
      },
   };
});
