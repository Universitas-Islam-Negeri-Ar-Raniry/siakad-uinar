import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, GraduationCap, Percent, Star } from "lucide-react";
import type { PerguruanTinggiData } from "../../types";
import { formatAngka, teksPersen, type FilterLingkup } from "../../utils";
import { FIXTURE_PERGURUAN_TINGGI } from "../fixture";
import { TabPanel } from "../tab-panel";
import { BarList } from "../viz/bar-list";
import { Histogram } from "../viz/histogram";
import { StatCard } from "../viz/stat-card";

export default function PerguruanTinggi({ filter }: Readonly<{ filter: FilterLingkup }>) {
   return (
      <TabPanel tab="perguruan-tinggi" filter={filter} fixture={FIXTURE_PERGURUAN_TINGGI}>
         {(data: PerguruanTinggiData) => (
            <div className="flex flex-col gap-4">
               <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <StatCard label="Lulusan perguruan tinggi" value={formatAngka(data.total)} icon={<GraduationCap className="size-5" />} />
                  <StatCard label="Perguruan tinggi asal" value={formatAngka(data.jumlah_pt)} icon={<Building2 className="size-5" />} />
                  <StatCard
                     label="Rata-rata IPK"
                     value={data.rata_ipk === null ? "—" : data.rata_ipk.toLocaleString("id-ID", { minimumFractionDigits: 2 })}
                     icon={<Star className="size-5" />}
                  />
                  <StatCard
                     label="Alumni UIN"
                     value={teksPersen(data.persen_alumni)}
                     hint="dari lulusan perguruan tinggi"
                     icon={<Percent className="size-5" />}
                  />
               </div>
               <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                     <CardHeader>
                        <CardTitle>Perguruan tinggi asal</CardTitle>
                     </CardHeader>
                     <CardContent>
                        <BarList items={data.top_pt} />
                     </CardContent>
                  </Card>
                  <Card>
                     <CardHeader>
                        <CardTitle>Sebaran IPK</CardTitle>
                     </CardHeader>
                     <CardContent>
                        <Histogram items={data.sebaran_ipk} />
                     </CardContent>
                  </Card>
               </div>
            </div>
         )}
      </TabPanel>
   );
}
