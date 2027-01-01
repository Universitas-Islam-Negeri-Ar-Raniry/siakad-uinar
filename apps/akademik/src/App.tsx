import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { lazy, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { findBreadcrumbTrail, normalizePathname } from "@/lib/utils";
import { navMainItems } from "@/components/layout/navigation-data";
import { modules } from "@/lib/module";
import { useAuth } from "@/middleware/use-auth";
import Routes from "@/pages/routes";
import { KhususAdmin } from "@/components/khusus-admin";
import { bolehDibukaOperator, HALAMAN_AWAL_OPERATOR, useIsOperator } from "@/lib/akses-operator";
import AppSidebar from "@/components/layout/app-sidebar";
import { BoneSuspense } from "boneyard-js/react";
import "@/bones/registry";

const Header = lazy(() => import("@/components/layout/header"));

function Halaman() {
   const pathname = normalizePathname(useLocation().pathname);
   const isOperator = useIsOperator();

   if (isOperator && (pathname === "/" || pathname === "/beranda")) {
      return <Navigate to={HALAMAN_AWAL_OPERATOR} replace />;
   }

   return isOperator && !bolehDibukaOperator(pathname) ? <KhususAdmin /> : <Routes />;
}

function App() {
   const { pathname } = useLocation();
   const { profile } = useAuth();
   const [commandOpen, setCommandOpen] = useState(false);

   const breadcrumbTrail = useMemo(() => {
      if (normalizePathname(pathname) === "/") {
         return navMainItems[0] ? [navMainItems[0]] : [];
      }

      const foundTrail = findBreadcrumbTrail(navMainItems, pathname);
      return foundTrail ?? [];
   }, [pathname]);

   const modulesByCategory = useMemo(() => {
      const accessibleModuleSlugs = new Set(profile?.pengguna_module_akses.map(({ module_slug }) => module_slug) ?? []);
      return modules
         .filter(({ id }) => accessibleModuleSlugs.has(id))
         .reduce<Record<string, typeof modules>>((groups, module) => {
            (groups[module.category] ??= []).push(module);
            return groups;
         }, {});
   }, [profile?.pengguna_module_akses]);

   useEffect(() => {
      const handleKeyDown = (event: KeyboardEvent) => {
         if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "m") {
            event.preventDefault();
            setCommandOpen((open) => !open);
         }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, []);

   const handleCommandOpenChange = (open: boolean) => {
      setCommandOpen(open);
   };

   return (
      <TooltipProvider>
         <SidebarProvider>
            <AppSidebar />
            <SidebarInset className="min-w-0">
               <BoneSuspense name="header">
                  <Header breadcrumbTrail={breadcrumbTrail} />
               </BoneSuspense>
               <Halaman />
            </SidebarInset>
         </SidebarProvider>
         <CommandDialog open={commandOpen} onOpenChange={handleCommandOpenChange}>
            <Command>
               <CommandInput placeholder="Type a command or search..." />
               <CommandList>
                  <CommandEmpty>No results found.</CommandEmpty>
                  {Object.entries(modulesByCategory).map(([category, categoryModules]) => (
                     <CommandGroup heading={category} key={category}>
                        {categoryModules.map(({ id, title, description, icon: Icon }) => (
                           <CommandItem
                              className="group"
                              key={id}
                              value={`${title} ${description} ${category}`}
                              onSelect={() => window.open(`/${id}/`, "_parent")}
                           >
                              <Icon />
                              <span className="flex flex-col">
                                 <span>{title}</span>
                                 <span className="text-xs text-muted-foreground group-aria-selected:text-accent-foreground">
                                    {description}
                                 </span>
                              </span>
                           </CommandItem>
                        ))}
                     </CommandGroup>
                  ))}
               </CommandList>
            </Command>
         </CommandDialog>
      </TooltipProvider>
   );
}

export default App;
