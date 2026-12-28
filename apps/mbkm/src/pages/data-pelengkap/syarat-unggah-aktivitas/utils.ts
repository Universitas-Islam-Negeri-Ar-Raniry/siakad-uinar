import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import {
   syaratUnggahAktivitasFormDefaults,
   transformSyaratUnggahAktivitas,
   type SyaratUnggahAktivitasFormValues,
} from "@/lib/types/syarat_unggah_aktivitas";

export const endpoint = "/data-pelengkap/syarat-unggah-aktivitas";

type AppDefaultValues = SyaratUnggahAktivitasFormValues;

export const defaultValues = {
   ...syaratUnggahAktivitasFormDefaults,
} as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformSyaratUnggahAktivitas({ ...payload }),
   };
};

export interface ContentOptions {
   jenis_aktivitas_mahasiswa?: JenisAktivitasMahasiswa[];
}
