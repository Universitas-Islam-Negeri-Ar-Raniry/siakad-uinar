import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Award, CalendarClock, ClipboardCheck, UserCheck } from "lucide-react";
import type { SeleksiData } from "../../types";
import { formatAngka, persenDari, persenWajar, teksPersen, type FilterLingkup } from "../../utils";
import { FIXTURE_SELEKSI } from "../fixture";
import { TabPanel } from "../tab-panel";
import { Histogram } from "../viz/histogram";
import { StatCard } from "../viz/stat-card";

const teksNilai = (value: number | null) => (value === null ? "—" : value.toLocaleString("id-ID"));

export default function Seleksi({ filter }: Readonly<{ filter: FilterLingkup }>) {
   return (
      <TabPanel tab="seleksi" filter={filter} fixture={FIXTURE_SELEKSI}>
         {(data: SeleksiData) => (
            <div className="flex flex-col gap-4">
               <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <StatCard label="Terjadwal" value={formatAngka(data.terjadwal)} icon={<CalendarClock className="size-5" />} />
                  <StatCard
                     label="Hadir"
                     value={formatAngka(data.hadir)}
                     hint={`${teksPersen(persenWajar(persenDari(data.hadir, data.terjadwal)))} dari terjadwal`}
                     icon={<UserCheck className="size-5" />}
                  />
                  <StatCard label="Sudah dinilai" value={formatAngka(data.sudah_dinilai)} icon={<ClipboardCheck className="size-5" />} />
                  <StatCard
                     label="Diterima"
                     value={formatAngka(data.diterima)}
                     hint={`${teksPersen(persenWajar(persenDari(data.diterima, data.hadir)))} dari hadir`}
                     icon={<Award className="size-5" />}
                  />
               </div>
               <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                     <CardHeader>
                        <CardTitle>Per jenis seleksi</CardTitle>
                     </CardHeader>
                     <CardContent>
                        {data.per_jenis.length === 0 ? (
                           <p className="text-muted-foreground text-sm">Belum ada data.</p>
                        ) : (
                           <div className="overflow-x-auto">
                              <Table>
                                 <TableHeader>
                                    <TableRow>
                                       <TableHead>Seleksi</TableHead>
                                       <TableHead className="text-right">Hadir</TableHead>
                                       <TableHead className="text-right">Rata-rata</TableHead>
                                       <TableHead className="text-right">Min</TableHead>
                                       <TableHead className="text-right">Maks</TableHead>
                                    </TableRow>
                                 </TableHeader>
                                 <TableBody>
                                    {data.per_jenis.map((row) => (
                                       <TableRow key={row.jenis}>
                                          <TableCell className="max-w-44 truncate" title={row.jenis}>
                                             {row.jenis}
                                          </TableCell>
                                          <TableCell className="text-right tabular-nums">{formatAngka(row.hadir)}</TableCell>
                                          <TableCell className="text-right tabular-nums">{teksNilai(row.rata)}</TableCell>
                                          <TableCell className="text-right tabular-nums">{teksNilai(row.min)}</TableCell>
                                          <TableCell className="text-right tabular-nums">{teksNilai(row.maks)}</TableCell>
                                       </TableRow>
                                    ))}
                                 </TableBody>
                              </Table>
                           </div>
                        )}
                     </CardContent>
                  </Card>
                  <Card>
                     <CardHeader>
                        <CardTitle>Sebaran nilai akhir</CardTitle>
                     </CardHeader>
                     <CardContent>
                        <Histogram items={data.sebaran_nilai} />
                     </CardContent>
                  </Card>
               </div>
            </div>
         )}
      </TabPanel>
   );
}
