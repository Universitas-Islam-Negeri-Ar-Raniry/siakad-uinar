import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
   const env = loadEnv(mode, import.meta.dirname, "VITE_");
   const apiEndpoint = env.VITE_API_ENDPOINT;

   if (!apiEndpoint) {
      throw new Error("VITE_API_ENDPOINT must be configured for the PMB app.");
   }

   return {
      base: "/pmb/",
      plugins: [react(), tailwindcss(), babel({ presets: [reactCompilerPreset()] })],
      resolve: {
         alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
         },
      },
      server: {
         port: 11005,
         host: "localhost",
         strictPort: true,
         proxy: {
            "/auth": apiEndpoint,
            "/dashboard": apiEndpoint,
            "/pendaftar": apiEndpoint,
            "/one-day-service": apiEndpoint,
            "/pengaturan": apiEndpoint,
            "/seleksi": apiEndpoint,
            "/kelulusan": apiEndpoint,
            "/laporan": apiEndpoint,
            "/referensi": apiEndpoint,
         },
      },
   };
});
