import { useRoutes } from "react-router-dom";
import { lazy, Suspense, type ComponentType } from "react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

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
         <Suspense fallback={<PageLoader />}>{useRoutes(routes)}</Suspense>
      </div>
   );
}
