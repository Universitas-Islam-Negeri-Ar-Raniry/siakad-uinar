import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlayCircle } from "lucide-react";
import type { CalendarStatus } from "../utils";
import type { KalenderAkademik } from "@/lib/types/kalender_akademik";
import { formatTanggalID } from "@/lib/utils";

export default function CurrentAktivity({ data }: { data: Array<KalenderAkademik & { status: CalendarStatus }> }) {
   const currentActivities = data.filter((item) => item.status === "BERLANGSUNG") ?? [];

   return (
      currentActivities.length > 0 && (
         <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20">
            <CardHeader className="pb-3">
               <CardTitle className="flex items-center gap-2 text-base">
                  <span className="flex size-7 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                     <PlayCircle className="size-4" />
                  </span>
                  Kegiatan Sedang Berlangsung
               </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
               {currentActivities.map((item) => (
                  <div key={item.id} className="rounded-lg border bg-background p-4">
                     <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                           <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold">{item.kegiatan_akademik.nama}</h3>
                           </div>
                           {item.keterangan && <p className="mt-1 text-sm text-muted-foreground">{item.keterangan}</p>}
                        </div>
                        <div className="shrink-0 text-sm md:text-right">
                           <p className="font-medium">{formatTanggalID(item.tanggal_mulai)}</p>
                           <p className="text-muted-foreground">s/d {formatTanggalID(item.tanggal_selesai)}</p>
                        </div>
                     </div>
                  </div>
               ))}
            </CardContent>
         </Card>
      )
   );
}
