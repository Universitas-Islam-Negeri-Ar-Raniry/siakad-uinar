import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import AuthMiddleware from "./middleware/auth-middleware.tsx";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./hooks/queryClient.ts";
import { Toaster } from "sonner";
import "./bones/registry.ts";

createRoot(document.getElementById("root")!).render(
   <QueryClientProvider client={queryClient}>
      <Toaster position="top-center" />
      <AuthMiddleware>
         <App />
      </AuthMiddleware>
   </QueryClientProvider>,
);
