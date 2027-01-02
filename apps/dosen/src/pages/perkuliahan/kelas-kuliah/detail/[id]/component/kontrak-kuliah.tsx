import { DaftarBaris } from "@/components/daftar-baris";
import { Kosong } from "@/components/kosong";
import { RichText } from "@/components/rich-text";
import type { Kelas } from "../types";
import { Dokumen } from "./dokumen";
import { Ringkasan } from "./ringkasan";

export function KontrakKuliah({ kelas }: { kelas: Kelas }) {
   const { kontrak_kuliah: kontrak } = kelas;

   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         {kontrak ? (
            <DaftarBaris
               baris={[
                  ["Isi Kontrak Kuliah", <RichText html={kontrak.isi_kontrak} />],
                  ["Dokumen Kontrak Kuliah", <Dokumen dokumen={kontrak.dokumen} />],
               ]}
            />
         ) : (
            <Kosong title="Belum ada kontrak kuliah" description="Kontrak kuliah kelas ini belum diisi." />
         )}
      </div>
   );
}
