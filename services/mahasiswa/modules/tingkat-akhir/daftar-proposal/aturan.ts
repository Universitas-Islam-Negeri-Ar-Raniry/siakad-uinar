import type { StatusProposalTugasAkhir } from "../../../../types/status_proposal_tugas_akhir";

export interface SyaratPengajuan {
   sudah_keluar: boolean;
   punya_tugas_akhir: boolean;
   /** Null bila belum ada proposal. */
   proposal: { status: StatusProposalTugasAkhir | null } | null;
   /** Null bila prodi belum mengatur batasnya untuk periode aktif. */
   minimal_sks_lulus: number | null;
   sks_lulus: number;
}

/** Alasan mahasiswa tidak bisa mengajukan; null bila boleh. */
export const alasanTidakBisaMengajukan = (syarat: SyaratPengajuan): string | null => {
   if (syarat.sudah_keluar) return "Anda sudah tercatat lulus atau keluar.";
   if (syarat.punya_tugas_akhir) return "Anda sudah memiliki tugas akhir.";

   if (syarat.proposal) {
      const { status } = syarat.proposal;

      if (status === "DIAJUKAN") return "Proposal Anda sedang diperiksa oleh program studi.";
      // Revisi diminta oleh program studi, jadi syarat SKS tidak diperiksa ulang.
      if (status === "REVISI") return null;
      if (status !== "DITOLAK") return "Proposal Anda sudah disetujui.";
   }

   if (syarat.minimal_sks_lulus === null) {
      return "Pengajuan proposal untuk program studi Anda pada periode ini belum dibuka.";
   }

   if (syarat.sks_lulus < syarat.minimal_sks_lulus) {
      return `SKS lulus Anda ${syarat.sks_lulus}, sedangkan syarat pengajuan minimal ${syarat.minimal_sks_lulus} SKS.`;
   }

   return null;
};

/** Editor mengirim HTML walau isinya kosong, misalnya "<p>&nbsp;</p>". */
export const teksKosong = (html: string): boolean =>
   html
      .replaceAll(/<[^>]*>/g, "")
      .replaceAll(/&nbsp;|\u00A0/g, " ")
      .trim() === "";
