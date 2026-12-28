import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { mapSlotWaktuToFormValues, slotWaktuFormDefaults, type SlotWaktu } from "@/lib/types/slot_waktu";
import { enumToLabel } from "@/lib/utils";
import { jenis_waktu } from "@/lib/types/jenis_waktu";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/slot-waktu";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: slotWaktuFormDefaults,
      onSubmit: ({ value }) => {
         const payload = { ...value };
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content, isLoading } = useGetQueryDetail<SlotWaktu>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapSlotWaktuToFormValues(content));
   }, [content, form]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Slot Waktu" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="waktu"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input autoFocus={true} type="time" col="2" label="Waktu" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="jenis"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Object.keys(jenis_waktu).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Jenis"
                           error={getFieldError(field)}
                           options={Object.keys(jenis_waktu).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
