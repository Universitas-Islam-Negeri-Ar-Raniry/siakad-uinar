import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";

/** Membuka halaman detail dengan filter yang sedang dipakai. */
export default function TautanDetail({ ke, judul }: Readonly<{ ke: string; judul: string }>) {
   const { search } = useLocation();

   return (
      <Button asChild variant="link" size="sm" className="text-blue-600 dark:text-blue-400">
         <Link to={{ pathname: ke, search }} aria-label={`Lihat Detail ${judul}`}>
            Lihat Detail
         </Link>
      </Button>
   );
}
