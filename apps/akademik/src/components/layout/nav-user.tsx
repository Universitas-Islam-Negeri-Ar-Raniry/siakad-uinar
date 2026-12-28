import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuGroup,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
   DropdownMenuSub,
   DropdownMenuSubTrigger,
   DropdownMenuPortal,
   DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, UseSidebar } from "@/components/ui/sidebar";
import { modules } from "@/lib/module";
import { getAliasNama } from "@/lib/utils";
import { keycloakLogout } from "@/middleware/keycloak";
import { useAuth } from "@/middleware/use-auth";
import { BlocksIcon, ChevronsUpDownIcon, LogOutIcon } from "lucide-react";

export default function NavUser() {
   const { isMobile } = UseSidebar();

   const { profile, user } = useAuth();
   const accessibleModuleSlugs = new Set(profile?.pengguna_module_akses.map(({ module_slug }) => module_slug) ?? []);

   const handleChangeModule = (moduleName: string) => {
      window.open(`/${moduleName}/`, "_parent");
   };

   return (
      <SidebarMenu>
         <SidebarMenuItem>
            <DropdownMenu>
               <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                     size="lg"
                     className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                     <Avatar className="h-8 w-8 rounded-lg">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="rounded-lg">{getAliasNama(user.name)}</AvatarFallback>
                     </Avatar>
                     <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">{user.name}</span>
                        <span className="truncate text-xs">{user.email}</span>
                     </div>
                     <ChevronsUpDownIcon className="ml-auto size-4" />
                  </SidebarMenuButton>
               </DropdownMenuTrigger>
               <DropdownMenuContent
                  className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                  side={isMobile ? "bottom" : "right"}
                  align="end"
                  sideOffset={4}
               >
                  <DropdownMenuLabel className="p-0 font-normal">
                     <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                        <Avatar className="h-8 w-8 rounded-lg">
                           <AvatarImage src={user.avatar} alt={user.name} />
                           <AvatarFallback className="rounded-lg">CN</AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                           <span className="truncate font-medium">{user.name}</span>
                           <span className="truncate text-xs">{user.email}</span>
                        </div>
                     </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                     <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                           <BlocksIcon />
                           Daftar Module
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                           <DropdownMenuSubContent>
                              {modules
                                 .filter(({ id }) => accessibleModuleSlugs.has(id))
                                 .map((item) => {
                                    return (
                                       <DropdownMenuItem key={item.id} onClick={() => handleChangeModule(item.id)}>
                                          {item.title}
                                       </DropdownMenuItem>
                                    );
                                 })}
                           </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                     </DropdownMenuSub>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => keycloakLogout()}>
                     <LogOutIcon />
                     Log out
                  </DropdownMenuItem>
               </DropdownMenuContent>
            </DropdownMenu>
         </SidebarMenuItem>
      </SidebarMenu>
   );
}
