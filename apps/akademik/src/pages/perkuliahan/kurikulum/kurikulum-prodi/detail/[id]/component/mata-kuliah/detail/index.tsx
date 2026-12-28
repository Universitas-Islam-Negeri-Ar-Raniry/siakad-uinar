import { withForm } from "@/hooks/form";
import { endpoint, formDefaultValues, type MatakuliahKurikulumDetail } from "../../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { lazy } from "react";
import { DetailItem, DetailList } from "@/lib/detail";
import { enumToLabel, isNotEmpty, joinNullable } from "@/lib/utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

// Declared at module scope: a lazy() created during render is a new component
// type on every retry, so its Suspense boundary never resolves.
const DaftarPrasyarat = lazy(() => import("./daftar-prasyarat"));
const DaftarKonsentrasi = lazy(() => import("./daftar-konsentrasi"));
const FormEdit = lazy(() =>
   import("./form-edit").then((module) => ({
      default: module.FormEdit,
   })),
);

export const DetailKurikulumMatkul = withForm({
   defaultValues: formDefaultValues("matakuliah-kurikulum"),
   props: {
      IDMatakuliahKurikulum: "" as string,
      isEditData: false as boolean,
   },
   render: function Render({ form, IDMatakuliahKurikulum, isEditData }) {
      const { content, isLoading } = useGetQueryDetail<MatakuliahKurikulumDetail>({
         endpoint: `${endpoint}/matakuliah-kurikulum`,
         id: IDMatakuliahKurikulum,
      });

      return (
         <Skeleton
            loading={isLoading}
            className="mt-4"
            name="perkuliahan_kurikulum_kurikulum_prodi_detail_mata_kuliah_detail_kurikulum_matkul"
         >
            {isNotEmpty(content) && (
               <FieldSet className="mt-4">
                  <FieldGroup className="gap-3">
                     {isEditData ? (
                        <BoneSuspense name="perkuliahan_kurikulum_kurikulum_prodi_detail_mata_kuliah_detail_form_edit">
                           <FormEdit form={form} content={content} />
                        </BoneSuspense>
                     ) : (
                        <>
                           <div className="row">
                              <DetailList col="12">
                                 <DetailItem label="Semester" value={content?.semester} />
                                 <DetailItem
                                    label="Mata Kuliah"
                                    value={joinNullable(content?.matakuliah?.kode, content?.matakuliah?.nama)}
                                 />
                                 <DetailItem label="SKS" value={content?.matakuliah?.sks} />
                                 <DetailItem label="Nilai Minimum" value={content?.skala_nilai?.grade} />
                                 <DetailItem label="Mata Kuliah Paket" value={enumToLabel(content?.is_paket)} />
                                 <DetailItem label="Topik" value={content?.topik} />
                                 <DetailItem label="Kompetensi Dasar" value={content?.kompetensi_dasar} />
                              </DetailList>
                           </div>
                           <BoneSuspense name="data_table">
                              <DaftarPrasyarat content={content} />
                           </BoneSuspense>
                           <BoneSuspense name="data_table">
                              <DaftarKonsentrasi content={content} />
                           </BoneSuspense>
                        </>
                     )}
                  </FieldGroup>
               </FieldSet>
            )}
         </Skeleton>
      );
   },
});
