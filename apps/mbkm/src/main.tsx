import "./index.css";

import { ThemeProvider } from "@/components/theme-provider";
import { queryClient } from "@/hooks/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { Toaster } from "@/components/ui/sonner";
import AuthMiddleware from "@/middleware/auth-middleware";
import { GooeyToaster } from "@/components/ui/goey-toaster";
import { configureBoneyard } from "boneyard-js/react";

// Global: pilih breakpoint skeleton berdasarkan lebar viewport (bukan container).
// Tidak ditaruh di src/bones/registry.ts karena file itu di-generate ulang oleh CLI.
configureBoneyard({ select: "viewport" });

createRoot(document.getElementById("root")!).render(
   <QueryClientProvider client={queryClient}>
      <ThemeProvider>
         <GooeyToaster position="top-center" />
         <BrowserRouter basename="mbkm">
            <Toaster position="top-center" />
            <AuthMiddleware>
               <App />
            </AuthMiddleware>
         </BrowserRouter>
      </ThemeProvider>
   </QueryClientProvider>,
);
