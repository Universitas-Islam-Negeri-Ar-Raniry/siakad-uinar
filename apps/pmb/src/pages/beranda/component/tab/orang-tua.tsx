import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSearchParams } from "react-router-dom";
import { useUbahParam } from "../../use-ubah-param";
import type { Item, OrangTuaData } from "../../types";
import { DAFTAR_ORTU, formatAngka, ortuDariUrl, persenDari, teksPersen, type FilterLingkup } from "../../utils";
import { FIXTURE_ORANG_TUA } from "../fixture";
import { TabPanel } from "../tab-panel";
import { BarList } from "../viz/bar-list";

/** Tiap baris menampilkan "jumlah (persen dari terisi)". */
const denganPersen = (items: Item[], terisi: number) =>
   items.map((item) => ({ ...item, teks: `${formatAngka(item.jumlah)} (${teksPersen(persenDari(item.jumlah, terisi))})` }));

export default function OrangTua({ filter }: Readonly<{ filter: FilterLingkup }>) {
   const [searchParams] = useSearchParams();
   const ubahParam = useUbahParam();
   const ortu = ortuDariUrl(searchParams.toString());

   return (
      <div className="flex flex-col gap-4">
         <Tabs value={ortu} onValueChange={(value) => ubahParam("ortu", value)}>
            <TabsList>
               {DAFTAR_ORTU.map((item) => (
                  <TabsTrigger key={item.kode} value={item.kode}>
                     {item.label}
                  </TabsTrigger>
               ))}
            </TabsList>
         </Tabs>
         <TabPanel tab="orang-tua" filter={filter} fixture={FIXTURE_ORANG_TUA} extraParams={{ jenis: ortu }}>
            {(data: OrangTuaData) =>
               data.terisi === 0 ? (
                  <Empty className="border">
                     <EmptyHeader>
                        <EmptyTitle>Belum ada data</EmptyTitle>
                        <EmptyDescription>Data {ortu} belum diisi pendaftar pada lingkup yang dipilih.</EmptyDescription>
                     </EmptyHeader>
                  </Empty>
               ) : (
                  <div className="flex flex-col gap-3">
                     <p className="text-muted-foreground text-sm">Diisi oleh {formatAngka(data.terisi)} pendaftar</p>
                     <div className="grid gap-4 lg:grid-cols-3">
                        <Card>
                           <CardHeader>
                              <CardTitle>Pendidikan</CardTitle>
                           </CardHeader>
                           <CardContent>
                              <BarList items={denganPersen(data.pendidikan, data.terisi)} max={data.terisi} />
                           </CardContent>
                        </Card>
                        <Card>
                           <CardHeader>
                              <CardTitle>Pekerjaan</CardTitle>
                           </CardHeader>
                           <CardContent>
                              <BarList items={denganPersen(data.pekerjaan, data.terisi)} max={data.terisi} />
                           </CardContent>
                        </Card>
                        <Card>
                           <CardHeader>
                              <CardTitle>Penghasilan</CardTitle>
                           </CardHeader>
                           <CardContent>
                              <BarList items={denganPersen(data.penghasilan, data.terisi)} max={data.terisi} />
                           </CardContent>
                        </Card>
                     </div>
                  </div>
               )
            }
         </TabPanel>
      </div>
   );
}
