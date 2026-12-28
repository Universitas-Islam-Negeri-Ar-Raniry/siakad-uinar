import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
   SidebarGroup,
   SidebarGroupLabel,
   SidebarMenu,
   SidebarMenuButton,
   SidebarMenuItem,
   SidebarMenuSub,
   SidebarMenuSubButton,
   SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { ChevronRightIcon } from "lucide-react";
import * as React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { normalizePathname } from "@/lib/utils";

type NavItem = {
   title: string;
   url: string;
   icon?: React.ReactNode;
   isActive?: boolean;
   items?: Array<NavItem>;
};

const formatTitle = (title: string) =>
   title
      .replaceAll(/\b\w/g, (char) => char.toUpperCase())
      .replaceAll(/\s+/g, " ")
      .trim();

const isPathActive = (pathname: string, url: string) => normalizePathname(pathname) === normalizePathname(url);
const isPathInSection = (pathname: string, url: string) => {
   const normalizedPathname = normalizePathname(pathname);
   const normalizedUrl = normalizePathname(url);

   return normalizedPathname === normalizedUrl || normalizedPathname.startsWith(`${normalizedUrl}/`);
};

function NestedMenu({
   items,
   pathname,
   depth = 1,
}: Readonly<{
   items: Array<NavItem>;
   parentKey: string;
   pathname: string;
   depth?: number;
}>) {
   if (!items.length) {
      return null;
   }

   if (depth === 1) {
      return (
         <SidebarMenuSub className="ml-3.5 mr-0 pr-0">
            {items.map((subItem) => {
               const hasChildren = Boolean(subItem.items?.length);
               const itemActive = isPathActive(pathname, subItem.url);
               const itemSectionActive = isPathInSection(pathname, subItem.url);

               if (hasChildren) {
                  return (
                     <SidebarMenuSubItem key={subItem.url}>
                        <Collapsible
                           asChild
                           defaultOpen={subItem.isActive || itemSectionActive}
                           className="group/nested-collapsible"
                           key={`${subItem.url}-${itemSectionActive ? "open" : "closed"}`}
                        >
                           <div>
                              <CollapsibleTrigger asChild>
                                 <SidebarMenuSubButton isActive={itemActive} className="cursor-pointer font-medium">
                                    {subItem.icon}
                                    <span className="font-medium">{formatTitle(subItem.title)}</span>
                                    <ChevronRightIcon className="ml-auto size-3.5 transition-transform duration-200 group-data-[state=open]/nested-collapsible:rotate-90" />
                                 </SidebarMenuSubButton>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                 <NestedMenu items={subItem.items ?? []} parentKey={subItem.url} pathname={pathname} depth={depth + 1} />
                              </CollapsibleContent>
                           </div>
                        </Collapsible>
                     </SidebarMenuSubItem>
                  );
               }

               return (
                  <SidebarMenuSubItem key={subItem.url}>
                     <SidebarMenuSubButton asChild isActive={itemActive} className="cursor-pointer text-sidebar-foreground/90">
                        <NavLink to={subItem.url} end>
                           {subItem.icon}
                           <span className="font-medium">{formatTitle(subItem.title)}</span>
                        </NavLink>
                     </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
               );
            })}
         </SidebarMenuSub>
      );
   }

   return (
      <ul className="ml-2 space-y-1 border-l border-dashed border-sidebar-border/80 pl-2 py-1">
         {items.map((subItem) => {
            const itemActive = isPathActive(pathname, subItem.url);
            return (
               <li key={subItem.url} className="text-sm text-sidebar-foreground/80">
                  <NavLink
                     to={subItem.url}
                     end
                     className={`inline-flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${
                        itemActive ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" : ""
                     }`}
                  >
                     <span className="font-medium">{formatTitle(subItem.title)}</span>
                  </NavLink>
               </li>
            );
         })}
      </ul>
   );
}

export default function NavMain({
   items,
}: Readonly<{
   items: Array<NavItem>;
}>) {
   const { pathname } = useLocation();

   return (
      <SidebarGroup>
         <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/60">
            Navigasi
         </SidebarGroupLabel>
         <SidebarMenu>
            {items.map((item) => {
               const hasChildren = Boolean(item.items?.length);
               const itemActive = isPathActive(pathname, item.url);
               const itemSectionActive = isPathInSection(pathname, item.url);

               if (!hasChildren) {
                  return (
                     <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton
                           asChild
                           tooltip={formatTitle(item.title)}
                           isActive={itemActive}
                           className="cursor-pointer font-medium"
                        >
                           <NavLink to={item.url} end>
                              {item.icon}
                              <span className="font-medium">{formatTitle(item.title)}</span>
                           </NavLink>
                        </SidebarMenuButton>
                     </SidebarMenuItem>
                  );
               }

               return (
                  <Collapsible
                     key={`${item.url}-${itemSectionActive ? "open" : "closed"}`}
                     asChild
                     defaultOpen={item.isActive || itemSectionActive}
                     className="group/collapsible"
                  >
                     <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                           <SidebarMenuButton
                              tooltip={formatTitle(item.title)}
                              isActive={itemActive}
                              className="cursor-pointer font-medium"
                           >
                              {item.icon}
                              <span>{formatTitle(item.title)}</span>
                              <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                           </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                           <NestedMenu items={item.items ?? []} parentKey={item.url} pathname={pathname} />
                        </CollapsibleContent>
                     </SidebarMenuItem>
                  </Collapsible>
               );
            })}
         </SidebarMenu>
      </SidebarGroup>
   );
}
