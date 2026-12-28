import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { useMemo } from "react";
import { endpoint, type ContentOptions } from "../utils";

/** Mengambil `/form-options` sekali dan mengubahnya menjadi opsi Combobox untuk form tambah & edit. */
export function useFormOptions() {
   const { content, isLoading } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const tingkatPend = useMemo(
      () =>
         content?.tingkat_pend?.map((item) => ({
            ...item,
            label: joinNullable(item.jenjang, item.keterangan),
         })),
      [content?.tingkat_pend],
   );

   const optionsPeriode = useSelectOptions(content?.periode, "id_periode", "nama");
   const optionsGelombang = useSelectOptions(content?.gelombang, "id", "nama");
   const optionsJalurPendaftaran = useSelectOptions(content?.jalur_pendaftaran, "id", "nama");
   const optionsSistemKuliah = useSelectOptions(content?.sistem_kuliah, "id", "nama");
   const optionsTingkatPend = useSelectOptions(tingkatPend, "id", "label");
   const jenisProgram = useMemo(() => content?.jenis_program ?? [], [content?.jenis_program]);
   const programStudi = useMemo(() => content?.program_studi ?? [], [content?.program_studi]);
   const jenisSeleksi = useMemo(() => content?.jenis_seleksi ?? [], [content?.jenis_seleksi]);
   const ruangKuliah = useMemo(() => content?.ruang_kuliah ?? [], [content?.ruang_kuliah]);
   const komposisiSeleksi = useMemo(() => content?.komposisi_seleksi ?? [], [content?.komposisi_seleksi]);
   const syaratSeleksi = useMemo(() => content?.syarat_seleksi ?? [], [content?.syarat_seleksi]);
   const jenisSyaratSeleksi = useMemo(() => content?.jenis_syarat_seleksi ?? [], [content?.jenis_syarat_seleksi]);
   const kuesionerPmb = useMemo(() => content?.kuesioner_pmb ?? [], [content?.kuesioner_pmb]);

   return {
      isLoading,
      options: {
         optionsPeriode,
         optionsGelombang,
         optionsJalurPendaftaran,
         optionsSistemKuliah,
         optionsTingkatPend,
         jenisProgram,
         programStudi,
         jenisSeleksi,
         ruangKuliah,
         komposisiSeleksi,
         syaratSeleksi,
         jenisSyaratSeleksi,
         kuesionerPmb,
      },
   };
}
