import { useRoutes } from "react-router-dom";
import { lazy, type ComponentType } from "react";
import { BoneSuspense } from "boneyard-js/react";
import PageContainer from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import NotFound from "@/components/not-found";

const modules = import.meta.glob(["./**/*.tsx", "!./routes.tsx"]);

const formatRoute = (path: string) => {
   return (
      path
         .replace(/^\./, "")
         .replace(".tsx", "")
         .replace("/index", "")
         .replace(/\[([^\]]+)\]/g, ":$1") || "/"
   );
};

const routes = [
   ...Object.entries(modules).map(([path, importer]) => {
      const Component = lazy(importer as () => Promise<{ default: ComponentType }>);
      const routePath = formatRoute(path);
      return {
         path: routePath,
         element: (
            <BoneSuspense fallback={<PageLoader path={routePath} />}>
               <Component />
            </BoneSuspense>
         ),
      };
   }),
   { path: "*", element: <NotFound /> },
];

function PageLoader({ path }: { path: string }) {
   const isAuth = ["/masuk", "/buat-akun", "/lupa-password", "/reset-password", "/verifikasi-email"].includes(path);
   const isDetail = path.includes(":id");

   return (
      <div className="min-h-[60vh] py-10" role="status" aria-label="Memuat halaman">
         <PageContainer className={isAuth ? "flex justify-center" : "space-y-8"}>
            {isAuth ? (
               <div className="w-full max-w-md space-y-6 rounded-2xl border p-6 sm:p-8">
                  <Skeleton className="mx-auto h-12 w-12 rounded-xl" />
                  <Skeleton className="mx-auto h-8 w-2/3" />
                  <Skeleton className="mx-auto h-4 w-5/6" />
                  <Skeleton className="h-11 w-full rounded-lg" />
                  <Skeleton className="h-11 w-full rounded-lg" />
                  <Skeleton className="h-11 w-full rounded-lg" />
               </div>
            ) : (
               <>
                  <header className="space-y-3">
                     <Skeleton className="h-9 w-2/3 max-w-md" />
                     <Skeleton className="h-4 w-full max-w-2xl" />
                  </header>
                  {isDetail ? (
                     <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
                        <div className="space-y-4 rounded-2xl border p-6">
                           <Skeleton className="h-7 w-3/4" />
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-11/12" />
                           <Skeleton className="h-48 w-full rounded-xl" />
                        </div>
                        <Skeleton className="h-56 rounded-2xl" />
                     </div>
                  ) : (
                     <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2, 3, 4, 5].map((item) => (
                           <div key={item} className="space-y-4 rounded-2xl border p-5">
                              <Skeleton className="h-36 w-full rounded-xl" />
                              <Skeleton className="h-5 w-4/5" />
                              <Skeleton className="h-4 w-full" />
                              <Skeleton className="h-4 w-2/3" />
                           </div>
                        ))}
                     </div>
                  )}
               </>
            )}
         </PageContainer>
      </div>
   );
}

export default function Routes() {
   return useRoutes(routes);
}
