import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { bidangIlmuFormDefaults, mapBidangIlmuToFormValues, transformBidangIlmu, type BidangIlmu } from "@/lib/types/bidang_ilmu";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/bidang-ilmu";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: bidangIlmuFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformBidangIlmu({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content, isLoading } = useGetQueryDetail<BidangIlmu>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapBidangIlmuToFormValues(content));
   }, [content, form]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Bidang Ilmu" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode Bidang Ilmu" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="10" label="Nama Bidang Ilmu" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
