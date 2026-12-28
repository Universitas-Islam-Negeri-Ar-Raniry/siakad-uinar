import { cn } from "@/lib/utils";
import { teksNilai, type RincianTahapan } from "../utils";

/** Satu baris per tahapan: nama, bobot (bila bernilai), penanda wajib, dan nilainya. */
export default function NilaiTahapan({ tahapan }: Readonly<{ tahapan: RincianTahapan[] }>) {
   if (tahapan.length === 0) return <span className="text-muted-foreground">-</span>;

   return (
      <dl className="min-w-52 space-y-0.5 text-sm">
         {tahapan.map((t) => (
            <div key={t.nama} className="flex items-baseline justify-between gap-3">
               <dt className="text-muted-foreground">
                  {t.nama}
                  {t.bernilai ? <span className="text-xs"> · {t.persentase}%</span> : null}
                  {t.wajib ? <span className="text-xs"> · wajib</span> : null}
               </dt>
               <dd className={cn("tabular-nums", t.hadir === false ? "text-destructive" : "font-medium")}>{teksNilai(t)}</dd>
            </div>
         ))}
      </dl>
   );
}
