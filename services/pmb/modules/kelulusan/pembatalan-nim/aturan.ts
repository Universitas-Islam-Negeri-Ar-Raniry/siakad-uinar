import type { Prisma } from "../../../../../generated/prisma/client";

export type StatusNim = "AKTIF" | "DIBATALKAN";
export const STATUS_NIM: StatusNim[] = ["AKTIF", "DIBATALKAN"];

export type FilterPembatalan = { id_periode_pendaftaran?: string; id_program_studi?: string; status?: StatusNim | ""; search?: string };

const adalahStatus = (s: string): s is StatusNim => (STATUS_NIM as string[]).includes(s);

/** Query string mengirim "" saat filter belum dipilih. */
export const filterDariQuery = (q: Record<string, string | undefined>): FilterPembatalan => {
   const search = q.search?.trim();
   return {
      ...(q.id_periode_pendaftaran ? { id_periode_pendaftaran: q.id_periode_pendaftaran } : {}),
      ...(q.id_program_studi ? { id_program_studi: q.id_program_studi } : {}),
      ...(q.status && adalahStatus(q.status) ? { status: q.status } : {}),
      ...(search ? { search } : {}),
   };
};

/**
 * Pendaftar yang sudah lunas daftar ulang dan memiliki NIM, termasuk yang NIM-nya sudah dibatalkan. NIM yang dibatalkan
 * dihapus dari daftar ulang dan hanya tersimpan di tabel pembatalan.
 */
export const bangunWherePembatalan = (f: FilterPembatalan): Prisma.pendaftarWhereInput => {
   const where: Prisma.pendaftarWhereInput = {
      ...(f.id_periode_pendaftaran ? { id_periode_pendaftaran: f.id_periode_pendaftaran } : {}),
      daftar_ulang_pendaftar: {
         lunas_pada: { not: null },
         ...(f.id_program_studi ? { program_studi_pendaftaran: { id_program_studi: f.id_program_studi } } : {}),
      },
      AND: [{ OR: [{ daftar_ulang_pendaftar: { nim: { not: null } } }, { pembatalan_nim_pendaftar: { isNot: null } }] }],
   };

   if (f.search) {
      const isi = { contains: f.search, mode: "insensitive" as const };
      where.OR = [
         { nama_mahasiswa: isi },
         { kode_pendaftar: isi },
         { nik: isi },
         { daftar_ulang_pendaftar: { nim: { contains: f.search } } },
         { pembatalan_nim_pendaftar: { is: { nim: { contains: f.search } } } },
      ];
   }

   if (f.status === "AKTIF") where.pembatalan_nim_pendaftar = null;
   else if (f.status === "DIBATALKAN") where.pembatalan_nim_pendaftar = { isNot: null };

   return where;
};

export const URUTAN_PEMBATALAN: Prisma.pendaftarOrderByWithRelationInput[] = [{ nama_mahasiswa: "asc" }, { id: "asc" }];

/** Alasan pembatalan ditolak, atau `null` bila boleh. */
export const alasanTolakPembatalan = (s: { nim: string | null; lunas: boolean; sudahDibatalkan: boolean }): string | null => {
   if (s.sudahDibatalkan) return "NIM sudah dibatalkan.";
   if (!s.nim || !s.lunas) return "Pendaftar belum memiliki NIM.";
   return null;
};

/** Tabel akademik yang merujuk `riwayat_pendidikan`; riwayat yang sudah dipakai tidak boleh dihapus dari PMB. */
export const TABEL_AKADEMIK = {
   krs: "KRS",
   status_semester: "Status semester",
   presensi_mahasiswa: "Presensi",
   pembimbing_akademik: "Pembimbing akademik",
   aktivitas_mbkm: "Aktivitas MBKM",
   aktivitas_prestasi: "Prestasi",
   matakuliah_konversi: "Konversi mata kuliah",
   peserta_kegiatan_pendukung: "Kegiatan pendukung",
   peserta_wisuda: "Wisuda",
   tugas_akhir: "Tugas akhir",
   proposal_tugas_akhir: "Proposal tugas akhir",
   peserta_yudisium: "Yudisium",
   lulus_do: "Lulus/DO",
   transkrip: "Transkrip",
} as const;

export type KunciAkademik = keyof typeof TABEL_AKADEMIK;

export const dataAkademikTerpakai = (hitung: Record<KunciAkademik, number>): string[] =>
   (Object.keys(TABEL_AKADEMIK) as KunciAkademik[]).filter((k) => hitung[k] > 0).map((k) => TABEL_AKADEMIK[k]);

export const pesanDataAkademik = (label: string[]): string =>
   `Mahasiswa sudah memiliki data akademik (${label.join(", ")}). Proses pengunduran diri lewat SIAKAD akademik.`;

/** Dampak ditolak lebih awal agar dialog tidak menjanjikan penghapusan yang pasti ditolak saat dikirim. */
export const alasanTolakDampak = (dataAkademik: string[]): string | null =>
   dataAkademik.length > 0 ? pesanDataAkademik(dataAkademik) : null;

/** Biodata mahasiswa dihapus hanya bila tidak ada riwayat pendidikan lain yang memakainya. */
export const nasibBiodata = (sisaRiwayat: number): "HAPUS" | "PERTAHANKAN" => (sisaRiwayat === 0 ? "HAPUS" : "PERTAHANKAN");

/** Admin mengetik ulang NIM sebagai konfirmasi tindakan yang tidak bisa diurungkan. */
export const cocokKonfirmasi = (input: string, nim: string): boolean => input.trim() === nim;
