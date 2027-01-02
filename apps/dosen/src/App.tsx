import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { lazy, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { findBreadcrumbTrail, normalizePathname } from "@/lib/utils";
import { navMainItems } from "@/components/layout/navigation-data";
import Routes from "@/pages/routes";
import AppSidebar from "@/components/layout/app-sidebar";
import { BoneSuspense } from "boneyard-js/react";
import "@/bones/registry";

const Header = lazy(() => import("@/components/layout/header"));

function App() {
   const { pathname } = useLocation();

   const breadcrumbTrail = useMemo(() => {
      if (normalizePathname(pathname) === "/") {
         return navMainItems[0] ? [navMainItems[0]] : [];
      }

      const foundTrail = findBreadcrumbTrail(navMainItems, pathname);
      return foundTrail ?? [];
   }, [pathname]);

   return (
      <TooltipProvider>
         <SidebarProvider>
            <AppSidebar />
            <SidebarInset className="min-w-0">
               <BoneSuspense name="header" select="viewport">
                  <Header breadcrumbTrail={breadcrumbTrail} />
               </BoneSuspense>
               <Routes />
            </SidebarInset>
         </SidebarProvider>
      </TooltipProvider>
   );
}

export default App;
