import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAppForm } from "@/hooks/form";
import { Plus, Save, X } from "lucide-react";
import { endpoint, type ContentOptions } from "../utils";
import { refetchByMatcher, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { ButtonGroup } from "@/components/ui/button-group";
import { useCallback, useState } from "react";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Spinner } from "@/components/ui/spinner";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { komposisiNilaiProposalFormDefaults, transformKomposisiNilaiProposal } from "@/lib/types/komposisi_nilai_proposal";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export default function CardAction({ tabActive, contentOptions }: { tabActive: string; contentOptions: ContentOptions }) {
   const [openDialog, setOpenDialog] = useState<boolean>(false);

   const form = useAppForm({
      defaultValues: komposisiNilaiProposalFormDefaults,
      onSubmit: ({ value }) => {
         onSubmit(transformKomposisiNilaiProposal({ ...value, id_tingkat_pend: String(tabActive) }));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(endpoint);
            setOpenDialog(false);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const optionsUnsurNilai = useSelectOptions(contentOptions?.unsur_nilai_proposal, "id", "nama");

   return (
      <Dialog open={openDialog}>
         <DialogTrigger asChild>
            <Button onClick={() => setOpenDialog(true)}>
               <Plus /> Tambah Data
            </Button>
         </DialogTrigger>
         <DialogContent className="w-2xl" showCloseButton={false}>
            <DialogHeader>
               <DialogTitle>
                  Komposisi Nilai Jenjang {contentOptions.tingkat_pend.find((e) => String(e.id) === tabActive)?.jenjang}
               </DialogTitle>
               <DialogDescription>
                  Menampilkan komposisi dan distribusi nilai mahasiswa pada jenjang{" "}
                  {contentOptions.tingkat_pend.find((e) => String(e.id) === tabActive)?.jenjang}.
               </DialogDescription>
            </DialogHeader>
            <div className="row">
               <form.AppField
                  name="id_unsur_nilai_proposal"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsUnsurNilai))(String(value)),
                  }}
               >
                  {(field) => <field.Select col="9" label="Unsur Nilai" error={getFieldError(field)} options={optionsUnsurNilai} />}
               </form.AppField>
               <form.AppField
                  name="persentase"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input col="3" type="number" label="Persentase" error={getFieldError(field)} />}
               </form.AppField>
            </div>
            <DialogFooter>
               <ButtonGroup>
                  <Button variant="outline" onClick={() => setOpenDialog(false)}>
                     <X />
                     Batal
                  </Button>
                  <Button disabled={isPending} onClick={handleSubmit}>
                     {isPending ? <Spinner /> : <Save />} Simpan
                  </Button>
               </ButtonGroup>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
