import { CalendarClockIcon, MapPinIcon } from "lucide-react";
import { formatJadwalSeleksi } from "@/lib/domain/format";
import type { TahapanSeleksi } from "@/lib/portal/types";

/** Tahapan seleksi periode pendaftar beserta jadwalnya; tahapan yang belum dijadwalkan tetap ditampilkan. */
export default function JadwalSeleksi({ tahapan }: { tahapan: TahapanSeleksi[] }) {
   return (
      <section aria-labelledby="judul-jadwal-seleksi" className="rounded-2xl border p-4 sm:p-5">
         <h2 id="judul-jadwal-seleksi" className="mb-3 flex items-center gap-2 font-semibold">
            <CalendarClockIcon className="size-4 text-primary" aria-hidden />
            Jadwal seleksi
         </h2>
         {tahapan.length === 0 ? (
            <p className="text-sm text-muted-foreground">Tahapan seleksi belum diumumkan. Pantau halaman ini secara berkala.</p>
         ) : (
            <ol className="space-y-3 text-sm">
               {tahapan.map((t, i) => (
                  <li key={t.id} className="flex gap-3">
                     <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {i + 1}
                     </span>
                     <div className="min-w-0">
                        <p className="font-medium">{t.nama}</p>
                        {t.jadwal ? (
                           <>
                              <p className="text-muted-foreground">{formatJadwalSeleksi(t.jadwal)}</p>
                              {t.jadwal.ruang && (
                                 <p className="flex items-center gap-1 text-muted-foreground">
                                    <MapPinIcon className="size-3.5" aria-hidden /> {t.jadwal.ruang}
                                 </p>
                              )}
                           </>
                        ) : (
                           <p className="text-muted-foreground italic">Jadwal belum ditetapkan</p>
                        )}
                     </div>
                  </li>
               ))}
            </ol>
         )}
      </section>
   );
}
