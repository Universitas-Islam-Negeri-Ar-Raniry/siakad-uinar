import { Separator } from "@/components/ui/separator";
import { withForm } from "@/hooks/form";
import { lazy, type Dispatch, type SetStateAction } from "react";
import { formDefaultValues } from "../../utils";
import type { KurikulumProdi } from "@/lib/types/kurikulum_prodi";
import { BoneSuspense } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

// Lazy components must be declared at module scope: a new lazy() per render
// gives React a new component type every retry, so a Suspense boundary around
// it suspends forever and boneyard never sees the subtree.
const DaftarMatkul = lazy(() => import("./daftar-matkul"));
const FormMatkul = lazy(() => import("./form-matkul"));
const DetailKurikulumMatkul = lazy(() =>
   import("./detail/index").then((module) => ({
      default: module.DetailKurikulumMatkul,
   })),
);

export const DaftarMatakuliah = withForm({
   defaultValues: formDefaultValues("matakuliah-kurikulum"),
   props: {
      openDetail: false as boolean,
      content: {} as KurikulumProdi,
      isEditData: false as boolean,
      setOpenDetail: (() => undefined) as Dispatch<SetStateAction<boolean>>,
      setIDMatakuliahKurikulum: (() => undefined) as Dispatch<SetStateAction<string>>,
      IDMatakuliahKurikulum: "" as string,
   },
   render: function Render({ form, openDetail, content, setOpenDetail, isEditData, IDMatakuliahKurikulum, setIDMatakuliahKurikulum }) {
      return openDetail ? (
         <BoneSuspense className="mt-4" name="perkuliahan_kurikulum_kurikulum_prodi_detail_mata_kuliah_detail_kurikulum_matkul">
            <DetailKurikulumMatkul form={form} IDMatakuliahKurikulum={IDMatakuliahKurikulum} isEditData={isEditData} />
         </BoneSuspense>
      ) : (
         isNotEmpty(content) && (
            <>
               <BoneSuspense name="perkuliahan_kurikulum_kurikulum_prodi_detail_mata_kuliah_form_matkul" className="mt-4">
                  <FormMatkul content={content} />
               </BoneSuspense>
               <Separator className="mt-4" />
               <BoneSuspense className="mt-4" name="data_table">
                  <DaftarMatkul content={content} setOpenDetail={setOpenDetail} setIDMatakuliahKurikulum={setIDMatakuliahKurikulum} />
               </BoneSuspense>
            </>
         )
      );
   },
});
