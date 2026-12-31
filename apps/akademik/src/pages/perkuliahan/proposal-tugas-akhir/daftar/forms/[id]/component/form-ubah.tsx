import CardDetail from "@/components/card-detail";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapProposalTugasAkhirToFormValues, transformProposalTugasAkhir, type ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { decode } from "html-entities";
import { Save } from "lucide-react";
import { useCallback, useState } from "react";
import { endpoint } from "../../../utils";
import { DefaultForms } from "../../default-forms";

type Props = {
   content: ProposalTugasAkhir;
};

export default function FormUbah({ content }: Readonly<Props>) {
   // Data saat form dibuka. Pengambilan ulang di latar belakang tidak boleh menimpa ketikan operator
   // maupun `update_at` yang dipakai server untuk mengenali perubahan dari mahasiswa.
   const [proposal] = useState(content);
   const [defaultValues] = useState(() => ({
      ...mapProposalTugasAkhirToFormValues(proposal),
      abstrak: decode(proposal.abstrak ?? ""),
   }));

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({ ...transformProposalTugasAkhir({ ...value }), update_at_awal: proposal.update_at ?? null });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: proposal.id,
      form,
      endpoint,
      refetchQuery: [[endpoint], [`${endpoint}/${proposal.id}`]],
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
         <DefaultForms form={form} proposal={proposal} />
      </CardDetail>
   );
}
