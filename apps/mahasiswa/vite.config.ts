import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
   const env = loadEnv(mode, import.meta.dirname, "VITE_");
   const apiEndpoint = env.VITE_API_ENDPOINT;

   if (!apiEndpoint) {
      throw new Error("VITE_API_ENDPOINT must be configured for the mahasiswa app.");
   }

   const api: ProxyOptions = {
      target: apiEndpoint,
      // Browser menyertakan Origin pada POST/PUT/DELETE; tanpa ini service menolaknya bila port ini tidak ada di ALLOWED_ORIGINS.
      configure: (proxy) => {
         proxy.on("proxyReq", (proxyReq) => proxyReq.removeHeader("origin"));
      },
   };

   return {
      base: "/mahasiswa/",
      plugins: [react(), tailwindcss(), babel({ presets: [reactCompilerPreset()] })],
      resolve: {
         alias: {
            "@": path.resolve(import.meta.dirname, "./src"),
         },
      },
      server: {
         host: "localhost",
         port: 11004,
         strictPort: true,
         proxy: {
            "/auth": api,
            "/jadwal": api,
            "/akademik": api,
            "/tingkat-akhir": api,
            "/hasil-studi": api,
            "/cetak": api,
            "/kampus-merdeka": api,
         },
      },
   };
});
