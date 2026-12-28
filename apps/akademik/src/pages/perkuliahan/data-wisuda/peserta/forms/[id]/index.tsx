import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { mapPesertaWisudaToFormValues, type PesertaWisuda } from "@/lib/types/peserta_wisuda";
import { joinNullable } from "@/lib/utils";

const DefaultForm = lazy(() =>
   import("../component/default-form").then((module) => ({
      default: module.DefaultForm,
   })),
);

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PesertaWisuda>({
      endpoint,
      id,
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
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

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapPesertaWisudaToFormValues(contentDetail),
            angkatan: String(contentDetail?.riwayat_pendidikan?.angkatan),
            program_studi: joinNullable(
               contentDetail?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
               contentDetail?.riwayat_pendidikan?.program_studi?.nama,
            ),
            periode_yudisium: joinNullable(
               contentDetail?.peserta_yudisium?.periode_yudisium?.nama,
               contentDetail?.peserta_yudisium?.periode_yudisium?.periode?.nama,
            ),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_data_wisuda_peserta_forms">
         <CardForms title="Peserta Wisuda" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_data_wisuda_peserta_forms_default_form">
               <DefaultForm
                  form={form}
                  contentOptions={contentOptions}
                  selectedMahasiswa={[
                     {
                        value: String(contentDetail?.id_riwayat_pendidikan),
                        label: joinNullable(
                           contentDetail?.riwayat_pendidikan?.nim,
                           contentDetail?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa,
                        ),
                        riwayat_pendidikan: {
                           angkatan: String(contentDetail?.riwayat_pendidikan?.angkatan),
                           program_studi: {
                              nama: String(contentDetail?.riwayat_pendidikan?.program_studi?.nama),
                              tingkat_pend: { jenjang: String(contentDetail?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang) },
                           },
                        },
                        periode_yudisium: {
                           nama: String(contentDetail?.peserta_yudisium?.periode_yudisium?.nama),
                           periode: {
                              nama: String(contentDetail?.peserta_yudisium?.periode_yudisium?.periode?.nama),
                           },
                        },
                        ipk: String(contentDetail?.ipk),
                        id: String(contentDetail?.id_peserta_yudisium),
                     },
                  ]}
               />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
