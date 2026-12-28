import * as React from "react";
import type { Pengguna } from "@/lib/types/pengguna";

export type AuthUser = {
   username: string;
   name?: string;
   email?: string;
};

type AuthContextValue = {
   user: AuthUser;
   profile: Pengguna | null;
   isLoadingProfile: boolean;
};

export const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function useAuth() {
   const context = React.useContext(AuthContext);
   if (!context) {
      throw new Error("useAuth must be used within an AuthProvider");
   }
   return context;
}
