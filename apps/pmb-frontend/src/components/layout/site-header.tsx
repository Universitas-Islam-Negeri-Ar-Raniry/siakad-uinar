import { useState } from "react";
import { ChevronDownIcon, MenuIcon } from "lucide-react";
import { Link, NavLink as RouterNavLink, useLocation } from "react-router-dom";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { nav, navLainnya } from "@/lib/content/site";
import PageContainer from "./page-container";
import Logo from "./logo";
import AkunMenu from "./akun-menu";

const linkClass = ({ isActive }: { isActive: boolean }) =>
   cn(
      "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
   );

export default function SiteHeader() {
   const [open, setOpen] = useState(false);
   const { pathname } = useLocation();
   const lainnyaAktif = navLainnya.some((item) => pathname.startsWith(item.to));

   return (
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
         <PageContainer className="flex h-16 items-center justify-between gap-4">
            <Logo />

            <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
               {nav.map((item) => (
                  <RouterNavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
                     {item.label}
                  </RouterNavLink>
               ))}
               <DropdownMenu>
                  <DropdownMenuTrigger
                     className={cn(linkClass({ isActive: lainnyaAktif }), "flex items-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-ring")}
                  >
                     Lainnya
                     <ChevronDownIcon className="size-4" aria-hidden />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                     {navLainnya.map((item) => (
                        <DropdownMenuItem key={item.to} asChild>
                           <Link to={item.to}>{item.label}</Link>
                        </DropdownMenuItem>
                     ))}
                  </DropdownMenuContent>
               </DropdownMenu>
            </nav>

            <div className="flex items-center gap-2">
               <AkunMenu className="hidden md:inline-flex" />

               <Sheet open={open} onOpenChange={setOpen}>
                  <SheetTrigger asChild>
                     <Button variant="ghost" size="icon" className="md:hidden" aria-label="Buka menu">
                        <MenuIcon aria-hidden />
                     </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-72">
                     <SheetHeader>
                        <SheetTitle>Menu</SheetTitle>
                     </SheetHeader>
                     <nav aria-label="Navigasi seluler" className="flex flex-col gap-1 px-4">
                        {[...nav, ...navLainnya].map((item) => (
                           <RouterNavLink
                              key={item.to}
                              to={item.to}
                              end={item.to === "/"}
                              className={linkClass}
                              onClick={() => setOpen(false)}
                           >
                              {item.label}
                           </RouterNavLink>
                        ))}
                        <AkunMenu className="mt-4 w-full" onNavigate={() => setOpen(false)} />
                     </nav>
                  </SheetContent>
               </Sheet>
            </div>
         </PageContainer>
      </header>
   );
}
