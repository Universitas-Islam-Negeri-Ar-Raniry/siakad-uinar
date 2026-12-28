import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { KalenderAkademik } from "@/lib/types/kalender_akademik";
import { getDuration, statusConfig, type CalendarStatus } from "../utils";
import { cn, formatTanggalID } from "@/lib/utils";

export default function Timeline({ total, data }: { total: number; data: Array<KalenderAkademik & { status: CalendarStatus }> }) {
   return (
      <Card>
         <CardHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
               <div>
                  <CardTitle className="text-base">Timeline Kegiatan</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">Urutan kegiatan berdasarkan waktu pelaksanaan.</p>
               </div>
               <Badge variant="outline">{total} kegiatan</Badge>
            </div>
         </CardHeader>
         <CardContent>
            <div className="relative">
               {/* Timeline Line */}
               <div className="absolute bottom-5 left-4.75 top-5 w-px bg-border" />

               <div className="space-y-1">
                  {data.map((item) => {
                     const config = statusConfig[item.status];

                     const Icon = config.icon;

                     return (
                        <div key={item.id} className="group relative flex gap-4 rounded-lg p-3 transition-colors hover:bg-muted/50">
                           {/* Icon */}
                           <div
                              className={cn(
                                 "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-4 border-background",
                                 item.status === "SELESAI" && "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",
                                 item.status === "BERLANGSUNG" && "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
                                 item.status === "AKAN_DATANG" && "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400",
                              )}
                           >
                              <Icon className="size-4" />
                           </div>

                           {/* Content */}
                           <div className="min-w-0 flex-1 pb-5">
                              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                                 <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                       <h3 className="font-semibold">{item.kegiatan_akademik.nama}</h3>
                                       <Badge variant="outline" className={cn("font-normal", config.className)}>
                                          {config.label}
                                       </Badge>
                                    </div>

                                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                                       <span>{formatTanggalID(item.tanggal_mulai)}</span>
                                       <span>—</span>
                                       <span>{formatTanggalID(item.tanggal_selesai)}</span>
                                       <span>•</span>
                                       <span>{getDuration(item.tanggal_mulai, item.tanggal_selesai)} hari</span>
                                    </div>
                                 </div>
                              </div>

                              {item.keterangan && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.keterangan}</p>}
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>
         </CardContent>
      </Card>
   );
}
