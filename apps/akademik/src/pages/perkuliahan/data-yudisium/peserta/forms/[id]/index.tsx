import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appFormValues, endpoint } from "../../utils";
import { mapPesertaYudisiumToFormValues, transformPesertaYudisium, type PesertaYudisium } from "@/lib/types/peserta_yudisium";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { lazy, useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("../component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => {
         const payload = transformPesertaYudisium({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PesertaYudisium>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;

      form.reset(
         {
            ...appFormValues,
            ...mapPesertaYudisiumToFormValues({ ...contentDetail }),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingDetail} name="perkuliahan_data_yudisium_peserta_forms">
         <CardForms title="Peserta Yudisium" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <BoneSuspense name="perkuliahan_data_yudisium_peserta_forms_default_forms">
                     <DefaultForms
                        form={form}
                        selectedMahasiswa={[
                           {
                              value: String(contentDetail.id_riwayat_pendidikan),
                              label: joinNullable(
                                 contentDetail?.riwayat_pendidikan?.nim,
                                 contentDetail?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa,
                              ),
                              ipk: String(contentDetail?.ipk),
                           },
                        ]}
                        selectedPeriodeYudisium={[
                           {
                              value: String(contentDetail?.id_periode_yudisium),
                              label: joinNullable(contentDetail?.periode_yudisium?.nama, contentDetail.periode_yudisium?.periode?.nama),
                           },
                        ]}
                     />
                  </BoneSuspense>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
