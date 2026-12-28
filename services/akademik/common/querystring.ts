import { StatusValidAktivitas } from "../../types/status_valid_aktivitas";

export type querystring = {
   limit?: number;
   page?: number;
   search?: string;
   id_fakultas?: string | null;
   take?: number;
   skip?: number;
   tanggal?: Date | null;
   id_program_studi?: string | null;
   id_periode?: number | null;
   id_jenis_aktivitas_mahasiswa?: number | null;
   id_kelompok_aktivitas_mahasiswa?: string | null;
   valid?: StatusValidAktivitas;
};
