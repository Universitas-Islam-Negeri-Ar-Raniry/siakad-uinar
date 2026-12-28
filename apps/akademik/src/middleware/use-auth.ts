import type { Pengguna } from "@/lib/types/pengguna";
import * as React from "react";

export type AuthUser = {
   username: string;
   name: string;
   email: string;
   avatar: string;
};

type AuthContextValue = {
   user: AuthUser;
   profile: Pengguna | null;
   isLoadingProfile: boolean;
};

export const AuthContext = React.createContext<AuthContextValue | null>(null);

export function useAuth() {
   const context = React.useContext(AuthContext);
   if (!context) {
      throw new Error("useAuth harus dipakai di dalam <AuthProvider>.");
   }

   return context;
}
