import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonitoringRuang } from "../utils";

export default function Ruang({ content }: { content: MonitoringRuang }) {
   const { ruangTertinggi } = content;

   return (
      <Card>
         <CardHeader>
            <CardTitle>Ruang dengan Penggunaan Tertinggi</CardTitle>
            <CardDescription>Daftar ruang berdasarkan persentase utilisasi pada periode berjalan.</CardDescription>
         </CardHeader>

         <CardContent>
            <div className="space-y-4">
               {(ruangTertinggi ?? []).map((item) => (
                  <div key={item.id} className="flex items-center gap-4 rounded-lg border p-4">
                     <div className="flex-1">
                        <div className="font-medium">{item.ruang}</div>
                        <div className="text-sm text-muted-foreground">{item.gedung}</div>
                     </div>

                     <div className="hidden text-right sm:block">
                        <div className="text-sm font-medium">{item.jadwal} Jadwal</div>
                        <div className="text-xs text-muted-foreground">{item.jam} jam</div>
                     </div>

                     <div className="w-28">
                        <div className="mb-1 text-right text-sm font-medium">{item.utilisasi}%</div>

                        <div className="h-2 rounded-full bg-muted">
                           <div className="h-full rounded-full bg-primary" style={{ width: `${item.utilisasi}%` }} />
                        </div>
                     </div>
                  </div>
               ))}
            </div>
         </CardContent>
      </Card>
   );
}
