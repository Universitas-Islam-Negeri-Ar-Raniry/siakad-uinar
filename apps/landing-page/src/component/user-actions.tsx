import { keycloakLogout } from "@/middleware/keycloak";
import { LogOut } from "lucide-react";

export default function UserActions() {
   return (
      <div className="flex items-center gap-3">
         <button
            onClick={() => keycloakLogout()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600/80 hover:bg-rose-600 active:bg-rose-700 text-xs md:text-sm font-medium transition-all shadow-sm text-white"
         >
            <LogOut size={16} />
            <span>Keluar</span>
         </button>
      </div>
   );
}
