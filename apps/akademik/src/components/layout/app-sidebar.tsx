import * as React from "react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { navMainItems } from "./navigation-data";
import { BoneSuspense } from "boneyard-js/react";
import { saringMenuOperator, useIsOperator } from "@/lib/akses-operator";

const Logo = React.lazy(() => import("./logo"));
const NavMain = React.lazy(() => import("./nav-main"));
const NavUser = React.lazy(() => import("./nav-user"));

export default function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
   const isOperator = useIsOperator();

   return (
      <Sidebar collapsible="icon" {...props}>
         <SidebarHeader>
            <BoneSuspense name="component_layout_app_sidebar_logo">
               <Logo />
            </BoneSuspense>
         </SidebarHeader>
         <SidebarContent>
            <BoneSuspense name="component_layout_app_sidebar_nav_main">
               <NavMain items={isOperator ? saringMenuOperator(navMainItems) : navMainItems} />
            </BoneSuspense>
         </SidebarContent>
         <SidebarFooter>
            <BoneSuspense name="component_layout_app_sidebar_nav_user">
               <NavUser />
            </BoneSuspense>
         </SidebarFooter>
         <SidebarRail />
      </Sidebar>
   );
}
