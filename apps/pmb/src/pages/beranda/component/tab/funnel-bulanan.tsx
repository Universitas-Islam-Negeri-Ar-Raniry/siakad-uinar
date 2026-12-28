import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { FunnelBulananData } from "../../types";
import { formatAngka, labelBulan, type FilterLingkup } from "../../utils";
import { FIXTURE_FUNNEL_BULANAN } from "../fixture";
import { TabPanel } from "../tab-panel";
import { Heatmap } from "../viz/heatmap";
import { Histogram } from "../viz/histogram";

const KOLOM = ["Finalisasi", "Terverifikasi", "Diterima", "Lunas"];

export default function FunnelBulanan({ filter }: Readonly<{ filter: FilterLingkup }>) {
   return (
      <TabPanel tab="funnel-bulanan" filter={filter} fixture={FIXTURE_FUNNEL_BULANAN}>
         {(data: FunnelBulananData) => (
            <div className="flex flex-col gap-4">
               <Card>
                  <CardHeader>
                     <CardTitle>Pendaftar per bulan</CardTitle>
                     <CardDescription>Dihitung dari bulan tanggal daftar.</CardDescription>
                  </CardHeader>
                  <CardContent>
                     <Histogram items={data.bulan.map((row) => ({ label: labelBulan(row.bulan), jumlah: row.pendaftar }))} />
                  </CardContent>
               </Card>
               <Card>
                  <CardHeader>
                     <CardTitle>Konversi per bulan daftar</CardTitle>
                     <CardDescription>Persen pendaftar bulan itu yang mencapai tiap tahap.</CardDescription>
                  </CardHeader>
                  <CardContent>
                     <Heatmap
                        cols={KOLOM}
                        rows={data.bulan.map((row) => ({
                           label: `${labelBulan(row.bulan)} · ${formatAngka(row.pendaftar)}`,
                           sel: [row.finalisasi, row.terverifikasi, row.diterima, row.lunas].map((persen) => ({ persen })),
                        }))}
                     />
                  </CardContent>
               </Card>
            </div>
         )}
      </TabPanel>
   );
}
