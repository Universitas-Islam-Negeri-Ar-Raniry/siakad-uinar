import { formatTanggalID } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { CircleCheck, CircleDashed, CircleX } from "lucide-react";
import { tahapanDaftarUlang, type RegistrasiUlangDetail, type Tahap } from "../../../utils";

const IKON: Record<Tahap["status"], { ikon: typeof CircleCheck; kelas: string; teks: string }> = {
   selesai: { ikon: CircleCheck, kelas: "text-primary", teks: "Selesai" },
   menunggu: { ikon: CircleDashed, kelas: "text-muted-foreground", teks: "Belum" },
   batal: { ikon: CircleX, kelas: "text-destructive", teks: "Dibatalkan" },
};

/** Alur daftar ulang dari diterima sampai NIM terbit. */
export default function Tahapan({ detail }: Readonly<{ detail: RegistrasiUlangDetail }>) {
   const tahapan = tahapanDaftarUlang(detail);
   const du = detail.daftar_ulang;
   const batal = detail.pembatalan_nim;

   return (
      <section className="space-y-3 rounded-lg border p-4">
         <h3 className="font-medium">Alur Daftar Ulang</h3>
         <ol className="space-y-4">
            {tahapan.map((t, i) => {
               const { ikon: Ikon, kelas, teks } = IKON[t.status];
               const terakhir = i === tahapan.length - 1;
               return (
                  <li key={t.kunci} className="relative flex gap-3">
                     {terakhir ? null : <span aria-hidden className="absolute top-6 left-2.5 h-[calc(100%-0.5rem)] w-px bg-border" />}
                     <Ikon className={cn("size-5 shrink-0", kelas)} aria-hidden />
                     <div className="min-w-0 space-y-0.5 text-sm">
                        <div className={cn("font-medium", t.status === "batal" && "text-destructive")}>
                           {t.label}
                           <span className="sr-only"> ({teks})</span>
                        </div>
                        {t.waktu ? <div className="text-muted-foreground">{formatTanggalID(t.waktu, "dd MMM yyyy, HH:mm")}</div> : null}
                        {t.kunci === "lunas" && du?.lunas_oleh ? <div className="text-muted-foreground">Oleh {du.lunas_oleh}</div> : null}
                        {t.kunci === "nim" && batal?.dibatalkan_oleh ? <div className="text-muted-foreground">Oleh {batal.dibatalkan_oleh}</div> : null}
                        {t.keterangan ? (
                           <div className={cn("break-words whitespace-pre-wrap", t.kunci === "nim" && t.status === "selesai" && "font-mono tabular-nums")}>
                              {t.keterangan}
                           </div>
                        ) : null}
                     </div>
                  </li>
               );
            })}
         </ol>
      </section>
   );
}
