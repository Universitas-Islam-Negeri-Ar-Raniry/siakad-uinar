import type { ApiKlien } from "@/lib/types/api_klien";
import type { Roleakses } from "@/lib/types/roleakses";

export const endpoint = "/beranda";

export type Peringatan = {
   jenis: "TANPA_KEY" | "KEY_LEWAT" | "KEY_SEGERA";
   id_aplikasi: string;
   nama: string;
   awalan: string | null;
   kedaluwarsa_pada: string | null;
};

export type PermintaanHarian = { tanggal: string; berhasil: number; ditolak: number; galat: number };

export type Ringkasan = {
   peringatan: Peringatan[];
   pengguna: { total: number; per_peran: { peran: Roleakses; jumlah: number }[] };
   aplikasi: { total: number; aktif: number };
   permintaan_24_jam: { total: number; ditolak: number; galat: number };
   permintaan_harian: PermintaanHarian[];
   aplikasi_teratas: (Pick<ApiKlien, "id" | "nama"> & { jumlah: number })[];
};

const SATU_HARI_MS = 86_400_000;

const sisaHari = (tanggal: string) => {
   const hari = Math.ceil((new Date(tanggal).getTime() - Date.now()) / SATU_HARI_MS);

   return hari <= 1 ? "kurang dari 1 hari lagi" : `${hari} hari lagi`;
};

export const teksPeringatan = ({ jenis, nama, awalan, kedaluwarsa_pada }: Peringatan) => {
   if (jenis === "TANPA_KEY") return `${nama} tidak punya key yang berlaku, jadi tidak bisa mengakses API`;
   if (jenis === "KEY_LEWAT") return `Key siakad_${awalan} milik ${nama} sudah kedaluwarsa`;

   return `Key siakad_${awalan} milik ${nama} kedaluwarsa ${sisaHari(kedaluwarsa_pada ?? "")}`;
};
