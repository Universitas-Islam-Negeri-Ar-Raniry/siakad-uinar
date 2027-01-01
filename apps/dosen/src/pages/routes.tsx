import { useLocation, useRoutes } from "react-router-dom";
import { lazy, Suspense, type ComponentType } from "react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { navMainItems } from "@/components/layout/navigation-data";
import { findBreadcrumbTrail } from "@/lib/utils";
import { Construction } from "lucide-react";

const modules = import.meta.glob("./**/*.tsx");

const formatRoute = (path: string) => {
   return (
      path
         .replace(/^\./, "")
         .replace(".tsx", "")
         .replace("/index", "")
         .replace(/\[([^\]]+)\]/g, ":$1") || "/"
   );
};

const routes = Object.entries(modules).map(([path, importer]) => {
   const Component = lazy(importer as () => Promise<{ default: ComponentType }>);

   return {
      path: formatRoute(path),
      element: <Component />,
   };
});

/** Ditampilkan untuk menu yang halamannya belum dibuat dan alamat yang tidak dikenal. */
function HalamanBelumAda() {
   const { pathname } = useLocation();
   const adaDiMenu = findBreadcrumbTrail(navMainItems, pathname) !== null;

   return (
      <Empty className="w-full border">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <Construction />
            </EmptyMedia>
            <EmptyTitle>{adaDiMenu ? "Halaman belum tersedia" : "Halaman tidak ditemukan"}</EmptyTitle>
            <EmptyDescription>
               {adaDiMenu ? "Halaman ini masih dalam pengembangan." : "Periksa kembali alamatnya, atau pilih halaman dari menu."}
            </EmptyDescription>
         </EmptyHeader>
      </Empty>
   );
}

function PageLoader() {
   return (
      <Empty className="w-full">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <Spinner />
            </EmptyMedia>
            <EmptyTitle>Processing your request</EmptyTitle>
            <EmptyDescription>Please wait while we process your request. Do not refresh the page.</EmptyDescription>
         </EmptyHeader>
      </Empty>
   );
}

export default function Routes() {
   return (
      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
         <Suspense fallback={<PageLoader />}>{useRoutes([...routes, { path: "*", element: <HalamanBelumAda /> }])}</Suspense>
      </div>
   );
}
