import type { TahapPenerimaan } from "../utils";

export type Baris = { id: string; nama: string; jumlah: number };

export type KuotaProdi = {
   id: string;
   nama: string;
   /** Null bila belum diatur di jalur mana pun. */
   kuota: number | null;
   daftar_ulang: number;
};

export type DetailPenerimaan = {
   periode: { id_periode: number; nama: string };
   tahap: TahapPenerimaan;
   /** Periode pendaftaran yang sedang aktif, bukan periode pada filter; null bila tidak ada yang aktif. */
   live: (TahapPenerimaan & { periode: string; nim: number; dihubungi: number; terverifikasi: number }) | null;
   kuota: KuotaProdi[];
   jalur: Baris[];
   sistem_kuliah: Baris[];
   /** Dari semua pilihan prodi, bukan hanya pilihan pertama. */
   peminat_prodi: Baris[];
   jenjang: Baris[];
   asal_sekolah: Baris[];
   tanpa_sekolah: number;
   wilayah: Baris[];
   tanpa_wilayah: number;
   /** Pendaftar tanpa tagihan tidak termasuk lunas maupun belum lunas. */
   pembayaran: { lunas: number; belum_lunas: number; tanpa_tagihan: number };
};

export const TAHAP = [
   {
      kunci: "peminat",
      label: "Peminat",
      info: "Calon mahasiswa yang sudah mendaftar, tetapi belum membayar tagihan formulir. Dihitung dari pilihan pertama.",
   },
   {
      kunci: "pendaftar",
      label: "Pendaftar",
      info: "Calon mahasiswa yang sudah mendaftar dan sudah membayar tagihan formulir. Dihitung dari pilihan pertama.",
   },
   { kunci: "diterima", label: "Diterima Prodi", info: "Calon mahasiswa yang diterima prodi dan berhak melakukan daftar ulang." },
   {
      kunci: "daftar_ulang",
      label: "Daftar Ulang",
      info: "Calon mahasiswa yang diterima prodi, sudah membayar kuliah, dan sudah melengkapi persyaratan daftar ulang.",
   },
] as const satisfies { kunci: keyof TahapPenerimaan; label: string; info: string }[];

export const STATUS_KUOTA = [
   { kunci: "belum_ada", label: "Belum ada kuota" },
   { kunci: "memenuhi", label: "Sudah memenuhi kuota" },
   { kunci: "kurang", label: "Belum memenuhi kuota" },
   { kunci: "melebihi", label: "Melebihi kuota" },
] as const;

export type StatusKuota = (typeof STATUS_KUOTA)[number]["kunci"];

export function statusKuota({ kuota, daftar_ulang }: Pick<KuotaProdi, "kuota" | "daftar_ulang">): StatusKuota {
   if (kuota === null) return "belum_ada";
   if (daftar_ulang === kuota) return "memenuhi";
   return daftar_ulang < kuota ? "kurang" : "melebihi";
}

export type Irisan = { id: string; nama: string; jumlah: number; warna: string };

/** Persentase bulat; irisan yang ada isinya tidak ditulis 0% dan yang belum penuh tidak ditulis 100%. */
export function persenBulat(jumlah: number, total: number) {
   if (total === 0 || jumlah === 0) return "0%";
   const persen = Math.round((jumlah / total) * 100);
   if (persen === 0) return "<1%";
   return persen === 100 && jumlah < total ? ">99%" : `${persen}%`;
}

/**
 * Busur donut dalam persen keliling, searah jarum jam dari atas. Diputar supaya tengah irisan terbesar berada di `pusat`,
 * sehingga irisan kecil dan labelnya selalu ada di seberangnya.
 */
export function susunBusur<T extends { jumlah: number }>(irisan: T[], pusat: number) {
   const isi = irisan.filter(({ jumlah }) => jumlah > 0);
   const total = isi.reduce((hasil, { jumlah }) => hasil + jumlah, 0);
   let mulai = 0;
   const busur = isi.map((item) => {
      const panjang = (item.jumlah / total) * 100;
      mulai += panjang;
      return { ...item, mulai: mulai - panjang, panjang };
   });
   const terbesar = busur.reduce<(typeof busur)[number] | null>((lama, item) => (lama && lama.panjang >= item.panjang ? lama : item), null);
   const geser = terbesar ? pusat - (terbesar.mulai + terbesar.panjang / 2) : 0;

   return busur.map((item) => ({ ...item, mulai: (((item.mulai + geser) % 100) + 100) % 100 }));
}
