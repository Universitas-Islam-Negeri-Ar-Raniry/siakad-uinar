import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Accessibility, CalendarClock, GraduationCap, Venus } from "lucide-react";
import type { MahasiswaData } from "../../types";
import { formatAngka, persenDari, teksPersen, type FilterLingkup } from "../../utils";
import { FIXTURE_MAHASISWA } from "../fixture";
import { TabPanel } from "../tab-panel";
import { BarList } from "../viz/bar-list";
import { StatCard } from "../viz/stat-card";

export default function Mahasiswa({ filter }: Readonly<{ filter: FilterLingkup }>) {
   return (
      <TabPanel tab="mahasiswa" filter={filter} fixture={FIXTURE_MAHASISWA}>
         {(data: MahasiswaData) => (
            <div className="flex flex-col gap-4">
               <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                  <StatCard label="Mahasiswa ber-NIM" value={formatAngka(data.total)} icon={<GraduationCap className="size-5" />} />
                  <StatCard
                     label="Perempuan"
                     value={teksPersen(persenDari(data.perempuan, data.total))}
                     hint={`${formatAngka(data.perempuan)} orang`}
                     icon={<Venus className="size-5" />}
                  />
                  <StatCard
                     label="Rata-rata usia"
                     value={data.rata_usia === null ? "—" : data.rata_usia.toLocaleString("id-ID")}
                     hint="tahun"
                     icon={<CalendarClock className="size-5" />}
                  />
                  <StatCard
                     label="Kebutuhan khusus"
                     value={formatAngka(data.kebutuhan_khusus)}
                     icon={<Accessibility className="size-5" />}
                  />
               </div>
               <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                     <CardHeader>
                        <CardTitle>Mahasiswa per fakultas</CardTitle>
                     </CardHeader>
                     <CardContent>
                        <BarList items={data.per_fakultas} />
                     </CardContent>
                  </Card>
                  <Card>
                     <CardHeader>
                        <CardTitle>NIM terbaru</CardTitle>
                     </CardHeader>
                     <CardContent>
                        {data.nim_terbaru.length === 0 ? (
                           <p className="text-muted-foreground text-sm">Belum ada data.</p>
                        ) : (
                           <div className="overflow-x-auto">
                              <Table>
                                 <TableHeader>
                                    <TableRow>
                                       <TableHead>NIM</TableHead>
                                       <TableHead>Nama</TableHead>
                                       <TableHead>Program studi</TableHead>
                                    </TableRow>
                                 </TableHeader>
                                 <TableBody>
                                    {data.nim_terbaru.map((row) => (
                                       <TableRow key={row.nim}>
                                          <TableCell className="tabular-nums">{row.nim}</TableCell>
                                          <TableCell className="max-w-44 truncate" title={row.nama}>
                                             {row.nama}
                                          </TableCell>
                                          <TableCell className="max-w-44 truncate" title={row.prodi}>
                                             {row.prodi}
                                          </TableCell>
                                       </TableRow>
                                    ))}
                                 </TableBody>
                              </Table>
                           </div>
                        )}
                     </CardContent>
                  </Card>
               </div>
            </div>
         )}
      </TabPanel>
   );
}
