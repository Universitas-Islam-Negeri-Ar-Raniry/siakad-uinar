import type { StatusKrs } from "../../../types/status_krs";
import type { SevimaKelas } from "./kelas-kuliah";
import { petakanStatusSemester, type BarisStatusSemester, type ReferensiStatusSemester, type SevimaPerwalian } from "./status-semester";

export type SevimaKelasPeserta = Pick<SevimaKelas, "id" | "kode_mata_kuliah" | "nama_kelas" | "is_deleted"> & {
   relation?: { peserta?: { nim: string }[] | null } | null;
};

export type SevimaPerwalianKrs = SevimaPerwalian & { nim: string; is_krs_diajukan: string; is_krs_disetujui: string };

/** ID kelas SIAKAD yang diikuti tiap NIM. */
export type PesertaKelas = Map<string, Set<string>>;

export type KrsMahasiswa = { id_riwayat_pendidikan: string; status: StatusKrs; id_kelas_kuliah: string[] };

/** Menambahkan peserta kelas ke `peserta`. Mengembalikan kelas berpeserta yang belum ada di SIAKAD. */
export const kumpulkanPeserta = (data: SevimaKelasPeserta[], kelas: Map<string, string>, peserta: PesertaKelas) => {
   const tidakDikenal: string[] = [];

   for (const item of data) {
      const daftar = item.relation?.peserta ?? [];
      if (item.is_deleted === "1" || daftar.length === 0) continue;

      const idKelas = kelas.get(String(item.id));
      if (!idKelas) {
         tidakDikenal.push(`kelas ${item.kode_mata_kuliah} ${item.nama_kelas} (${item.id})`);
         continue;
      }

      for (const { nim } of daftar) {
         const milikNim = peserta.get(nim.trim());
         if (milikNim) milikNim.add(idKelas);
         else peserta.set(nim.trim(), new Set([idKelas]));
      }
   }

   return tidakDikenal;
};

const statusKrs = ({ is_krs_disetujui, is_krs_diajukan }: SevimaPerwalianKrs): StatusKrs => {
   if (is_krs_disetujui === "1") return "DISETUJUI";
   return is_krs_diajukan === "1" ? "PENGAJUAN" : "DRAFT";
};

/** Menyusun status semester dan KRS tiap NIM. `riwayat` berisi ID riwayat pendidikan menurut NIM. */
export const petakanKrs = (
   daftarNim: string[],
   data: SevimaPerwalianKrs[],
   peserta: PesertaKelas,
   riwayat: Map<string, string>,
   referensi: ReferensiStatusSemester,
) => {
   const perwalian = new Map(data.filter((item) => item.is_deleted !== "1").map((item) => [item.nim.trim(), item]));
   const statusSemester: BarisStatusSemester[] = [];
   const krs: KrsMahasiswa[] = [];
   const tidakDikenal = new Set<string>();

   for (const nim of daftarNim) {
      const id_riwayat_pendidikan = riwayat.get(nim);
      const item = perwalian.get(nim);
      if (!id_riwayat_pendidikan) tidakDikenal.add(`NIM ${nim}`);
      else if (!item) tidakDikenal.add(`perwalian NIM ${nim}`);
      if (!id_riwayat_pendidikan || !item) continue;

      const hasil = petakanStatusSemester(id_riwayat_pendidikan, [item], referensi);
      hasil.tidakDikenal.forEach((kode) => tidakDikenal.add(kode));
      if (hasil.baris.length === 0) continue;

      statusSemester.push(...hasil.baris);
      krs.push({ id_riwayat_pendidikan, status: statusKrs(item), id_kelas_kuliah: [...(peserta.get(nim) ?? [])] });
   }

   return { statusSemester, krs, tidakDikenal: [...tidakDikenal] };
};
