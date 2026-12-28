import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonitoringRuang } from "../utils";

export default function Utilisasi({ content }: { content: MonitoringRuang }) {
   const { statusRuang, utilisasiPerHari } = content;

   return (
      <div className="grid gap-6 lg:grid-cols-7">
         <Card className="lg:col-span-4">
            <CardHeader>
               <CardTitle>Utilisasi Ruang</CardTitle>
               <CardDescription>Persentase penggunaan ruang berdasarkan hari</CardDescription>
            </CardHeader>

            <CardContent>
               <div className="space-y-5">
                  {(utilisasiPerHari ?? []).map((item) => (
                     <div key={item.label} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                           <span>{item.label}</span>
                           <span className="font-medium">{item.value}%</span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                           <div className="h-full rounded-full bg-primary" style={{ width: `${item.value}%` }} />
                        </div>
                     </div>
                  ))}
               </div>
            </CardContent>
         </Card>

         {/* Status Ruang */}
         <Card className="lg:col-span-3">
            <CardHeader>
               <CardTitle>Status Ruang</CardTitle>
               <CardDescription>Kondisi penggunaan ruang saat ini</CardDescription>
            </CardHeader>

            <CardContent>
               <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border p-4">
                     <div className="text-sm text-muted-foreground">Digunakan</div>
                     <div className="mt-1 text-2xl font-bold">{statusRuang?.digunakan ?? 0}</div>
                     <div className="mt-1 text-xs text-muted-foreground">{statusRuang?.persentaseDigunakan ?? 0}% dari total ruang</div>
                  </div>

                  <div className="rounded-lg border p-4">
                     <div className="text-sm text-muted-foreground">Kosong</div>
                     <div className="mt-1 text-2xl font-bold">{statusRuang?.kosong ?? 0}</div>
                     <div className="mt-1 text-xs text-muted-foreground">{statusRuang?.persentaseKosong ?? 0}% dari total ruang</div>
                  </div>

                  <div className="rounded-lg border p-4">
                     <div className="text-sm text-muted-foreground">Tidak Aktif</div>
                     <div className="mt-1 text-2xl font-bold">{statusRuang?.tidakAktif ?? 0}</div>
                     <div className="mt-1 text-xs text-muted-foreground">{statusRuang?.persentaseTidakAktif ?? 0}% dari total ruang</div>
                  </div>

                  <div className="rounded-lg border p-4">
                     <div className="text-sm text-muted-foreground">Kapasitas</div>
                     <div className="mt-1 text-2xl font-bold">{(statusRuang?.kapasitas ?? 0).toLocaleString("id-ID")}</div>
                     <div className="mt-1 text-xs text-muted-foreground">Total kapasitas mahasiswa</div>
                  </div>
               </div>
            </CardContent>
         </Card>
      </div>
   );
}
