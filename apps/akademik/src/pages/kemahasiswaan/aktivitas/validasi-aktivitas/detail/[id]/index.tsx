import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload, type ContentDetail } from "../../utils";
import { lazy, useCallback } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardForms from "@/components/card-forms";
import { useSubmitData } from "@/hooks/use-submit-data";

const RiwayatPendidikan = lazy(() => import("./component/riwayat-pendidikan"));
const DaftarValidasi = lazy(() =>
   import("./component/daftar-validasi").then((module) => ({
      default: module.DaftarValidasi,
   })),
);

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<ContentDetail>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="kemahasiswaan_aktivitas_validasi_aktivitas_detail">
         <CardForms title="Validasi Aktivitas" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="kemahasiswaan_aktivitas_validasi_aktivitas_detail_riwayat_pendidikan">
               <RiwayatPendidikan content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="data_table">
               <DaftarValidasi form={form} content={content} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
