import type { StatusMkKurikulum } from "@/lib/types/status_mk_kurikulum";

export const endpoint = "/akademik/kurikulum-mahasiswa";

export interface KurikulumMahasiswaRow {
   kode_mk_tempuh: string | null;
   nama_mk_tempuh: string | null;
   sks_mk_tempuh: string | null;
   sem_mk_tempuh: string | null;
   grade_mk_tempuh: string | null;
   is_lulus: "LULUS" | "TIDAK_LULUS" | null;
   keterangan: string | null;
   kode_mk_kurikulum: string;
   nama_mk_kurikulum: string;
   sks_mk_kurikulum: string;
   status_mk_kurikulum: StatusMkKurikulum | "";
   semester: string;
}

export const groupBySemester = (rows: KurikulumMahasiswaRow[]): Array<[string, KurikulumMahasiswaRow[]]> => {
   const grouped = new Map<string, KurikulumMahasiswaRow[]>();

   for (const row of rows) {
      const semester = String(row.semester);
      grouped.set(semester, [...(grouped.get(semester) ?? []), row]);
   }

   return [...grouped.entries()].sort(([a], [b]) => Number(a) - Number(b));
};
