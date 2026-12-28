import type { PendaftaranRingkas } from "./types";

export interface LangkahProgres {
   value: "biodata" | "pembayaran" | "berkas" | "keluarga" | "pendidikan" | "pilihan" | "finalisasi";
   label: string;
   selesai: boolean;
}

export function susunProgres(p: PendaftaranRingkas): LangkahProgres[] {
   const { kelengkapan: k } = p;
   const langkah: LangkahProgres[] = [
      { value: "biodata", label: "Biodata dan pas foto", selesai: k.foto },
   ];

   if (p.ada_tagihan_formulir) {
      langkah.push({ value: "pembayaran", label: "Pembayaran formulir", selesai: k.bayar_formulir });
   }

   langkah.push(
      { value: "berkas", label: "Berkas administrasi", selesai: k.berkas_terisi >= k.berkas_wajib },
      { value: "keluarga", label: "Data keluarga", selesai: k.ayah && k.ibu },
      { value: "pendidikan", label: "Data pendidikan", selesai: k.pendidikan },
   );

   if (p.jalur !== "NASIONAL") {
      langkah.push({
         value: "pilihan",
         label: "Pilihan program studi",
         selesai: k.jumlah_pilihan >= p.jumlah_pilihan_wajib,
      });
   }

   langkah.push({ value: "finalisasi", label: "Finalisasi", selesai: p.finalisasi_data === "IYA" });
   return langkah;
}

export function batasFinalisasi(p: PendaftaranRingkas): string {
   const { tanggal_berakhir, tanggal_akhir_finalisasi } = p.periode_pendaftaran;
   return tanggal_akhir_finalisasi > tanggal_berakhir ? tanggal_akhir_finalisasi : tanggal_berakhir;
}
