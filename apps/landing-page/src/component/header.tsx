import { School } from "lucide-react";
import { lazy } from "react";
import { BoneSuspense } from "boneyard-js/react";

const Logo = lazy(() => import("./logo"));
const UserActions = lazy(() => import("./user-actions"));

export default function Header() {
   return (
      <header className="bg-linear-to-r from-blue-900 via-blue-800 to-indigo-900 text-white px-6 py-5 shadow-lg relative overflow-hidden">
         <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
            <School size={280} />
         </div>

         <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <BoneSuspense name="main_container_component_logo">
               <Logo />
            </BoneSuspense>

            <BoneSuspense name="main_container_component_user_actions">
               <UserActions />
            </BoneSuspense>
         </div>
      </header>
   );
}
