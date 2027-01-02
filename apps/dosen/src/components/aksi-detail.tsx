import { Eye } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import DataTableAction from "./data-table-action";
import { Button } from "./ui/button";

/** Kolom aksi berisi tombol lihat detail saja. */
export function AksiDetail({ to, nama }: { to: string; nama: string }) {
   const { search } = useLocation();

   return (
      <DataTableAction
         useEdit={false}
         useDelete={false}
         // Tombol bawaan tidak membawa periode dan halaman yang sedang dibuka.
         customDetailButton={
            <Button className="h-6" variant="outline" asChild>
               <Link to={`${to}${search}`} title="Lihat detail" aria-label={`Lihat detail ${nama}`}>
                  <Eye />
               </Link>
            </Button>
         }
      />
   );
}
