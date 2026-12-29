import { TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { Arah } from "../utils";

export type Urutan = { kunci: string; arah: Arah };

type Props = {
   kunci: string;
   judul: string;
   /** Kepanjangan singkatan pada judul. */
   keterangan?: string;
   urutan: Urutan;
   onUrutkan: (urutan: Urutan) => void;
   /** Kolom teks: rata kiri dan mulai dari A. */
   teks?: boolean;
   rowSpan?: number;
   className?: string;
};

export default function KepalaUrut({ kunci, judul, keterangan, urutan, onUrutkan, teks = false, rowSpan, className }: Readonly<Props>) {
   const aktif = urutan.kunci === kunci;
   const Ikon = !aktif ? ArrowUpDown : urutan.arah === "naik" ? ArrowUp : ArrowDown;
   const berikutnya: Arah = aktif ? (urutan.arah === "naik" ? "turun" : "naik") : teks ? "naik" : "turun";

   return (
      <TableHead
         rowSpan={rowSpan}
         aria-sort={aktif ? (urutan.arah === "naik" ? "ascending" : "descending") : undefined}
         className={cn("h-10", className)}
      >
         <button
            type="button"
            title={keterangan}
            onClick={() => onUrutkan({ kunci, arah: berikutnya })}
            className={cn(
               "focus-visible:ring-ring/50 flex w-full items-center gap-1 rounded-sm outline-none focus-visible:ring-3",
               !teks && "justify-end",
            )}
         >
            {judul}
            {keterangan && <span className="sr-only">({keterangan})</span>}
            <Ikon
               className={cn("size-3.5 shrink-0", aktif ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground")}
               aria-hidden="true"
            />
         </button>
      </TableHead>
   );
}
