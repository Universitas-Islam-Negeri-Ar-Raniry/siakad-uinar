import { RichText } from "@/components/rich-text";
import { formatTanggal } from "@/lib/tanggal";
import type { ReactNode } from "react";
import type { Rps, TabProps } from "../types";
import { DaftarBaris } from "@/components/daftar-baris";
import { Kosong } from "@/components/kosong";
import { Ringkasan } from "./ringkasan";

function RincianRps({ rps }: { rps: Rps }) {
   const baris: Array<[label: string, isi: ReactNode]> = [
      ["Tanggal Penyusunan", formatTanggal(rps.tanggal_penyusunan)],
      // Versi belum disimpan di SIAKAD, jadi selalu kosong.
      ["Versi RPS", "-"],
      ["Deskripsi Mata Kuliah (IND)", <RichText html={rps.deskripsi} />],
      ["Deskripsi Mata Kuliah (ENG)", <RichText html={rps.deskripsi_en} />],
      ["Tujuan Mata Kuliah", <RichText html={rps.tujuan} />],
      ["Materi Pembelajaran", <RichText html={rps.materi} />],
      ["Pustaka Utama", <RichText html={rps.pustaka_utama} />],
      ["Pustaka Pendukung", <RichText html={rps.pustaka_pendukung} />],
      ["Media Perangkat Lunak", <RichText html={rps.media_perangkat_lunak} />],
      ["Media Perangkat Keras", <RichText html={rps.media_perangkat_keras} />],
      // Belum ada fitur unggah dokumen RPS, jadi selalu kosong.
      ["Dokumen RPS", "-"],
   ];

   return <DaftarBaris baris={baris} />;
}

export function DetailRps({ matakuliah }: TabProps) {
   const { rps, periode } = matakuliah;

   return (
      <div className="space-y-4">
         <Ringkasan matakuliah={matakuliah} />
         {rps ? (
            <RincianRps rps={rps} />
         ) : (
            <Kosong title="Belum ada RPS" description={`RPS mata kuliah ini belum diisi untuk periode ${periode}.`} />
         )}
      </div>
   );
}
