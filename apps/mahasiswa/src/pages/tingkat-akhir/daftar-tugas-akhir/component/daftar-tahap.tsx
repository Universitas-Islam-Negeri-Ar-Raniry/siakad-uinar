import { cn } from "@/lib/utils";
import type { TugasAkhir } from "../utils";

/** Urutan tahap menurut aturan tugas akhir; hanya posisi saat ini yang ditandai. */
export function DaftarTahap({ tahap }: Readonly<{ tahap: TugasAkhir["daftar_tahap"] }>) {
   return (
      <ol className="flex flex-col gap-2 md:flex-row md:flex-wrap">
         {tahap.map((item, index) => (
            <li
               key={item.id}
               aria-current={item.saat_ini ? "step" : undefined}
               className={cn(
                  "text-muted-foreground flex items-center gap-2 rounded-md border px-3 py-2 text-sm",
                  item.saat_ini && "border-primary text-foreground font-medium",
               )}
            >
               <span className="tabular-nums">{index + 1}.</span>
               {item.nama}
            </li>
         ))}
      </ol>
   );
}
