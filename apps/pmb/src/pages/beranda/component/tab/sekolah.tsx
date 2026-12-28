import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CalendarCheck, ClipboardCheck, School } from "lucide-react";
import type { SekolahData } from "../../types";
import { formatAngka, teksPersen, type FilterLingkup } from "../../utils";
import { FIXTURE_SEKOLAH } from "../fixture";
import { TabPanel } from "../tab-panel";
import { BarList } from "../viz/bar-list";
import { Donut } from "../viz/donut";
import { StatCard } from "../viz/stat-card";

export default function Sekolah({ filter }: Readonly<{ filter: FilterLingkup }>) {
   return (
      <TabPanel tab="sekolah" filter={filter} fixture={FIXTURE_SEKOLAH}>
         {(data: SekolahData) => (
            <div className="flex flex-col gap-4">
               <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  <StatCard label="Sekolah asal" value={formatAngka(data.jumlah_sekolah)} icon={<School className="size-5" />} />
                  <StatCard
                     label="Lulus tahun ini"
                     value={teksPersen(data.lulus_tahun_ini)}
                     hint="dari pendaftar"
                     icon={<CalendarCheck className="size-5" />}
                  />
                  <StatCard
                     label="Rata-rata nilai"
                     value={data.rata_nilai === null ? "—" : data.rata_nilai.toLocaleString("id-ID")}
                     icon={<ClipboardCheck className="size-5" />}
                  />
                  <Card className="py-4 sm:col-span-3 xl:col-span-1">
                     <CardContent className="px-4">
                        <p className="text-muted-foreground mb-2 truncate text-xs">Jenis sekolah</p>
                        <Donut items={data.jenis_sekolah} />
                     </CardContent>
                  </Card>
               </div>
               <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                     <CardHeader>
                        <CardTitle>10 sekolah teratas</CardTitle>
                     </CardHeader>
                     <CardContent>
                        {data.top_sekolah.length === 0 ? (
                           <p className="text-muted-foreground text-sm">Belum ada data.</p>
                        ) : (
                           <div className="overflow-x-auto">
                              <Table>
                                 <TableHeader>
                                    <TableRow>
                                       <TableHead>Sekolah</TableHead>
                                       <TableHead>Kab/kota</TableHead>
                                       <TableHead className="text-right">Pendaftar</TableHead>
                                       <TableHead className="text-right">Diterima</TableHead>
                                    </TableRow>
                                 </TableHeader>
                                 <TableBody>
                                    {data.top_sekolah.map((row) => (
                                       <TableRow key={`${row.nama}|${row.kab_kota ?? ""}`}>
                                          <TableCell className="max-w-44 truncate" title={row.nama}>
                                             {row.nama}
                                          </TableCell>
                                          <TableCell className="text-muted-foreground max-w-32 truncate" title={row.kab_kota ?? undefined}>
                                             {row.kab_kota ?? "—"}
                                          </TableCell>
                                          <TableCell className="text-right tabular-nums">{formatAngka(row.pendaftar)}</TableCell>
                                          <TableCell className="text-right tabular-nums">{formatAngka(row.diterima)}</TableCell>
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
                        <CardTitle>Jurusan asal</CardTitle>
                     </CardHeader>
                     <CardContent>
                        <BarList items={data.jurusan} />
                     </CardContent>
                  </Card>
               </div>
            </div>
         )}
      </TabPanel>
   );
}
