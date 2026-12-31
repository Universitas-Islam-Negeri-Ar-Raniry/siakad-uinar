import type { StatusProposalTugasAkhir } from "../../../../../types/status_proposal_tugas_akhir";

type Perubahan = {
   status_lama: StatusProposalTugasAkhir | null;
   status: StatusProposalTugasAkhir;
   catatan: string | null;
   topik: string | null;
   judul: string | null;
   punya_tugas_akhir: boolean;
};

/** Kesalahan per kolom; objek kosong berarti perubahan boleh disimpan. */
export const periksaPerubahan = ({ status_lama, status, catatan, topik, judul, punya_tugas_akhir }: Perubahan): Record<string, string> => {
   const errors: Record<string, string> = {};
   const dikembalikan = status === "REVISI" || status === "DITOLAK";

   if (!topik) errors.topik = "Topik wajib diisi.";
   if (!judul) errors.judul = "Judul wajib diisi.";

   if (status === "DIAJUKAN" && status_lama !== "DIAJUKAN") {
      errors.status = "Proposal yang sudah diputuskan tidak bisa dikembalikan ke Diajukan.";
   }

   if (dikembalikan && status !== status_lama && punya_tugas_akhir) {
      errors.status = "Mahasiswa ini sudah memiliki tugas akhir, jadi statusnya tidak bisa diubah ke Revisi atau Ditolak.";
   }

   if (dikembalikan && !catatan) {
      errors.catatan = "Catatan wajib diisi agar mahasiswa tahu alasannya.";
   }

   return errors;
};
