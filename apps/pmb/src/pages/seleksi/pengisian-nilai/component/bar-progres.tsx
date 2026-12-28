import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { teksProgres, type Progres } from "../utils";

/** Bar persentase peserta yang sudah terisi (termasuk tidak hadir) beserta sisa yang perlu perhatian. */
export default function BarProgres({ progres }: Readonly<{ progres: Progres }>) {
   const teks = teksProgres(progres);
   const catatan = [
      { n: progres.belum_diisi, teks: "belum diisi", varian: "secondary" as const },
      { n: progres.tidak_hadir, teks: "tidak hadir", varian: "outline" as const },
   ].filter((c) => c.n > 0);

   return (
      <div className="min-w-44 space-y-1.5">
         <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-medium tabular-nums">{teks}</span>
            <span className="text-xs text-muted-foreground tabular-nums">{progres.persen}%</span>
         </div>
         <div
            role="progressbar"
            aria-label={teks}
            aria-valuenow={progres.persen}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
         >
            <div
               className={cn("h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none", progres.status === "TERKUNCI" ? "bg-muted-foreground" : "bg-primary")}
               style={{ width: `${progres.persen}%` }}
            />
         </div>
         {catatan.length > 0 && (
            <div className="flex flex-wrap gap-1">
               {catatan.map((c) => (
                  <Badge key={c.teks} variant={c.varian} className="tabular-nums">
                     {c.n} {c.teks}
                  </Badge>
               ))}
            </div>
         )}
      </div>
   );
}
