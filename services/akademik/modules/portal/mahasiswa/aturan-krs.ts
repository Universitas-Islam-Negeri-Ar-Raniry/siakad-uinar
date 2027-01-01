import type { StatusKrs } from "../../../../types/status_krs";
import { STATUS_BOLEH_KRS } from "../../perkuliahan/administrasi/persetujuan-krs/aturan";

export type RingkasanPengajuanKrs = {
   status: StatusKrs | null;
   periode_aktif: boolean;
   id_status_mahasiswa: string;
   jumlah_kelas: number;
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
