import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useMemo } from "react";
import { endpoint, labelJenisProgram, labelPeriode, type ContentOptions, type OptionItem } from "../utils";

const toOptions = <T extends { id: string | number; nama: string | null }>(items?: T[]): OptionItem[] =>
   (items ?? []).map((item) => ({ value: String(item.id), label: item.nama ?? String(item.id) }));

/** Opsi filter dan form dari `/form-options`; semua pemakai berbagi query key yang sama, jadi hanya satu request. */
export function useFormOptions() {
   const { content, isLoading } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsPeriodePendaftaran = useMemo<OptionItem[]>(
      () => (content?.periode_pendaftaran ?? []).map((item) => ({ value: item.id, label: labelPeriode(item) || item.id })),
      [content?.periode_pendaftaran],
   );

   // Pendaftar baru hanya bisa dibuat pada periode yang sudah punya format kode pendaftar (prefiks + jumlah digit).
   const optionsPeriodeSiap = useMemo<OptionItem[]>(
      () =>
         (content?.periode_pendaftaran ?? [])
            .filter((item) => item.prefik_kode_pendaftar && Number(item.jumlah_kode_pendaftar) > 0)
            .map((item) => ({ value: item.id, label: labelPeriode(item) || item.id })),
      [content?.periode_pendaftaran],
   );

   /** Jenis program per id periode pendaftaran. */
   const jenisProgramByPeriode = useMemo<Record<string, OptionItem[]>>(
      () =>
         Object.fromEntries(
            (content?.periode_pendaftaran ?? []).map((item) => [
               item.id,
               (item.jenis_program_periode_pendaftaran ?? []).map((jenis) => ({
                  value: jenis.id,
                  label: labelJenisProgram(jenis) || jenis.id,
               })),
            ]),
         ),
      [content?.periode_pendaftaran],
   );

   /** Jenis program (master) dari semua periode, tanpa duplikat; untuk filter tabel. */
   const optionsJenisProgram = useMemo<OptionItem[]>(() => {
      const unik = new Map<string, string>();
      for (const periode of content?.periode_pendaftaran ?? []) {
         for (const jenis of periode.jenis_program_periode_pendaftaran ?? []) {
            if (jenis.jenis_program) unik.set(jenis.jenis_program.id, jenis.jenis_program.nama);
         }
      }
      return [...unik].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, "id"));
   }, [content?.periode_pendaftaran]);

   const optionsAgama = useMemo(() => toOptions(content?.agama), [content?.agama]);
   const optionsNegara = useMemo(() => toOptions(content?.negara), [content?.negara]);
   const optionsJenisTinggal = useMemo(() => toOptions(content?.jenis_tinggal), [content?.jenis_tinggal]);
   const optionsAlatTransportasi = useMemo(() => toOptions(content?.alat_transportasi), [content?.alat_transportasi]);
   const optionsSuku = useMemo(() => toOptions(content?.suku), [content?.suku]);
   const optionsKebutuhanKhusus = useMemo(() => toOptions(content?.kebutuhan_khusus), [content?.kebutuhan_khusus]);
   const optionsJenjangPend = useMemo(() => toOptions(content?.jenjang_pend), [content?.jenjang_pend]);
   const optionsPekerjaan = useMemo(() => toOptions(content?.pekerjaan), [content?.pekerjaan]);
   const optionsPenghasilan = useMemo(() => toOptions(content?.penghasilan), [content?.penghasilan]);
   const optionsJasAlmamater = useMemo<OptionItem[]>(
      () => (content?.jas_almamater ?? []).map((item) => ({ value: String(item.id), label: `${item.kode} - ${item.nama}` })),
      [content?.jas_almamater],
   );

   return {
      isLoading,
      optionsPeriodePendaftaran,
      optionsPeriodeSiap,
      jenisProgramByPeriode,
      optionsJenisProgram,
      formOptions: {
         optionsAgama,
         optionsNegara,
         optionsJenisTinggal,
         optionsAlatTransportasi,
         optionsSuku,
         optionsJasAlmamater,
         optionsKebutuhanKhusus,
      },
      /** Opsi form ayah, ibu, dan wali pendaftar. */
      keluargaOptions: {
         optionsJenjangPend,
         optionsPekerjaan,
         optionsPenghasilan,
         optionsKebutuhanKhusus,
      },
   };
}
