import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import { useFormOptions } from "../component/use-form-options";
import { defaultValues, endpoint, transformPayload } from "../utils";
import { DefaultForms } from "./default-forms";

export default function Index() {
   const { isLoading, optionsPeriodePendaftaran, optionsByPeriode } = useFormOptions();

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(transformPayload(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="pengaturan_jadwal_seleksi_forms">
            <CardForms title="Tambah Jadwal Seleksi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms
                  form={form}
                  isLoadingOptions={isLoading}
                  optionsPeriodePendaftaran={optionsPeriodePendaftaran}
                  optionsByPeriode={optionsByPeriode}
               />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
