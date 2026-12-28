import CardDetail from "@/components/card-detail";
import { endpoint, type ContentOptions } from "../utils";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { useAppForm } from "@/hooks/form";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Spinner } from "@/components/ui/spinner";
import { lulusDoFormDefaults, transformLulusDo } from "@/lib/types/lulus_do";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const Forms = lazy(() =>
   import("./forms").then((module) => ({
      default: module.Forms,
   })),
);

export default function Index() {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const form = useAppForm({
      defaultValues: lulusDoFormDefaults,
      onSubmit: ({ value }) => {
         onSubmit(transformLulusDo({ ...value }));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      endpoint,
      form,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_administrasi_mahasiswa_keluar_forms">
         <CardDetail
            title="Mahasiswa Keluar"
            endpoint={endpoint}
            cardAction={
               <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending ? <Spinner /> : <Save />} Simpan
               </Button>
            }
         >
            <BoneSuspense name="perkuliahan_administrasi_mahasiswa_keluar_forms_forms">
               <Forms form={form} contentOptions={contentOptions} />
            </BoneSuspense>
         </CardDetail>
      </Skeleton>
   );
}
