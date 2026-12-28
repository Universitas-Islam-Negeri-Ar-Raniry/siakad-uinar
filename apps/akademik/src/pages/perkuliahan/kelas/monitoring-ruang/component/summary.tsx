import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonitoringRuang } from "../utils";

export default function Summary({ content }: { content: MonitoringRuang }) {
   const { summary } = content;

   return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
         <Card className="gap-2">
            <CardHeader className="pb-2">
               <CardDescription>Total Ruang</CardDescription>
               <CardTitle className="text-3xl">{summary?.totalRuang ?? 0}</CardTitle>
            </CardHeader>
            <CardContent>
               <p className="text-xs text-muted-foreground">{summary?.totalRuangAktif ?? 0} ruang aktif digunakan</p>
            </CardContent>
         </Card>

         <Card className="gap-2">
            <CardHeader className="pb-2">
               <CardDescription>Utilisasi Ruang</CardDescription>
               <CardTitle className="text-3xl">{summary?.utilisasi ?? 0}%</CardTitle>
            </CardHeader>
            <CardContent>
               {content.periode && summary?.utilisasiDelta !== undefined && summary.utilisasiDelta !== null ? (
                  <p className="text-xs text-muted-foreground">
                     {summary.utilisasiDelta >= 0 ? (
                        <span className="text-emerald-600">+{summary.utilisasiDelta}% dibanding periode sebelumnya</span>
                     ) : (
                        <span className="text-red-600">{summary.utilisasiDelta}% dibanding periode sebelumnya</span>
                     )}
                  </p>
               ) : (
                  <p className="text-xs text-muted-foreground">
                     {content.periode ? "Belum ada periode pembanding" : "Tidak ada periode aktif"}
                  </p>
               )}
            </CardContent>
         </Card>

         <Card className="gap-2">
            <CardHeader className="pb-2">
               <CardDescription>Total Jadwal</CardDescription>
               <CardTitle className="text-3xl">{(summary?.totalJadwal ?? 0).toLocaleString("id-ID")}</CardTitle>
            </CardHeader>
            <CardContent>
               <p className="text-xs text-muted-foreground">
                  Pada periode {content.periode?.nama ? `periode ${content.periode.nama}` : "akademik aktif"}
               </p>
            </CardContent>
         </Card>

         <Card className="gap-2">
            <CardHeader className="pb-2">
               <CardDescription>Jam Penggunaan</CardDescription>
               <CardTitle className="text-3xl">{(summary?.totalJam ?? 0).toLocaleString("id-ID")} Jam</CardTitle>
            </CardHeader>
            <CardContent>
               <p className="text-xs text-muted-foreground">Rata-rata {Math.round(summary?.rataRataJam ?? 0)} jam/ruang</p>
            </CardContent>
         </Card>
      </div>
   );
}
