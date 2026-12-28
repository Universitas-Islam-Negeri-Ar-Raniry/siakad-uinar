import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
   const env = loadEnv(mode, import.meta.dirname, "VITE_");
   const apiEndpoint = env.VITE_API_ENDPOINT;

   if (!apiEndpoint) {
      throw new Error("VITE_API_ENDPOINT must be configured for the landing-page app.");
   }

   return {
      plugins: [react(), tailwindcss()],
      resolve: {
         alias: {
            "@": new URL("./src", import.meta.url).pathname,
         },
      },
      server: {
         host: "localhost",
         port: 11001,
         strictPort: true,
         proxy: {
            "/auth": apiEndpoint,
         },
      },
   };
});
