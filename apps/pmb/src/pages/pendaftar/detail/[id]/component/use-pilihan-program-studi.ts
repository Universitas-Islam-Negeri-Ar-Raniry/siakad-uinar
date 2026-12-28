import { useGetQuery } from "@/hooks/use-get-query";
import type { IyaTidak } from "@/lib/types/iya_tidak";
import type { StatusLulusPendaftar } from "@/lib/types/status_lulus_pendaftar";
import { programStudiEndpoint, type ProgramStudiPendaftaranRow } from "@/pages/pengaturan/periode-pendaftaran/utils";
import { useMemo } from "react";
import { pilihanProgramStudiEndpoint, type JenisProgramPeriodeRingkas } from "../../../utils";

/** Baris pilihan program studi, sesuai `pilihanProdiPendaftarSelectFields` di backend. Kolom Decimal dikirim sebagai string. */
export type PilihanProgramStudiRow = {
   id: string;
   id_pendaftar: string;
   id_periode_pendaftaran: string;
   pilihan_ke: string | number;
   id_program_studi: string;
   nilai: string | number | null;
   rekomendasi: IyaTidak | null;
   cadangan: IyaTidak | null;
   pj_cadangan: IyaTidak | null;
   cadangan_disetujui: IyaTidak | null;
   status_lulus: StatusLulusPendaftar | null;
   program_studi: { id: string; kode: string; nama: string; tingkat_pend: { jenjang: string } | null } | null;
};

export type PilihanProgramStudiFormValues = {
   id_program_studi: string;
};

/** Id elemen `<form>` pilihan program studi; tombol Simpan di header kartu detail men-submit lewat atribut `form`. */
export const PILIHAN_PROGRAM_STUDI_FORM_ID = "pilihan-program-studi-form";

/**
 * Query key yang dimuat ulang setelah tambah/ubah/hapus pilihan program studi: daftar pilihan, ditambah detail tiap
 * pilihan. Key detail diawali URL lengkap `/pilihan-program-studi/:id`, jadi tidak ikut cocok dengan key daftar.
 * Semua id dimasukkan karena hapus menggeser nomor pilihan sesudahnya.
 */
export const pilihanProgramStudiRefetchQuery = (ids: string[]) => [
   [pilihanProgramStudiEndpoint],
   ...ids.map((id) => [`${pilihanProgramStudiEndpoint}/${id}`]),
];

/** Batas atas jumlah pilihan yang dimuat sekaligus; endpoint mewajibkan paginasi. */
const LIMIT_PILIHAN = "100";

/** Label prodi "jenjang - nama", mis. "S1 - Aqidah dan Filsafat Islam". */
export const labelProgramStudi = (programStudi?: { nama: string; tingkat_pend?: { jenjang: string } | null } | null) => {
   if (!programStudi) return "";

   const jenjang = programStudi.tingkat_pend?.jenjang;
   return jenjang ? `${jenjang} - ${programStudi.nama}` : programStudi.nama;
};

/** Batas jumlah pilihan dari jenis program pendaftar; default 1 sama dengan default kolom di database. */
export const batasPilihan = (jenisProgram?: JenisProgramPeriodeRingkas | null) => ({
   maksimal: Number(jenisProgram?.jumlah_pilihan ?? 1),
   wajib: Number(jenisProgram?.jumlah_pilihan_wajib ?? 1),
});

/** Pilihan program studi milik satu pendaftar, urut `pilihan_ke`. */
export function usePilihanProgramStudi(idPendaftar: string) {
   return useGetQuery<PilihanProgramStudiRow>({
      endpoint: pilihanProgramStudiEndpoint,
      params: { id_pendaftar: idPendaftar, limit: LIMIT_PILIHAN, page: "0" },
      usePagination: false,
      enabled: Boolean(idPendaftar),
   });
}

type PendaftarRingkas = { id: string; id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string };

/**
 * Opsi form pilihan program studi: hanya prodi yang dibuka pada periode dan jenis program pendaftar,
 * dikurangi prodi yang sudah dipilih pada pilihan lain. `excludeId`: pilihan yang sedang diubah.
 */
export function usePilihanProgramStudiForm(pendaftar: PendaftarRingkas | undefined, excludeId?: string) {
   const idPeriode = pendaftar?.id_periode_pendaftaran ?? "";
   const idJenisProgram = pendaftar?.id_jenis_program_periode_pendaftaran ?? "";

   const { results: dibuka, isLoading: isLoadingDibuka } = useGetQuery<ProgramStudiPendaftaranRow>({
      endpoint: programStudiEndpoint,
      params: { id_periode_pendaftaran: idPeriode },
      usePagination: false,
      enabled: Boolean(idPeriode),
   });

   // Query sama dengan tabel tab, jadi diambil dari cache.
   const { results: pilihan, isLoading: isLoadingPilihan } = usePilihanProgramStudi(pendaftar?.id ?? "");

   const lainnya = useMemo(() => pilihan.filter((item) => item.id !== excludeId), [pilihan, excludeId]);

   const options = useMemo(() => {
      const dipakai = new Set(lainnya.map((item) => item.id_program_studi));

      return dibuka
         .filter((item) => item.id_jenis_program_periode_pendaftaran === idJenisProgram && !dipakai.has(item.id_program_studi))
         .map((item) => ({
            value: String(item.id_program_studi),
            label: item.program_studi
               ? `${item.program_studi.kode} - ${labelProgramStudi(item.program_studi)}`
               : String(item.id_program_studi),
         }));
   }, [dibuka, lainnya, idJenisProgram]);

   /** Nomor yang akan diberikan server pada form tambah. */
   const pilihanKeBerikutnya = useMemo(() => Math.max(0, ...pilihan.map((item) => Number(item.pilihan_ke) || 0)) + 1, [pilihan]);

   return {
      isLoading: isLoadingDibuka || isLoadingPilihan,
      options,
      pilihanKeBerikutnya,
   };
}
