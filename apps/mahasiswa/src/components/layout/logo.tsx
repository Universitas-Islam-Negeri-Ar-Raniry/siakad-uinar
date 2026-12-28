import { ChevronsUpDownIcon } from "lucide-react";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { Link } from "react-router-dom";

export default function Logo() {
   return (
      <SidebarMenu>
         <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:p-1.5!">
               <Link to="/beranda">
                  <ChevronsUpDownIcon className="size-5!" />
                  <span className="text-base font-semibold">SIAKAD.</span>
               </Link>
            </SidebarMenuButton>
         </SidebarMenuItem>
      </SidebarMenu>
   );
}
