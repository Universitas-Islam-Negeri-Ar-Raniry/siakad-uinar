import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { proposalTugasAkhirFormDefaults, transformProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { endpoint } from "../utils";
import CardDetail from "@/components/card-detail";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { BoneSuspense } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("./default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const form = useAppForm({
      defaultValues: proposalTugasAkhirFormDefaults,
      onSubmit: ({ value }) => {
         onSubmit(transformProposalTugasAkhir({ ...value }));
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
      <CardDetail
         title="Proposal Tugas Akhir"
         endpoint={endpoint}
         cardAction={
            <Button onClick={handleSubmit} disabled={isPending}>
               {isPending ? <Spinner /> : <Save />}
               Simpan
            </Button>
         }
      >
         <BoneSuspense name="perkuliahan_proposal_tugas_akhir_daftar_forms">
            <DefaultForms form={form} />
         </BoneSuspense>
      </CardDetail>
   );
}
