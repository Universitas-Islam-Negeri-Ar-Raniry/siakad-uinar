import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { JenisPrestasi } from "@/lib/types/jenis_prestasi";
import {
   kelompokAktivitasMahasiswaFormDefaults,
   transformKelompokAktivitasMahasiswa,
   type KelompokAktivitasMahasiswa,
   type KelompokAktivitasMahasiswaFormValues,
} from "@/lib/types/kelompok_aktivitas_mahasiswa";

export const endpoint = "/kemahasiswaan/aktivitas/kelompok-aktivitas";

export interface ContentOptions {
   kelompok_aktivitas_mahasiswa?: KelompokAktivitasMahasiswa[];
   jenis_aktivitas_mahasiswa?: JenisAktivitasMahasiswa[];
   jenis_prestasi?: JenisPrestasi[];
}

type AppDefaultValues = KelompokAktivitasMahasiswaFormValues;

export const defaultValues = {
   ...kelompokAktivitasMahasiswaFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformKelompokAktivitasMahasiswa({ ...payload }),
   };
};
