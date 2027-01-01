import type { StatusKrs } from "../../../../../types/status_krs";

/** Status mahasiswa yang boleh mengisi KRS; sama dengan aturan di pengisian KRS mahasiswa. */
export const STATUS_BOLEH_KRS = ["A", "M"];

export type RingkasanKrs = {
   status: StatusKrs | null;
   periode_aktif: boolean;
   id_status_mahasiswa: string;
   jumlah_kelas: number;
   total_sks: number;
   batas_sks: number;
};

/** Alasan KRS tidak bisa disetujui, atau null bila bisa. */
export const alasanTidakBisaDisetujui = (krs: RingkasanKrs): string | null => {
   if (!krs.periode_aktif) return "KRS ini bukan untuk periode yang sedang aktif.";
   if (krs.status !== "PENGAJUAN") return "KRS tidak sedang menunggu persetujuan.";
   if (!STATUS_BOLEH_KRS.includes(krs.id_status_mahasiswa)) return "Status mahasiswa pada periode ini tidak memungkinkan pengisian KRS.";
   if (krs.jumlah_kelas === 0) return "KRS belum berisi kelas.";
   if (krs.total_sks > krs.batas_sks) return `Total ${krs.total_sks} SKS melebihi batas ${krs.batas_sks} SKS.`;

   return null;
};
