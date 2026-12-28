import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { transformPresensiMahasiswa, type PresensiMahasiswaFormValues } from "@/lib/types/presensi_mahasiswa";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { StatusHadir } from "@/lib/types/status_hadir";
import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/perkuliahan/kelas/jadwal-dan-presensi";

export type KelasKuliahJadwalRow = KelasKuliahJadwal & {
   mahasiswa_hadir: number;
   peserta_kelas: number;
   dosen_pengajar: number;
};

export const defaultParams = {
   search: "",
   id_program_studi: "",
   tanggal: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   params: Params;
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
   setParams: Dispatch<SetStateAction<Params>>;
}

export interface ContentOptions {
   program_studi?: ProgramStudi[];
}

export type PresensiMahasiswaForm = PresensiMahasiswaFormValues & {
   nim: string;
   nama_mahasiswa: string;
   angkatan: string;
};

type AppDefaultValues = {
   id_kelas_kuliah_jadwal: string;
   presensi_mahasiswa: PresensiMahasiswaForm[];
};

export const defaultValues = {
   id_kelas_kuliah_jadwal: "",
   presensi_mahasiswa: [],
} as AppDefaultValues;

export const transformPayload = (openFormPresensiMahasiswa: boolean, payload: AppDefaultValues) => {
   if (openFormPresensiMahasiswa) {
      return {
         id_kelas_kuliah_jadwal: payload.id_kelas_kuliah_jadwal,
         presensi_mahasiswa: payload.presensi_mahasiswa?.map((item) => transformPresensiMahasiswa({ ...item })) ?? [],
      };
   }
};

export interface ContentOptions {
   status_hadir?: StatusHadir[];
}
