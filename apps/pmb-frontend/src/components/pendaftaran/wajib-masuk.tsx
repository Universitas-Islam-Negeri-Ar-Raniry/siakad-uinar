import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/lib/auth-client";

/** Halaman formulir pendaftaran hanya untuk akun yang sudah masuk. */
export default function WajibMasuk({ children }: { children: ReactNode }) {
   const { data: session, isPending } = useSession();
   const { pathname, search } = useLocation();

   if (isPending) {
      return (
         <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Memuat">
            <Spinner className="size-6" />
         </div>
      );
   }
   if (!session) return <Navigate to={`/masuk?redirect=${encodeURIComponent(pathname + search)}`} replace />;

   return <>{children}</>;
}
