import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldSeparator } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import type { KuesionerPmb } from "@/lib/types/kuesioner_pmb";
import { BoneSuspense } from "boneyard-js/react";
import { ListChecks } from "lucide-react";
import { lazy } from "react";
import { jawabanDefaultValues } from "../../../utils";
import { FormPilihanJawaban } from "./forms";
import { InformasiPertanyaan } from "./informasi-pertanyaan";

const DaftarPilihanJawaban = lazy(() => import("./daftar"));

/** Isi tab Jawaban: penjelasan untuk pertanyaan terbuka, form tambah/ubah, atau daftar pilihan jawaban. */
const TabJawaban = withForm({
   defaultValues: jawabanDefaultValues,
   props: {
      id_pertanyaan_kuesioner: "" as string,
      content: null as KuesionerPmb | null,
      isPertanyaanTerbuka: false as boolean,
      openForms: false as boolean,
      detailID: "" as string,
      onEdit: (() => undefined) as (id: string) => void,
   },
   render: function Render({ form, id_pertanyaan_kuesioner, content, isPertanyaanTerbuka, openForms, detailID, onEdit }) {
      return (
         <>
            <InformasiPertanyaan content={content} />
            <FieldSeparator className="my-6" />
            {isPertanyaanTerbuka ? (
               <Empty className="w-full border">
                  <EmptyHeader>
                     <EmptyMedia variant="icon">
                        <ListChecks />
                     </EmptyMedia>
                     <EmptyTitle>Tidak memiliki pilihan jawaban</EmptyTitle>
                     <EmptyDescription>
                        Pertanyaan terbuka dijawab bebas oleh pendaftar, sehingga tidak memakai pilihan jawaban.
                     </EmptyDescription>
                  </EmptyHeader>
               </Empty>
            ) : openForms ? (
               <BoneSuspense name="referensi_pelengkap_pertanyaan_kuesioner_detail_jawaban_forms">
                  <FormPilihanJawaban form={form} detailID={detailID} />
               </BoneSuspense>
            ) : (
               <BoneSuspense name="data_table">
                  <DaftarPilihanJawaban id_pertanyaan_kuesioner={id_pertanyaan_kuesioner} onEdit={onEdit} />
               </BoneSuspense>
            )}
         </>
      );
   },
});

export default TabJawaban;
