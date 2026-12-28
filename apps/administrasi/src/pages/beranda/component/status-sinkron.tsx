import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import { statusLabel, statusVariant, type SyncJob } from "@/pages/sinkron-data/sync-job";
import { Link } from "react-router-dom";

export type Sinkron = { nama: string; content: Partial<SyncJob>; error: unknown; refetch: () => unknown; satuan?: string };

export default function StatusSinkron({ daftar }: { daftar: Sinkron[] }) {
   return (
      <Card className="h-full">
         <CardHeader>
            <CardTitle>Sinkronisasi data</CardTitle>
            <CardDescription>Proses terakhir</CardDescription>
            <CardAction>
               <Button asChild size="sm" variant="outline">
                  <Link to="/sinkron-data">Buka</Link>
               </Button>
            </CardAction>
         </CardHeader>
         <CardContent>
            {/* Pembungkus bawaan Radix memakai display: table, sehingga pesan panjang bisa melebar keluar card. */}
            <ScrollArea type="auto" className="h-72 *:data-[slot=scroll-area-viewport]:*:block!">
               <ul className="divide-y pr-4">
                  {daftar.map((item) => (
                     <li key={item.nama} className="space-y-2 py-3 first:pt-0 last:pb-0">
                        <BarisSinkron {...item} />
                     </li>
                  ))}
               </ul>
            </ScrollArea>
         </CardContent>
      </Card>
   );
}

function BarisSinkron({ nama, content: job, error, refetch, satuan }: Sinkron) {
   if (error) {
      return (
         <div role="alert" className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-muted-foreground">Status {nama.toLowerCase()} gagal dimuat.</p>
            <Button size="sm" variant="outline" onClick={() => void refetch()}>
               Coba lagi
            </Button>
         </div>
      );
   }

   const status = job.status ?? "idle";
   const totalHalaman = job.total_page ?? 0;
   const persen = totalHalaman > 0 ? Math.min(100, Math.round(((job.done_page ?? 0) / totalHalaman) * 100)) : 0;
   const waktu = job.finished_at ?? job.started_at;

   return (
      <>
         <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">{nama}</span>
            <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
         </div>
         {totalHalaman > 0 && (
            <>
               <div
                  role="progressbar"
                  aria-label={`Progres sinkronisasi ${nama.toLowerCase()}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={persen}
                  className="h-2 overflow-hidden rounded-full bg-muted"
               >
                  <div
                     className={`h-full rounded-full ${status === "failed" ? "bg-destructive" : "bg-primary"}`}
                     style={{ width: `${persen}%` }}
                  />
               </div>
               <p className="text-xs text-muted-foreground">
                  {persen}%, {formatNumber(job.saved_data)} {satuan ?? `dari ${formatNumber(job.total_data)} data tersimpan`}
               </p>
            </>
         )}
         {job.message && <p className="text-xs wrap-break-word">{job.message}</p>}
         {waktu && (
            <p className="text-xs text-muted-foreground">
               {job.finished_at ? "Selesai" : "Mulai"} {formatTanggalID(waktu, "dd MMM yyyy, HH:mm")}
            </p>
         )}
      </>
   );
}
