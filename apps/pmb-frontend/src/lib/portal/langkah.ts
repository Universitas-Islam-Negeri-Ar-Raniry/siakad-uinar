import type { DetailPendaftaran } from "./types";

export type Langkah = "biodata" | "pembayaran" | "berkas" | "keluarga" | "pendidikan" | "pilihan" | "finalisasi";

const SEMUA: { value: Langkah; label: string }[] = [
   { value: "biodata", label: "Biodata" },
   { value: "pembayaran", label: "Pembayaran" },
   { value: "berkas", label: "Berkas Administrasi" },
   { value: "keluarga", label: "Keluarga" },
   { value: "pendidikan", label: "Pendidikan" },
   { value: "pilihan", label: "Pilihan prodi" },
   { value: "finalisasi", label: "Finalisasi" },
];

/** Langkah wizard menurut jalur: pembayaran hanya bila ada tagihan, pilihan prodi tidak ada untuk jalur nasional. */
export function susunLangkah(d: Pick<DetailPendaftaran, "jalur" | "tagihan_formulir">) {
   return SEMUA.filter((l) => {
      if (l.value === "pembayaran") return d.tagihan_formulir !== null;
      if (l.value === "pilihan") return d.jalur !== "NASIONAL";
      return true;
   });
}

export function selesaiLangkah(d: DetailPendaftaran, langkah: Langkah): boolean {
   const k = d.kelengkapan;
   switch (langkah) {
      case "biodata":
         return k.foto;
      case "pembayaran":
         return k.bayar_formulir;
      case "berkas":
         return k.berkas_terisi >= k.berkas_wajib;
      case "keluarga":
         return k.ayah && k.ibu;
      case "pendidikan":
         return k.pendidikan;
      case "pilihan":
         return k.jumlah_pilihan >= d.jumlah_pilihan_wajib;
      case "finalisasi":
         return d.pendaftar.finalisasi_data === "IYA";
   }
}
