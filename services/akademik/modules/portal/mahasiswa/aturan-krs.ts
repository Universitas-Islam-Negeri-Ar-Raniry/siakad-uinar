import type { StatusKrs } from "../../../../types/status_krs";
import { STATUS_BOLEH_KRS } from "../../perkuliahan/administrasi/persetujuan-krs/aturan";

export type RingkasanPengajuanKrs = {
   status: StatusKrs | null;
   periode_aktif: boolean;
   id_status_mahasiswa: string;
   jumlah_kelas: number;
};

/** Alasan kelas pada KRS tidak bisa ditambah atau dihapus, atau null bila bisa. */
export const alasanKelasTidakBisaDiubah = (krs: Pick<RingkasanPengajuanKrs, "status" | "periode_aktif">): string | null => {
   if (!krs.periode_aktif) return "Hanya KRS pada periode aktif yang dapat diubah.";
   if (krs.status === "DISETUJUI") return "KRS sudah disetujui. Buka kembali lewat menu Persetujuan KRS sebelum mengubah kelasnya.";
   if (krs.status !== "DRAFT") return "KRS sedang menunggu persetujuan. Kembalikan lewat menu Persetujuan KRS sebelum mengubah kelasnya.";

   return null;
};

/**
 * Alasan kelas tidak bisa ditambahkan lewat Sunting KRS, atau null bila bisa. Sunting KRS menjadikan KRS disetujui,
 * jadi pada periode aktif KRS yang belum disetujui harus lewat pengisian dan persetujuan. Status null berarti KRS belum ada.
 */
export const alasanTidakBisaDisunting = (krs: Pick<RingkasanPengajuanKrs, "status" | "periode_aktif">): string | null => {
   if (!krs.periode_aktif || krs.status === "DISETUJUI") return null;
   if (krs.status === "PENGAJUAN") return "KRS sedang menunggu persetujuan. Setujui atau kembalikan lewat menu Persetujuan KRS.";

   return "KRS periode aktif belum disetujui. Tambahkan kelas lewat tab Pengisian Kartu Rencana Studi.";
};

/** Alasan KRS tidak bisa diajukan, atau null bila bisa. Sama dengan aturan pengajuan di service mahasiswa. */
export const alasanTidakBisaDiajukan = (krs: RingkasanPengajuanKrs): string | null => {
   if (!krs.periode_aktif) return "KRS ini bukan untuk periode yang sedang aktif.";
   if (krs.status === "DISETUJUI") return "KRS sudah disetujui dan tidak dapat diajukan lagi.";
   if (krs.status !== "DRAFT") return "KRS sudah diajukan dan sedang menunggu persetujuan.";
   if (!STATUS_BOLEH_KRS.includes(krs.id_status_mahasiswa)) return "Status mahasiswa pada periode ini tidak memungkinkan pengisian KRS.";
   if (krs.jumlah_kelas === 0) return "Pilih minimal satu kelas sebelum mengajukan KRS.";

   return null;
};
