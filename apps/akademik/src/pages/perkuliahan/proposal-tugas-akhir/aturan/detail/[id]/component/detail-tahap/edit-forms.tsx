import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type ContentOptions } from "../../../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { Separator } from "@/components/ui/separator";
import { useEffect } from "react";
import { mapTahapAturanProposalToFormValues, type TahapAturanProposal } from "@/lib/types/tahap_aturan_proposal";
import { Skeleton } from "boneyard-js/react";

export const FormEditDetailTahap = withForm({
   defaultValues: appFormValues,
   props: {
      IDEdit: "" as string,
      id_aturan_proposal: "" as string,
   },
   render: function Render({ form, IDEdit, id_aturan_proposal }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
         endpoint,
         id: "options-detail-tahap",
      });

      const optionsTahapProposal = useSelectOptions(contentOptions?.tahap_proposal, "id", "nama");
      const optionsUjian = useSelectOptions(
         Object.keys(iya_tidak).map((key) => ({
            value: key,
            label: enumToLabel(key),
         })),
         "value",
         "label",
      );

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<TahapAturanProposal>({
         endpoint: `${endpoint}/detail-tahap`,
         id: IDEdit,
         params: {
            id_aturan_proposal,
         },
      });

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;
         form.reset(
            {
               ...appFormValues,
               ...mapTahapAturanProposalToFormValues(contentDetail),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton
            loading={isLoadingOptions || isLoadingDetail}
            className="mt-4"
            name="perkuliahan_proposal_tugas_akhir_aturan_detail_form_detail_tahap"
         >
            <Separator className="mt-2" />
            <FieldSet className="mt-2">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_tahap_proposal"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsTahapProposal))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="4" error={getFieldError(field)} label="Tahap Proposal" options={optionsTahapProposal} />
                        )}
                     </form.AppField>
                     <form.AppField name="ujian">
                        {(field) => <field.Select col="2" error={getFieldError(field)} label="Ujian" options={optionsUjian} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
