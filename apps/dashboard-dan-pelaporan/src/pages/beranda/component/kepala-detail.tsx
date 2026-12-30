import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

/** Judul halaman detail dengan tombol kembali yang membawa filter; `children` tampil di sisi kanan. */
export default function KepalaDetail({ judul, children }: Readonly<{ judul: string; children: ReactNode }>) {
   const { search } = useLocation();

   return (
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
         <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon-sm">
               <Link to={{ pathname: "/beranda", search }} aria-label="Kembali ke Dashboard Pimpinan">
                  <ArrowLeft />
               </Link>
            </Button>
            <h1 className="text-xl font-semibold">{judul}</h1>
         </div>
         {children}
      </div>
   );
}
