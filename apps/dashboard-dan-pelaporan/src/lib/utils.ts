import type { NavItem } from "@/components/layout/navigation-data";

export { cn } from "cn";

export const normalizePathname = (pathname: string) => {
   const basename = "/dashboard-dan-pelaporan";
   const pathWithoutBasename =
      pathname === basename ? "/" : pathname.startsWith(`${basename}/`) ? pathname.slice(basename.length) : pathname;

   return pathWithoutBasename.replace(/\/+$/, "") || "/";
};

export const findBreadcrumbTrail = (items: Array<NavItem>, pathname: string, trail: Array<NavItem> = []): Array<NavItem> | null => {
   const normalizedPathname = normalizePathname(pathname);

   for (const item of items) {
      const nextTrail = [...trail, item];
      const normalizedUrl = normalizePathname(item.url);
      const isMatch = normalizedPathname === normalizedUrl;
      const isInSection = normalizedPathname.startsWith(`${normalizedUrl}/`);

      if (isMatch) {
         return nextTrail;
      }

      if (isInSection) {
         if (item.items?.length) {
            const nestedTrail = findBreadcrumbTrail(item.items, normalizedPathname, nextTrail);
            if (nestedTrail) {
               return nestedTrail;
            }
         }
         return nextTrail;
      }
   }
   return null;
};

export const getAliasNama = (nama: string): string => {
   return nama
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((kata) => kata.charAt(0).toUpperCase())
      .join("");
};
