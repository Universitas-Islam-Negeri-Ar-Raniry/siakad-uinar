import {
   aktivitasPrestasiFormDefaults,
   mapAktivitasPrestasiToFormValues,
   transformAktivitasPrestasi,
   type AktivitasPrestasi,
   type AktivitasPrestasiFormValues,
} from "@/lib/types/aktivitas_prestasi";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { JenisDokumenPendukung } from "@/lib/types/jenis_dokumen_pendukung";
import type { KelompokAktivitasMahasiswa } from "@/lib/types/kelompok_aktivitas_mahasiswa";
import type { PeringkatAktivitas } from "@/lib/types/peringkat_aktivitas";
import type { Periode } from "@/lib/types/periode";
import type { TingkatPrestasi } from "@/lib/types/tingkat_prestasi";
import { omitKeys } from "@/lib/utils";

export const endpoint = "/akademik/aktivitas-dan-prestasi";

/** Link dokumen berasal dari server; hanya http(s) yang boleh dijadikan href. */
export const isSafeUrl = (url?: string | null): url is string => {
   if (!url) return false;

   try {
      const { protocol } = new URL(url);
      return protocol === "http:" || protocol === "https:";
   } catch {
      return false;
   }
};

/** Endpoint upload memakai ID aktivitas, sehingga bisa dipanggil setelah data baru tersimpan. */
export const uploadDokumenEndpoint = (id: string) => `${endpoint}/${id}/upload-dokumen`;

/**
 * Field yang diisi server (mahasiswa dari sesi login, tanggal pengajuan, status validasi) atau oleh admin
 * (validator, keterangan, tampil di SKPI). Link dokumen ditentukan server setelah upload.
 */
const serverManagedFields: (keyof AktivitasPrestasiFormValues)[] = [
   "id_riwayat_pendidikan",
   "link_dokumen_pendukung",
   "tanggal_pengajuan",
   "valid",
   "tampil_di_skpi",
   "validator",
   "keterangan",
   "create_at",
   "update_at",
   "user_modified",
];

type ServerManagedFields =
   | "id_riwayat_pendidikan"
   | "link_dokumen_pendukung"
   | "tanggal_pengajuan"
   | "valid"
   | "tampil_di_skpi"
   | "validator"
   | "keterangan"
   | "create_at"
   | "update_at"
   | "user_modified";

/** `nama_dokumen_pendukung` berisi File yang dipilih (create/ganti) atau nama berkas yang sudah ada (edit). */
type AppDefaultValues = Omit<AktivitasPrestasiFormValues, ServerManagedFields>;

export const defaultValues = omitKeys(aktivitasPrestasiFormDefaults, serverManagedFields) as AppDefaultValues;

/** Data detail API ke nilai form edit, tanpa field yang dikelola server. */
export const mapDetailToFormValues = (detail: AktivitasPrestasi): AppDefaultValues =>
   omitKeys(mapAktivitasPrestasiToFormValues(detail), serverManagedFields) as AppDefaultValues;

/** Dokumen dikirim terpisah lewat endpoint upload, jadi tidak ikut payload JSON. */
export const transformPayload = (payload: AppDefaultValues) => {
   return {
      ...transformAktivitasPrestasi({ ...omitKeys(payload, ["nama_dokumen_pendukung"]) }),
   };
};

export type KelompokAktivitasOption = Pick<KelompokAktivitasMahasiswa, "id" | "nama" | "poin"> & {
   jenis_aktivitas_mahasiswa: Pick<JenisAktivitasMahasiswa, "nama">;
};

export interface ContentOptions {
   kelompok_aktivitas_mahasiswa?: KelompokAktivitasOption[];
   tingkat_prestasi?: Pick<TingkatPrestasi, "id" | "nama">[];
   peringkat_aktivitas?: Pick<PeringkatAktivitas, "id" | "nama">[];
   jenis_dokumen_pendukung?: Pick<JenisDokumenPendukung, "id" | "nama">[];
   periode?: Pick<Periode, "id_periode" | "nama">[];
}
