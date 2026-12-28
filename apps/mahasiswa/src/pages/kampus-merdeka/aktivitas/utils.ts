import { aktivitasMbkmFormDefaults, transformAktivitasMbkm, type AktivitasMbkmFormValues } from "@/lib/types/aktivitas_mbkm";
import type { Instansi } from "@/lib/types/instansi";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { Periode } from "@/lib/types/periode";
import type { PosisiPekerjaan } from "@/lib/types/posisi_pekerjaan";
import type { PosisiPekerjaanMitra } from "@/lib/types/posisi_pekerjaan_mitra";
import { omitKeys } from "@/lib/utils";

export const endpoint = "/kampus-merdeka/aktivitas";

/**
 * Field yang diisi server saat pendaftaran (mahasiswa dari sesi login, status awal, dan SK sementara)
 * atau tidak dipakai di form mahasiswa. API menolak field di luar payload pendaftaran.
 */
type ServerManagedFields =
   | "id_riwayat_pendidikan"
   | "id_status_aktivitas_mbkm"
   | "nomor_sk"
   | "tanggal_sk"
   | "file_pendukung"
   | "link_file_pendukung"
   | "create_at"
   | "update_at"
   | "user_modified";

type AppDefaultValues = Omit<AktivitasMbkmFormValues, ServerManagedFields>;

export const defaultValues = omitKeys(aktivitasMbkmFormDefaults, [
   "id_riwayat_pendidikan",
   "id_status_aktivitas_mbkm",
   "nomor_sk",
   "tanggal_sk",
   "file_pendukung",
   "link_file_pendukung",
   "create_at",
   "update_at",
   "user_modified",
]) as AppDefaultValues;

export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformAktivitasMbkm({ ...payload }),
   };
};

export type InstansiOption = Pick<Instansi, "id" | "nama"> & {
   posisi_pekerjaan_mitra: (Pick<PosisiPekerjaanMitra, "id"> & { posisi_pekerjaan: Pick<PosisiPekerjaan, "nama"> })[];
};

export interface ContentOptions {
   periode?: Pick<Periode, "id_periode" | "nama">[];
   jenis_aktivitas_mahasiswa?: Pick<JenisAktivitasMahasiswa, "id" | "nama">[];
   instansi?: InstansiOption[];
}
