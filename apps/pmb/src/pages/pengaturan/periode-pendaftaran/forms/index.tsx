import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import { useNavigate } from "react-router";
import { defaultValues, endpoint, transformPayload } from "../utils";
import { DefaultForms } from "./default-forms";
import { useFormOptions } from "./use-form-options";

export default function Index() {
   const navigate = useNavigate();
   const { options, isLoading: isLoadingOptions } = useFormOptions();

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
      refetchQuery: [[endpoint]],
      redirect: false,
      onSuccessCallback: (response) => {
         const id = response.data?.id;
         navigate(id ? `${endpoint}/detail/${id}` : endpoint);
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions} name="pengaturan_periode_pendaftaran_forms">
            <CardForms title="Periode Pendaftaran" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms form={form} {...options} />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
