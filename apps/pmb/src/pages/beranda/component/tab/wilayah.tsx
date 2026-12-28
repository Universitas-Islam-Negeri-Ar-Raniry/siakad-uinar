import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useSearchParams } from "react-router-dom";
import { useUbahParam } from "../../use-ubah-param";
import type { WilayahData } from "../../types";
import { formatAngka, langkahWarna, provinsiDariUrl, type FilterLingkup } from "../../utils";
import { FIXTURE_WILAYAH } from "../fixture";
import { TabPanel } from "../tab-panel";

/** Teks tile: kontras ≥ 4.5:1 terhadap `--chart-1..5` (hitam 13.8/8.5/5.7, putih 5.4/7.6); warna sama di tema terang dan gelap. */
const TEKS_TILE = ["text-black", "text-black", "text-black", "text-white", "text-white"] as const;

export default function Wilayah({ filter }: Readonly<{ filter: FilterLingkup }>) {
   const [searchParams] = useSearchParams();
   const ubahParam = useUbahParam();
   const provinsi = provinsiDariUrl(searchParams.toString());

   const pilih = (id: string) => ubahParam("provinsi", id === provinsi ? "" : id);

   return (
      <TabPanel tab="wilayah" filter={filter} fixture={FIXTURE_WILAYAH} extraParams={{ id_provinsi: provinsi }}>
         {(data: WilayahData) => {
            const penuh = Math.max(...data.provinsi.map((item) => item.jumlah), 0);
            // Tanpa pilihan, backend memakai provinsi terbanyak (baris pertama).
            const aktif = provinsi || data.provinsi[0]?.id || "";
            const maxKab = Math.max(...(data.kabupaten?.items ?? []).map((item) => item.jumlah), 0);

            return (
               <div className="grid gap-4 lg:grid-cols-2">
                  <Card>
                     <CardHeader>
                        <CardTitle>Pendaftar per provinsi</CardTitle>
                        <CardDescription>Klik provinsi untuk melihat kabupaten/kota.</CardDescription>
                     </CardHeader>
                     <CardContent className="flex flex-col gap-2">
                        {data.provinsi.length === 0 && <p className="text-muted-foreground text-sm">Belum ada data.</p>}
                        <ul className="flex flex-col gap-1">
                           {data.provinsi.map((item) => {
                              const bisaDipilih = item.id !== "";
                              const terpilih = bisaDipilih && item.id === aktif;
                              const isi = (
                                 <>
                                    <span className="truncate text-sm" title={item.label}>
                                       {item.label}
                                    </span>
                                    <span className="text-sm font-medium tabular-nums">{formatAngka(item.jumlah)}</span>
                                    <div className="bg-muted col-span-2 h-2 overflow-hidden rounded-full">
                                       <div
                                          className="h-full rounded-full"
                                          style={{
                                             width: `${penuh > 0 ? (item.jumlah / penuh) * 100 : 0}%`,
                                             backgroundColor: "var(--chart-3)",
                                          }}
                                       />
                                    </div>
                                 </>
                              );
                              return (
                                 <li key={item.id || "lainnya"}>
                                    {bisaDipilih ? (
                                       <button
                                          type="button"
                                          onClick={() => pilih(item.id)}
                                          aria-pressed={terpilih}
                                          className={cn(
                                             "hover:bg-muted focus-visible:ring-ring grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-md border border-transparent px-2 py-1.5 text-left outline-none focus-visible:ring-2",
                                             terpilih && "border-primary bg-muted",
                                          )}
                                       >
                                          {isi}
                                       </button>
                                    ) : (
                                       <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-2 py-1.5">
                                          {isi}
                                       </div>
                                    )}
                                 </li>
                              );
                           })}
                        </ul>
                     </CardContent>
                  </Card>
                  <Card>
                     <CardHeader>
                        <CardTitle className="truncate" title={data.kabupaten?.provinsi}>
                           {data.kabupaten ? `Kabupaten/kota · ${data.kabupaten.provinsi}` : "Kabupaten/kota"}
                        </CardTitle>
                        {provinsi && (
                           <CardDescription>
                              <Button variant="link" className="h-auto p-0" onClick={() => ubahParam("provinsi", "")}>
                                 Semua provinsi
                              </Button>
                           </CardDescription>
                        )}
                     </CardHeader>
                     <CardContent>
                        {data.kabupaten ? (
                           <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                              {data.kabupaten.items.map((item) => {
                                 const langkah = langkahWarna(item.jumlah, maxKab);
                                 return (
                                    <li
                                       key={item.id}
                                       className={cn("flex min-w-0 flex-col gap-0.5 rounded-md p-2.5", TEKS_TILE[langkah - 1])}
                                       style={{ backgroundColor: `var(--chart-${langkah})` }}
                                       title={`${item.label}: ${formatAngka(item.jumlah)}`}
                                    >
                                       <span className="truncate text-xs">{item.label}</span>
                                       <span className="text-lg font-semibold tabular-nums">{formatAngka(item.jumlah)}</span>
                                    </li>
                                 );
                              })}
                           </ul>
                        ) : (
                           <p className="text-muted-foreground text-sm">Belum ada data kabupaten/kota.</p>
                        )}
                     </CardContent>
                  </Card>
               </div>
            );
         }}
      </TabPanel>
   );
}
