import DataTableAction from "@/components/data-table-action";
import { RichText, RichTextDwibahasa } from "@/components/rich-text";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Eye } from "lucide-react";
import type { RencanaPembelajaran } from "../types";
import { DaftarBaris } from "@/components/daftar-baris";

/** Tombol aksi yang membuka isi lengkap satu sesi, termasuk yang tidak muat di tabel. */
export function RincianSesi({ sesi }: { sesi: RencanaPembelajaran }) {
   return (
      <Dialog>
         <DataTableAction
            useEdit={false}
            useDelete={false}
            customDetailButton={
               <DialogTrigger asChild>
                  <Button className="h-6" variant="outline" title="Lihat rincian" aria-label={`Lihat rincian sesi ${sesi.sesi}`}>
                     <Eye />
                  </Button>
               </DialogTrigger>
            }
         />
         <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
               <DialogTitle>Sesi {sesi.sesi}</DialogTitle>
               <DialogDescription>Jenis pertemuan: {sesi.jenis_pertemuan}</DialogDescription>
            </DialogHeader>
            <DaftarBaris
               baris={[
                  [
                     "CPMK",
                     sesi.cpmk.length > 0 ? (
                        <ul className="space-y-2">
                           {sesi.cpmk.map(({ id, kode, deskripsi }) => (
                              <li key={id}>
                                 <div className="font-semibold">{kode}</div>
                                 <RichText html={deskripsi} />
                              </li>
                           ))}
                        </ul>
                     ) : (
                        "-"
                     ),
                  ],
                  ["Materi Perkuliahan", <RichTextDwibahasa id={sesi.materi} en={sesi.materi_en} />],
                  ["Indikator Penilaian", <RichText html={sesi.indikator_penilaian} />],
                  ["Kriteria Penilaian", <RichText html={sesi.kriteria_penilaian} />],
                  ["Metode Pembelajaran Luring", <RichText html={sesi.metode_pembelajaran_luring} />],
                  ["Metode Pembelajaran Daring", <RichText html={sesi.metode_pembelajaran_daring} />],
               ]}
            />
         </DialogContent>
      </Dialog>
   );
}
