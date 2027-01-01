import { decode, encode } from "html-entities";
import type { BimbinganTugasAkhir, IsianBimbingan } from "./repository";

export const status_bimbingan = {
   MENUNGGU: "MENUNGGU",
   TOLAK: "TOLAK",
   SETUJU: "SETUJU",
} as const;

export type StatusBimbingan = (typeof status_bimbingan)[keyof typeof status_bimbingan];

type Baris = BimbinganTugasAkhir["konsultasi_bimbingan_ta"][number];

/** TIDAK dengan catatan berarti ditolak, TIDAK tanpa catatan berarti belum diperiksa. */
const bacaStatus = ({ disetujui, catatan }: Baris): StatusBimbingan => {
   if (disetujui === "IYA") return "SETUJU";

   return catatan ? "TOLAK" : "MENUNGGU";
};

export const susunBimbingan = ({ status, dosen_pembimbing_ta, konsultasi_bimbingan_ta }: BimbinganTugasAkhir) => {
   const aktif = status === "AKTIF";

   return {
      aktif,
      pembimbing: dosen_pembimbing_ta,
      bimbingan: konsultasi_bimbingan_ta.map((item) => {
         const statusBimbingan = bacaStatus(item);

         return {
            id: item.id,
            tanggal: new Date(item.tanggal_bimbingan).toISOString().slice(0, 10),
            pembimbing: item.dosen_pembimbing_ta,
            topik: decode(item.topik),
            deskripsi: decode(item.deskripsi ?? ""),
            link_pendukung: decode(item.link_pendukung ?? ""),
            status: statusBimbingan,
            catatan: statusBimbingan === "TOLAK" ? item.catatan : null,
            ada_lampiran: Boolean(item.lampiran_konsultasi_ta?.view_link || item.lampiran_konsultasi_ta?.download_link),
            boleh_ubah: aktif && statusBimbingan !== "SETUJU",
         };
      }),
   };
};

const tanggalSah = (nilai: string) => {
   const tanggal = new Date(`${nilai}T00:00:00.000Z`);

   return /^\d{4}-\d{2}-\d{2}$/.test(nilai) && !Number.isNaN(tanggal.getTime()) && tanggal.toISOString().startsWith(nilai);
};

const tautanSah = (nilai: string) => {
   try {
      return ["http:", "https:"].includes(new URL(nilai).protocol);
   } catch {
      return false;
   }
};

type Hasil = { data: IsianBimbingan; errors?: undefined } | { data?: undefined; errors: Record<string, string> };

/** `hariIni` berformat YYYY-MM-DD dalam WIB. Teks disimpan ter-encode, sama dengan aplikasi akademik. */
export const bacaIsian = (isian: Record<string, string | undefined>, idPembimbing: string[], hariIni: string): Hasil => {
   const tanggal = isian.tanggal_bimbingan?.trim() ?? "";
   const pembimbing = isian.id_dosen_pembimbing_ta?.trim().toLowerCase() ?? "";
   const topik = isian.topik?.trim().replaceAll(/\s+/g, " ") ?? "";
   const deskripsi = isian.deskripsi?.trim() ?? "";
   const tautan = isian.link_pendukung?.trim() ?? "";
   const errors: Record<string, string> = {};

   if (!tanggalSah(tanggal)) errors.tanggal_bimbingan = "Tanggal bimbingan wajib diisi.";
   else if (tanggal > hariIni) errors.tanggal_bimbingan = "Tanggal bimbingan tidak boleh di masa depan.";

   if (!idPembimbing.includes(pembimbing)) errors.id_dosen_pembimbing_ta = "Pilih dosen pembimbing Anda.";

   if (!topik) errors.topik = "Topik wajib diisi.";
   else if (topik.length > 255) errors.topik = "Maksimal 255 karakter.";

   if (deskripsi.length > 5000) errors.deskripsi = "Maksimal 5000 karakter.";

   if (tautan && (tautan.length > 500 || !tautanSah(tautan))) {
      errors.link_pendukung = "Isi tautan lengkap yang diawali http:// atau https://, maksimal 500 karakter.";
   }

   if (Object.keys(errors).length > 0) return { errors };

   return {
      data: {
         tanggal_bimbingan: new Date(`${tanggal}T00:00:00.000Z`),
         id_dosen_pembimbing_ta: pembimbing,
         topik: encode(topik),
         deskripsi: encode(deskripsi) || null,
         link_pendukung: encode(tautan) || null,
      },
   };
};
