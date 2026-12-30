import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ReactNode } from "react";
import KartuBagian from "../component/kartu-bagian";
import KepalaDetail from "../component/kepala-detail";
import BatangMendatar from "./component/batang-mendatar";
import KartuDaftarUang from "./component/kartu-daftar-uang";
import MetrikUang from "./component/metrik-uang";
import { detailKeuanganContoh } from "./keuangan-contoh";
import { jumlahkan, type DetailKeuangan } from "./utils";

const DATA = detailKeuanganContoh(new Date());

const BIRU = "bg-kategori-1";
const BIRU_MUDA = "bg-blue-100 dark:bg-blue-400/25";
const ORANYE = "bg-kategori-2";

function Bagian({ judul, children }: Readonly<{ judul: string; children: ReactNode }>) {
   return (
      <section className="flex flex-col gap-3 border-t pt-4">
         <h3 className="font-semibold">{judul}</h3>
         {children}
      </section>
   );
}

function Legenda({ items }: Readonly<{ items: { nama: string; warna: string }[] }>) {
   return (
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
         {items.map(({ nama, warna }) => (
            <li key={nama} className="flex items-center gap-2">
               <span className={`size-2.5 rounded-full ${warna}`} aria-hidden="true" />
               {nama}
            </li>
         ))}
      </ul>
   );
}

function Pendapatan({ data, periode }: Readonly<{ data: DetailKeuangan["pendapatan"]; periode: string }>) {
   const pmb = jumlahkan(data.pmb);
   const mahasiswa = jumlahkan(data.mahasiswa);
   const batang = { sebutan: "Pendapatan", warna: BIRU, warnaTarget: BIRU_MUDA };

   return (
      <div className="grid gap-4 xl:grid-cols-3">
         <div className="min-w-0 xl:col-span-2">
            <KartuBagian
               judul="Pendapatan Perguruan Tinggi"
               info="Pembayaran yang sudah diterima pada periode ini dari penerimaan mahasiswa baru dan dari mahasiswa."
               periode={periode}
            >
               <Badge variant="outline">Data contoh</Badge>
               <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <MetrikUang
                     judul="Total Pendapatan"
                     info="Jumlah pendapatan dari PMB dan dari mahasiswa."
                     nilai={pmb + mahasiswa}
                     lalu={data.lalu.pmb + data.lalu.mahasiswa}
                  />
                  <MetrikUang judul="Dari PMB" info="Pembayaran formulir dan ujian calon mahasiswa." nilai={pmb} lalu={data.lalu.pmb} />
                  <MetrikUang
                     judul="Dari Mahasiswa"
                     info="Pembayaran UKT dan tagihan lain oleh mahasiswa."
                     nilai={mahasiswa}
                     lalu={data.lalu.mahasiswa}
                  />
               </div>
               <Bagian judul="Pendapatan dari PMB">
                  <BatangMendatar judul="Pendapatan dari PMB" baris={data.pmb} {...batang} />
               </Bagian>
               <Bagian judul="Pendapatan dari Mahasiswa">
                  <BatangMendatar judul="Pendapatan dari Mahasiswa" baris={data.mahasiswa} {...batang} />
               </Bagian>
               <Legenda
                  items={[
                     { nama: "Target Pendapatan", warna: BIRU_MUDA },
                     { nama: "Pendapatan", warna: BIRU },
                  ]}
               />
            </KartuBagian>
         </div>
         <KartuDaftarUang
            judul="Daftar Jenis Pendapatan"
            info="Pendapatan pada periode ini menurut jenis pembayarannya."
            periode={periode}
            baris={data.jenis}
            total={{ judul: "Total Pendapatan", info: "Jumlah semua jenis pendapatan pada daftar ini." }}
         />
      </div>
   );
}

function Piutang({ data, periode }: Readonly<{ data: DetailKeuangan["piutang"]; periode: string }>) {
   return (
      <div className="grid gap-4 xl:grid-cols-3">
         <div className="min-w-0 xl:col-span-2">
            <KartuBagian judul="Piutang Perguruan Tinggi" info="Tagihan mahasiswa pada periode ini yang belum dibayar." periode={periode}>
               <Badge variant="outline">Data contoh</Badge>
               <MetrikUang
                  judul="Total Piutang"
                  info="Jumlah tagihan yang belum dibayar. Kenaikan ditandai merah karena berarti tunggakan bertambah."
                  nilai={jumlahkan(data.mahasiswa)}
                  lalu={data.lalu}
                  turunBaik
               />
               <Bagian judul="Piutang dari Mahasiswa">
                  <BatangMendatar
                     judul="Piutang dari Mahasiswa"
                     baris={data.mahasiswa}
                     sebutan="Piutang"
                     warna={ORANYE}
                     tinggi="max-h-137"
                  />
               </Bagian>
               <Legenda items={[{ nama: "Piutang Program Studi", warna: ORANYE }]} />
            </KartuBagian>
         </div>
         <KartuDaftarUang
            judul="Daftar Tagihan Piutang"
            info="Tagihan yang belum dibayar pada periode ini menurut jenisnya."
            periode={periode}
            baris={data.tagihan}
            total={{ judul: "Total Piutang", info: "Jumlah semua tagihan pada daftar ini." }}
            warnaNomor="bg-orange-700"
         />
      </div>
   );
}

/** Belum memakai filter periode dan unit karena datanya masih contoh. */
export default function Page() {
   return (
      <Tabs defaultValue="pendapatan" className="gap-4">
         <KepalaDetail judul="Detail Keuangan Akademik">
            <TabsList className="rounded-xl max-sm:w-full">
               <TabsTrigger value="pendapatan" className="rounded-lg aria-selected:shadow-sm sm:min-w-28">
                  Pendapatan
               </TabsTrigger>
               <TabsTrigger value="piutang" className="rounded-lg aria-selected:shadow-sm sm:min-w-28">
                  Piutang
               </TabsTrigger>
            </TabsList>
         </KepalaDetail>
         <p className="text-muted-foreground text-sm">
            Semua angka di halaman ini masih contoh dan tidak mengikuti filter. Data asli tampil setelah sumber tagihan dan pembayaran
            tersedia.
         </p>
         <TabsContent value="pendapatan">
            <Pendapatan data={DATA.pendapatan} periode={DATA.periode} />
         </TabsContent>
         <TabsContent value="piutang">
            <Piutang data={DATA.piutang} periode={DATA.periode} />
         </TabsContent>
      </Tabs>
   );
}
