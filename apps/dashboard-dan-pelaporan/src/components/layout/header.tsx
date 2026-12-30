import * as React from "react";

import type { NavItem } from "./navigation-data";
import { SidebarTrigger } from "../ui/sidebar";
import { Separator } from "../ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../ui/breadcrumb";
import { normalizePathname } from "@/lib/utils";
import { useLocation } from "react-router-dom";

const formatTitle = (title: string) =>
   title
      .replaceAll(/\b\w/g, (char) => char.toUpperCase())
      .replaceAll(/\s+/g, " ")
      .trim();

type HeaderProps = {
   breadcrumbTrail: Array<NavItem>;
};

export default function Header({ breadcrumbTrail }: Readonly<HeaderProps>) {
   const { pathname } = useLocation();
   const lastNavItem = breadcrumbTrail[breadcrumbTrail.length - 1];
   const pathSegments = lastNavItem ? normalizePathname(lastNavItem.url).split("/").filter(Boolean) : [];
   const normalizedPathname = normalizePathname(pathname);
   const currentPathSegments = normalizedPathname.split("/").filter(Boolean);
   const hasExtraSegments = currentPathSegments.length > pathSegments.length;

   const pathParts = new Set(currentPathSegments);
   const extraTitle = pathParts.has("forms") ? "Forms" : pathPartsHas(pathParts);

   return (
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
         <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
            <Breadcrumb>
               <BreadcrumbList>
                  {breadcrumbTrail.length > 0 ? (
                     breadcrumbTrail.map((item, index) => {
                        const isLastNavItem = index === breadcrumbTrail.length - 1;
                        const showAsLink = !isLastNavItem;

                        return (
                           <React.Fragment key={item.url}>
                              <BreadcrumbItem className={index === 0 ? "hidden md:block" : undefined}>
                                 {isLastNavItem ? (
                                    <BreadcrumbPage>{formatTitle(item.title)}</BreadcrumbPage>
                                 ) : (
                                    <BreadcrumbLink>{formatTitle(item.title)}</BreadcrumbLink>
                                 )}
                              </BreadcrumbItem>
                              {showAsLink && <BreadcrumbSeparator className={index === 0 ? "hidden md:block" : undefined} />}
                           </React.Fragment>
                        );
                     })
                  ) : (
                     <BreadcrumbItem>
                        <BreadcrumbPage>{extraTitle}</BreadcrumbPage>
                     </BreadcrumbItem>
                  )}
                  {hasExtraSegments && (
                     <>
                        <BreadcrumbSeparator className={breadcrumbTrail.length === 0 ? "hidden md:block" : undefined} />
                        <BreadcrumbItem className={breadcrumbTrail.length === 0 ? "hidden md:block" : undefined}>
                           <BreadcrumbPage>{extraTitle}</BreadcrumbPage>
                        </BreadcrumbItem>
                     </>
                  )}
               </BreadcrumbList>
            </Breadcrumb>
         </div>
      </header>
   );
}
function pathPartsHas(pathParts: Set<string>) {
   if (pathParts.has("mahasiswa")) return "Detail Mahasiswa";
   if (pathParts.has("perkuliahan")) return "Detail Perkuliahan";
   if (pathParts.has("pelaporan")) return "Detail Pelaporan PDDikti";
   if (pathParts.has("keuangan")) return "Detail Keuangan Akademik";
   if (pathParts.has("penerimaan")) return "Detail Penerimaan Mahasiswa Baru";
   if (pathParts.has("lulusan")) return "Detail Lulusan";
   return pathParts.has("detail") ? "Detail" : "Halaman";
}
