import CardForms from "@/components/card-forms";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { createFormData } from "@/hooks/create-formdata";
import { useParams } from "react-router-dom";
import { mapAktivitasPrestasiToFormValues, type AktivitasPrestasi } from "@/lib/types/aktivitas_prestasi";
import { mapPenanggungJawabAktivitasToFormValues } from "@/lib/types/penanggung_jawab_aktivitas";
import { joinNullable } from "@/lib/utils";

const DefaultForms = lazy(() =>
   import("../component/default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);
const PenanggungJawabForms = lazy(() =>
   import("../component/penanggung-jawab").then((module) => ({
      default: module.PenanggungJawabForms,
   })),
);

export default function Index() {
   const { id } = useParams();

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
      uploads: [
         {
            endpoint: `${endpoint}/upload-dokumen`,
            files: (res) => {
               return createFormData({
                  id_aktivitas_prestasi: res?.data?.id,
                  dokumen_pendukung: form.getFieldValue("nama_dokumen_pendukung"),
               });
            },
         },
      ],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<AktivitasPrestasi>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...mapAktivitasPrestasiToFormValues(contentDetail),
            penanggung_jawab_aktivitas:
               contentDetail?.penanggung_jawab_aktivitas?.map((item) => mapPenanggungJawabAktivitasToFormValues(item)) ?? [],
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="kemahasiswaan_aktivitas_aktivitas_dan_prestasi_forms">
         <CardForms title="Aktivitas Dan Prestasi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <BoneSuspense name="kemahasiswaan_aktivitas_aktivitas_dan_prestasi_forms_default_forms">
                  <DefaultForms
                     form={form}
                     contentOptions={contentOptions}
                     selectedMahasiswa={[
                        {
                           value: String(contentDetail?.id_riwayat_pendidikan),
                           label: joinNullable(
                              contentDetail?.riwayat_pendidikan?.nim,
                              contentDetail?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa,
                           ),
                        },
                     ]}
                  />
               </BoneSuspense>
            </FieldSet>
            <FieldSet className="mt-4">
               <BoneSuspense name="kemahasiswaan_aktivitas_aktivitas_dan_prestasi_forms_penanggung_jawab_forms">
                  <FieldLegend>Penanggung Jawab</FieldLegend>
                  <PenanggungJawabForms
                     form={form}
                     selectedPenanggungJawab={
                        contentDetail?.penanggung_jawab_aktivitas?.map((item) => ({
                           value: item.nip,
                           label: joinNullable(item.nip, item.nama),
                           nama: item.nama,
                        })) ?? []
                     }
                  />
               </BoneSuspense>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
