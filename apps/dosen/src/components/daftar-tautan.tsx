import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

/** Satu baris daftar yang membuka halaman detail. Periode terpilih ikut dibawa agar dapat kembali ke daftar yang sama. */
export function BarisTautan({ to, children }: { to: string; children: ReactNode }) {
   const { search } = useLocation();

   return (
      <li>
         <Link
            to={`${to}${search}`}
            className="flex items-center gap-3 px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted"
         >
            <div className="min-w-0 flex-1">{children}</div>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
         </Link>
      </li>
   );
}

export function DaftarTautan({ children }: { children: ReactNode }) {
   return <ul className="divide-y overflow-hidden rounded-lg border">{children}</ul>;
}
