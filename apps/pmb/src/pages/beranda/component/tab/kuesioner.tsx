import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Combobox from "@/components/forms/combobox";
import { useState } from "react";
import type { KuesionerData } from "../../types";
import { formatAngka, persenDari, teksPersen, type FilterLingkup } from "../../utils";
import { FIXTURE_KUESIONER } from "../fixture";
import { TabPanel } from "../tab-panel";
import { BarList } from "../viz/bar-list";

type Soal = KuesionerData["pertanyaan"][number];

const JUMLAH_KUTIPAN = 3;

/** Kutipan: `daftar` bisa kembar antar pendaftar, jadi key memakai urutan kemunculan teks. */
function DaftarKutipan({ daftar, klem }: Readonly<{ daftar: string[]; klem: boolean }>) {
   return (
      <ul className="flex min-w-0 flex-col gap-2">
         {daftar.map((teks, i) => (
            <li
               key={`${teks}#${daftar.slice(0, i).filter((item) => item === teks).length}`}
               className={`bg-muted rounded-md px-3 py-2 text-sm ${klem ? "line-clamp-3 wrap-anywhere" : "wrap-anywhere"}`}
               title={klem ? teks : undefined}
            >
               {teks}
            </li>
         ))}
      </ul>
   );
}

function JawabanTerbuka({ soal }: Readonly<{ soal: Soal }>) {
   if (soal.jumlah_teks === 0) return <p className="text-muted-foreground text-sm">Belum ada jawaban.</p>;

   return (
      <div className="flex min-w-0 flex-col gap-3">
         <DaftarKutipan daftar={soal.jawaban_teks.slice(0, JUMLAH_KUTIPAN)} klem />
         {soal.jumlah_teks > JUMLAH_KUTIPAN && (
            <Sheet>
               <SheetTrigger asChild>
                  <Button variant="link" className="w-fit px-0">
                     Lihat semua {formatAngka(soal.jumlah_teks)}
                  </Button>
               </SheetTrigger>
               <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
                  <SheetHeader>
                     <SheetTitle className="break-words">{soal.pertanyaan}</SheetTitle>
                     <SheetDescription>
                        {soal.jumlah_teks > soal.jawaban_teks.length
                           ? `Menampilkan ${formatAngka(soal.jawaban_teks.length)} jawaban terbaru dari ${formatAngka(soal.jumlah_teks)}`
                           : `${formatAngka(soal.jumlah_teks)} jawaban`}
                     </SheetDescription>
                  </SheetHeader>
                  <div className="px-4 pb-4">
                     <DaftarKutipan daftar={soal.jawaban_teks} klem={false} />
                  </div>
               </SheetContent>
            </Sheet>
         )}
      </div>
   );
}

export default function Kuesioner({ filter }: Readonly<{ filter: FilterLingkup }>) {
   const [dipilih, setDipilih] = useState("");

   return (
      <TabPanel tab="kuesioner" filter={filter} fixture={FIXTURE_KUESIONER}>
         {(data: KuesionerData) => {
            if (data.responden === 0 || data.pertanyaan.length === 0) {
               return (
                  <Empty className="border">
                     <EmptyHeader>
                        <EmptyTitle>Belum ada data</EmptyTitle>
                        <EmptyDescription>Belum ada pendaftar yang mengisi kuesioner pada lingkup yang dipilih.</EmptyDescription>
                     </EmptyHeader>
                  </Empty>
               );
            }
            // Pertanyaan terpilih bisa hilang setelah filter berubah; anggap "semua".
            const aktif = data.pertanyaan.some((soal) => soal.id === dipilih) ? dipilih : "";
            const tampil = aktif ? data.pertanyaan.filter((soal) => soal.id === aktif) : data.pertanyaan;

            return (
               <div className="flex flex-col gap-4">
                  <div className="row items-end gap-y-2">
                     <Combobox
                        col="6"
                        placeholder="Semua pertanyaan"
                        options={data.pertanyaan.map((soal) => ({ value: soal.id, label: soal.pertanyaan }))}
                        value={aktif}
                        onChange={setDipilih}
                     />
                  </div>
                  <p className="text-muted-foreground text-sm">Diisi oleh {formatAngka(data.responden)} pendaftar</p>
                  <div className="grid gap-4 lg:grid-cols-2">
                     {tampil.map((soal) => (
                        <Card key={soal.id} className="min-w-0">
                           <CardHeader>
                              <CardTitle className="text-base break-words">{soal.pertanyaan}</CardTitle>
                              {soal.jenis === "jawaban_ganda" && <CardDescription>Boleh memilih lebih dari satu jawaban.</CardDescription>}
                           </CardHeader>
                           <CardContent>
                              {soal.jenis === "pertanyaan_terbuka" ? (
                                 <JawabanTerbuka soal={soal} />
                              ) : (
                                 <BarList
                                    items={soal.pilihan.map((item) => ({
                                       ...item,
                                       teks: `${formatAngka(item.jumlah)} (${teksPersen(persenDari(item.jumlah, data.responden))})`,
                                    }))}
                                    max={data.responden}
                                 />
                              )}
                           </CardContent>
                        </Card>
                     ))}
                  </div>
               </div>
            );
         }}
      </TabPanel>
   );
}
