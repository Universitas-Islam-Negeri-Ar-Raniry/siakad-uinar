import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { MonitoringRuang } from "../utils";

export default function Detail({ content }: { content: MonitoringRuang }) {
   const { detail } = content;

   return (
      <Card>
         <CardHeader>
            <CardTitle>Detail Penggunaan Ruang</CardTitle>
            <CardDescription>Rekapitulasi penggunaan ruang kuliah berdasarkan jadwal.</CardDescription>
         </CardHeader>

         <CardContent>
            <div className="overflow-x-auto">
               <table className="w-full text-sm">
                  <thead>
                     <tr className="border-b text-left">
                        <th className="pb-3 font-medium">Ruang</th>
                        <th className="pb-3 font-medium">Gedung</th>
                        <th className="pb-3 text-center font-medium">Kapasitas</th>
                        <th className="pb-3 text-center font-medium">Jadwal</th>
                        <th className="pb-3 text-center font-medium">Jam</th>
                        <th className="pb-3 text-right font-medium">Utilisasi</th>
                     </tr>
                  </thead>

                  <tbody>
                     {(detail ?? []).slice(0, 8).map((item) => (
                        <tr key={item.id} className="border-b last:border-0">
                           <td className="py-3 font-medium">{item.ruang}</td>
                           <td className="py-3 text-muted-foreground">{item.gedung}</td>
                           <td className="py-3 text-center">{item.kapasitas}</td>
                           <td className="py-3 text-center">{item.jadwal}</td>
                           <td className="py-3 text-center">{item.jam}</td>
                           <td className="py-3 text-right font-medium">{item.utilisasi}%</td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </CardContent>
      </Card>
   );
}
