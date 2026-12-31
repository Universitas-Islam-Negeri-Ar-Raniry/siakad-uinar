import type { DosenPembimbingTa } from "@/lib/types/dosen_pembimbing_ta";
import type { DosenPengujiTa } from "@/lib/types/dosen_penguji_ta";
import type { JadwalUjianTa } from "@/lib/types/jadwal_ujian_ta";
import type { Periode } from "@/lib/types/periode";
import type { TugasAkhir as TugasAkhirModel } from "@/lib/types/tugas_akhir";

export const endpoint = "/tingkat-akhir/daftar-tugas-akhir";

export type JadwalSidang = Pick<JadwalUjianTa, "id" | "tanggal_ujian" | "jenis_ruangan"> & {
   tahap: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: string | null;
   url_ujian: string | null;
   mengulang: boolean;
   penguji: Pick<DosenPengujiTa, "id" | "nip" | "nama" | "penguji_ke">[];
};

export type TugasAkhir = Pick<
   TugasAkhirModel,
   | "id"
   | "judul"
   | "judul_en"
   | "topik"
   | "topik_en"
   | "abstrak"
   | "status"
   | "tanggal_pengajuan"
   | "tanggal_mulai"
   | "tanggal_selesai"
   | "nomor_sk"
   | "tanggal_sk"
   | "link_berkas_tugas_akhir"
> & {
   jenis: string;
   tahap: string;
   daftar_tahap: { id: string; nama: string; saat_ini: boolean }[];
   periode_mulai: Pick<Periode, "nama">;
   periode_selesai: Pick<Periode, "nama"> | null;
   pembimbing: Pick<DosenPembimbingTa, "id" | "nip" | "nama" | "pembimbing_ke">[];
   jadwal_sidang: JadwalSidang[];
};

export interface DaftarTugasAkhir {
   tugas_akhir?: TugasAkhir[];
}
