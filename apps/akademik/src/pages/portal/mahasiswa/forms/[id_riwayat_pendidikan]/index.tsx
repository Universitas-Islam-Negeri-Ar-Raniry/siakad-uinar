import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { lazy, useCallback, useEffect } from "react";
import { appFormsValues, endpoint, transformPayload, type ContentDetail, type ContentOptions } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { mapRiwayatPendidikanToFormValues } from "@/lib/types/riwayat_pendidikan";
import { mapMahasiswaToFormValues } from "@/lib/types/mahasiswa";
import { Separator } from "@/components/ui/separator";
import { mapAyahToFormValues } from "@/lib/types/ayah";
import { mapIbuToFormValues } from "@/lib/types/ibu";
import { mapWaliToFormValues } from "@/lib/types/wali";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const RiwayatPendidikanForms = lazy(() =>
   import("../components/riwayat-pendidikan").then((module) => ({
      default: module.RiwayatPendidikanForms,
   })),
);
const BiodataForms = lazy(() =>
   import("../components/biodata").then((module) => ({
      default: module.BiodataForms,
   })),
);
const OrtuForms = lazy(() =>
   import("../components/ortu").then((module) => ({
      default: module.OrtuForms,
   })),
);

export default function Index() {
   const { id_riwayat_pendidikan } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<ContentDetail>({
      endpoint,
      id: String(id_riwayat_pendidikan),
   });

   const form = useAppForm({
      defaultValues: appFormsValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: String(id_riwayat_pendidikan),
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;

      form.reset(
         {
            ...appFormsValues,
            riwayat_pendidikan: mapRiwayatPendidikanToFormValues(contentDetail?.riwayat_pendidikan),
            mahasiswa: mapMahasiswaToFormValues(contentDetail?.mahasiswa),
            ayah: mapAyahToFormValues(contentDetail?.ayah),
            ibu: mapIbuToFormValues(contentDetail?.ibu),
            wali: mapWaliToFormValues(contentDetail?.wali),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="portal_mahasiswa_forms">
         <CardForms title="Mahasiswa" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="portal_mahasiswa_forms_riwayat_pendidikan_forms">
               <RiwayatPendidikanForms form={form} contentOptions={contentOptions} disabled={true} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="portal_mahasiswa_forms_biodata_forms">
               <BiodataForms form={form} contentOptions={contentOptions} contentDetail={contentDetail} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="portal_mahasiswa_forms_ortu_forms">
               <OrtuForms form={form} contentOptions={contentOptions} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
