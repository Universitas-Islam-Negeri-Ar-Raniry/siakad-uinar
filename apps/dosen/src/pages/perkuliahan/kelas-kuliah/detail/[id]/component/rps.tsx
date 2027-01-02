import { DaftarBaris } from "@/components/daftar-baris";
import { Kosong } from "@/components/kosong";
import { RichText } from "@/components/rich-text";
import type { Kelas } from "../types";
import { Dokumen } from "./dokumen";
import { Ringkasan } from "./ringkasan";

export function Rps({ kelas }: { kelas: Kelas }) {
   const { rps } = kelas;

   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         {rps ? (
            <DaftarBaris
               baris={[
                  ["Tujuan Instruksional Umum", <RichText html={rps.tujuan} />],
                  ["Bahan Ajar", <RichText html={rps.materi} />],
                  ["Dokumen RPS", <Dokumen dokumen={rps.dokumen} />],
               ]}
            />
         ) : (
            <Kosong title="Belum ada RPS" description={`RPS mata kuliah ini belum diisi untuk periode ${kelas.periode}.`} />
         )}
      </div>
   );
}
