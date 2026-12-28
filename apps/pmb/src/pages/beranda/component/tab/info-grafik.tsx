import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import type { InfoGrafikAsalData, InfoGrafikData, Item } from "../../types";
import { endpoint, queryLingkup, type FilterLingkup } from "../../utils";
import { FIXTURE_INFO_GRAFIK, FIXTURE_INFO_GRAFIK_ASAL } from "../fixture";
import { FilterAsal } from "../info-grafik/filter-asal";
import { dataGrafik, FILTER_ASAL_AWAL, LABEL_JENIS } from "../info-grafik/susun";
import { TabelProdi } from "../info-grafik/tabel-prodi";
import { TabPanel } from "../tab-panel";
import { BarKelompokHorizontal } from "../viz/bar-kelompok-horizontal";

const SERI: { kunci: "peminat" | "pendaftar" | "lulus"; label: string; warna: string }[] = [
   { kunci: "peminat", label: "Peminat", warna: "var(--kategori-1)" },
   { kunci: "pendaftar", label: "Pendaftar", warna: "var(--kategori-2)" },
   { kunci: "lulus", label: "Lulus", warna: "var(--kategori-3)" },
];

const KETERANGAN = [
   "Peminat dan pendaftar dihitung dari pilihan prodi pertama.",
   "Lulus dihitung dari pendaftar yang diterima di pilihan pertama atau pilihan lainnya.",
   "Mahasiswa periode lalu diambil dari data akademik dan tidak mengikuti filter gelombang/jalur.",
];

type Tampilan = "grafik" | "tabel";
type Opsi = Pick<InfoGrafikAsalData, "opsi_provinsi" | "opsi_kab_kota">;

const OPSI_KOSONG: Opsi = { opsi_provinsi: [], opsi_kab_kota: [] };

const petaAsal = (asal: InfoGrafikAsalData): Map<string, Item[]> => new Map(asal.asal.map((a) => [a.id_prodi, a.items]));

/** Meneruskan opsi filter dari respons asal ke induk, agar dropdown tetap terisi saat panel memuat ulang. */
function SinkronOpsi({ asal, onOpsi }: Readonly<{ asal: InfoGrafikAsalData; onOpsi: (opsi: Opsi) => void }>) {
   useEffect(() => {
      onOpsi({ opsi_provinsi: asal.opsi_provinsi, opsi_kab_kota: asal.opsi_kab_kota });
   }, [asal, onOpsi]);
   return null;
}

type PropsAsal = { data: InfoGrafikData; filter: FilterLingkup; filterAsal: FilterAsal; judulAsal: string; onOpsi: (opsi: Opsi) => void };

/** Tabel dengan kolom asal. Kegagalan memuat asal hanya menampilkan pesan kecil; angka utama tetap tampil. */
function TabelDenganAsal({ data, filter, filterAsal, judulAsal, onOpsi }: Readonly<PropsAsal>) {
   const { content, isLoading, isFetching, error, refetch } = useGetQueryDetail<InfoGrafikAsalData | null>({
      endpoint: `${endpoint}/info-grafik-asal`,
      params: { ...queryLingkup(filter), ...Object.fromEntries(Object.entries(filterAsal).filter(([, value]) => value)) },
      forceEnable: true,
   });
   // Hook mengubah `data: null` menjadi `{}`, jadi tanpa `asal` berarti tidak ada data.
   const asal = content?.asal ? content : null;

   return (
      <>
         {error && (
            <p className="text-muted-foreground flex items-center gap-2 text-sm" role="alert">
               Asal peminat gagal dimuat.
               <Button variant="outline" size="sm" onClick={() => void refetch()}>
                  <RotateCw /> Coba lagi
               </Button>
            </p>
         )}
         {asal && <SinkronOpsi asal={asal} onOpsi={onOpsi} />}
         <Skeleton
            loading={isLoading}
            name="beranda_info-grafik-asal"
            select="viewport"
            fixture={
               <div>
                  <TabelProdi data={data} asal={petaAsal(FIXTURE_INFO_GRAFIK_ASAL)} judulAsal={judulAsal} />
               </div>
            }
         >
            <div className={cn("transition-opacity", isFetching && "opacity-60")} aria-busy={isFetching}>
               <TabelProdi data={data} asal={asal ? petaAsal(asal) : null} judulAsal={judulAsal} />
            </div>
         </Skeleton>
      </>
   );
}

export default function InfoGrafik({ filter }: Readonly<{ filter: FilterLingkup }>) {
   // State di luar TabPanel agar pilihan tetap saat data dimuat ulang (ganti filter).
   const [tampilan, setTampilan] = useState<Tampilan>("grafik");
   const [opsi, setOpsi] = useState<Opsi>(OPSI_KOSONG);
   // Filter asal terikat pada lingkup: berganti lingkup, nilainya kembali ke bawaan (tanpa effect).
   const kunciLingkup = JSON.stringify(queryLingkup(filter));
   const [tersimpan, setTersimpan] = useState({ kunci: kunciLingkup, nilai: FILTER_ASAL_AWAL });
   const filterAsal = tersimpan.kunci === kunciLingkup ? tersimpan.nilai : FILTER_ASAL_AWAL;
   const ubahFilterAsal = (nilai: FilterAsal) => setTersimpan({ kunci: kunciLingkup, nilai });

   return (
      <TabPanel tab="info-grafik" filter={filter} fixture={FIXTURE_INFO_GRAFIK}>
         {(data: InfoGrafikData, sebagaiFixture) => {
            const judulAsal = `${filterAsal.jumlah} ${LABEL_JENIS[filterAsal.jenis]} peminat terbanyak`;
            return (
               <Tabs value={tampilan} onValueChange={(value) => setTampilan(value as Tampilan)}>
                  <TabsList>
                     <TabsTrigger value="grafik">Grafik</TabsTrigger>
                     <TabsTrigger value="tabel">Tabel</TabsTrigger>
                  </TabsList>
                  <TabsContent value="grafik">
                     <Card>
                        <CardHeader>
                           <CardTitle>Peminat, pendaftar & lulus per program studi</CardTitle>
                           <CardDescription>Peminat dan pendaftar dari pilihan prodi pertama; lulus di prodi mana pun.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           <BarKelompokHorizontal
                              data={dataGrafik(data.prodi).map((p) => ({
                                 label: p.nama,
                                 peminat: p.peminat,
                                 pendaftar: p.pendaftar,
                                 lulus: p.lulus,
                              }))}
                              seri={SERI}
                           />
                        </CardContent>
                     </Card>
                  </TabsContent>
                  <TabsContent value="tabel">
                     <Card>
                        <CardHeader>
                           <CardTitle>Rincian per program studi</CardTitle>
                           <CardDescription>
                              <ul className="list-disc space-y-0.5 pl-5">
                                 {KETERANGAN.map((teks) => (
                                    <li key={teks}>{teks}</li>
                                 ))}
                              </ul>
                           </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <FilterAsal nilai={filterAsal} onChange={ubahFilterAsal} opsi={opsi} />
                           {sebagaiFixture ? (
                              <TabelProdi data={data} asal={petaAsal(FIXTURE_INFO_GRAFIK_ASAL)} judulAsal={judulAsal} />
                           ) : (
                              <TabelDenganAsal data={data} filter={filter} filterAsal={filterAsal} judulAsal={judulAsal} onOpsi={setOpsi} />
                           )}
                        </CardContent>
                     </Card>
                  </TabsContent>
               </Tabs>
            );
         }}
      </TabPanel>
   );
}
