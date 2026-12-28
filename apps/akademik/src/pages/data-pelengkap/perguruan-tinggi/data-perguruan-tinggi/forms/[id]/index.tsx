import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { useParams } from "react-router-dom";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense } from "boneyard-js/react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapPerguruanTinggiToFormValues, type PerguruanTinggi } from "@/lib/types/perguruan_tinggi";
import { createFormData } from "@/hooks/create-formdata";
import { decode } from "html-entities";

const Biodata = lazy(() =>
   import("./component/biodata").then((module) => ({
      default: module.Biodata,
   })),
);
const Pejabat = lazy(() =>
   import("./component/pejabat").then((module) => ({
      default: module.Pejabat,
   })),
);
const Akreditasi = lazy(() =>
   import("./component/akreditasi").then((module) => ({
      default: module.Akreditasi,
   })),
);
const Informasi = lazy(() =>
   import("./component/informasi").then((module) => ({
      default: module.Informasi,
   })),
);
const Kontak = lazy(() =>
   import("./component/kontak").then((module) => ({
      default: module.Kontak,
   })),
);

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PerguruanTinggi>({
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
      refetchQuery: [[`${endpoint}/${id}`]],
      uploads: [
         {
            endpoint: `${endpoint}/upload-sertifikat`,
            files: () => {
               return createFormData({
                  id_perguruan_tinggi: id,
                  sertifikat_akreditasi: form.getFieldValue("sertifikat_akreditasi"),
               });
            },
         },
      ],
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
            ...mapPerguruanTinggiToFormValues(contentDetail),
            visi: decode(contentDetail?.visi),
            misi: decode(contentDetail?.misi),
         },
         { keepDefaultValues: true },
      );
      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <CardForms title="Perguruan Tinggi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <BoneSuspense name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_forms_biodata">
            <Biodata form={form} contentOptions={contentOptions} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_forms_pejabat">
            <Pejabat form={form} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_forms_akreditasi">
            <Akreditasi form={form} contentOptions={contentOptions} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_forms_informasi">
            <Informasi form={form} />
         </BoneSuspense>
         <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_forms_kontak">
            <Kontak form={form} />
         </BoneSuspense>
      </CardForms>
   );
}
