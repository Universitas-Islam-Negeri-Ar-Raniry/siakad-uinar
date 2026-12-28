import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
   const env = loadEnv(mode, import.meta.dirname, "VITE_");
   const apiEndpoint = env.VITE_API_ENDPOINT;

   if (!apiEndpoint) {
      throw new Error("VITE_API_ENDPOINT must be configured for the akademik app.");
   }

   return {
      base: "/akademik/",
      plugins: [react(), tailwindcss()],
      resolve: {
         alias: {
            "@": path.resolve(__dirname, "./src"),
         },
      },
      build: {
         rollupOptions: {
            output: {
               manualChunks(id) {
                  if (!id.includes("node_modules")) {
                     return;
                  }

                  if (
                     id.includes("/node_modules/react/") ||
                     id.includes("/node_modules/react-dom/") ||
                     id.includes("/node_modules/scheduler/")
                  ) {
                     return "vendor";
                  }

                  if (id.includes("/node_modules/apexcharts/")) {
                     return "apexcharts";
                  }

                  if (
                     id.includes("/node_modules/@tanstack/react-query/") ||
                     id.includes("/node_modules/@tanstack/query-core/") ||
                     id.includes("/node_modules/@tanstack/react-form/") ||
                     id.includes("/node_modules/@tanstack/react-table/")
                  ) {
                     return "tanstack";
                  }

                  if (
                     id.includes("/node_modules/@tiptap/core/") ||
                     id.includes("/node_modules/@tiptap/extension-character-count/") ||
                     id.includes("/node_modules/@tiptap/extension-code-block-lowlight/") ||
                     id.includes("/node_modules/@tiptap/extension-color/") ||
                     id.includes("/node_modules/@tiptap/extension-drag-handle/") ||
                     id.includes("/node_modules/@tiptap/extension-drag-handle-react/") ||
                     id.includes("/node_modules/@tiptap/extension-highlight/") ||
                     id.includes("/node_modules/@tiptap/extension-image/") ||
                     id.includes("/node_modules/@tiptap/extension-link/") ||
                     id.includes("/node_modules/@tiptap/extension-placeholder/") ||
                     id.includes("/node_modules/@tiptap/extension-subscript/") ||
                     id.includes("/node_modules/@tiptap/extension-superscript/") ||
                     id.includes("/node_modules/@tiptap/extension-table/") ||
                     id.includes("/node_modules/@tiptap/extension-table-cell/") ||
                     id.includes("/node_modules/@tiptap/extension-table-header/") ||
                     id.includes("/node_modules/@tiptap/extension-table-row/") ||
                     id.includes("/node_modules/@tiptap/extension-task-item/") ||
                     id.includes("/node_modules/@tiptap/extension-task-list/") ||
                     id.includes("/node_modules/@tiptap/extension-text-align/") ||
                     id.includes("/node_modules/@tiptap/extension-text-style/") ||
                     id.includes("/node_modules/@tiptap/extension-underline/") ||
                     id.includes("/node_modules/@tiptap/pm/") ||
                     id.includes("/node_modules/@tiptap/react/") ||
                     id.includes("/node_modules/@tiptap/starter-kit/") ||
                     id.includes("/node_modules/@tiptap/suggestion/")
                  ) {
                     return "tiptap";
                  }

                  if (id.includes("/node_modules/shadcn/")) {
                     return "shadcn";
                  }
               },
            },
         },
      },
      server: {
         host: "localhost",
         port: 11000,
         strictPort: true,
         proxy: {
            "/auth": apiEndpoint,
            "/beranda": apiEndpoint,
            "/portal": apiEndpoint,
            "/data-pelengkap": apiEndpoint,
            "/perkuliahan": apiEndpoint,
            "/kemahasiswaan": apiEndpoint,
            "/settings": apiEndpoint,
         },
      },
   };
});
