import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Undo2 } from "lucide-react";
import { useState } from "react";
import { endpoint } from "../../../utils";

const teks = {
   PENGAJUAN: {
      label: "Kembalikan",
      judul: "Kembalikan KRS ke mahasiswa?",
      keterangan: "Mahasiswa melihat catatan ini, lalu bisa memperbaiki dan mengajukan ulang KRS-nya.",
   },
   DISETUJUI: {
      label: "Buka Kembali",
      judul: "Buka kembali KRS yang sudah disetujui?",
      keterangan: "Persetujuan dibatalkan. Mahasiswa melihat catatan ini, lalu harus mengajukan ulang KRS-nya.",
   },
} as const;

type Props = {
   id: string;
   status: keyof typeof teks;
};

export default function KembalikanKrs({ id, status }: Readonly<Props>) {
   const [open, setOpen] = useState(false);

   const form = useAppForm({
      defaultValues: { catatan: "" },
      onSubmit: ({ value }) => {
         onSubmit({ status_awal: status, catatan: value.catatan });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint: `${endpoint}/kembalikan`,
      redirect: false,
      refetchQuery: [[endpoint], [`${endpoint}/${id}`]],
      onSuccessCallback: () => setOpen(false),
   });

   const handleOpen = () => {
      form.reset();
      setOpen(true);
   };

   const handleSubmit = async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   };

   const { label, judul, keterangan } = teks[status];

   return (
      <>
         <Button variant="outline" onClick={handleOpen}>
            <Undo2 /> {label}
         </Button>
         <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-w-lg">
               <DialogHeader>
                  <DialogTitle>{judul}</DialogTitle>
                  <DialogDescription>{keterangan}</DialogDescription>
               </DialogHeader>
               <FieldSet>
                  <FieldGroup>
                     <form.AppField name="catatan">
                        {(field) => <field.TextArea label="Catatan untuk mahasiswa" error={getFieldError(field)} required />}
                     </form.AppField>
                  </FieldGroup>
               </FieldSet>
               <DialogFooter>
                  <DialogClose asChild>
                     <Button variant="outline" disabled={isPending}>
                        Batal
                     </Button>
                  </DialogClose>
                  <Button disabled={isPending} onClick={handleSubmit}>
                     {isPending && <Spinner />} {label}
                  </Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      </>
   );
}
