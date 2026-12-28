import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogClose,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
   DialogTrigger,
} from "@/components/ui/dialog";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { mapAgamaToFormValues, type Agama } from "@/lib/types/agama";
import { Edit } from "lucide-react";
import { useCallback, useState } from "react";
import { defaultValues, endpoint, transformPayload } from "../utils";

/**
 * Endpoint agama tidak menyediakan GET detail, sehingga form edit diisi dari data baris tabel
 * dan ditampilkan dalam dialog (tanpa pindah halaman).
 */
export default function EditDialog({ row }: Readonly<{ row: Agama }>) {
   const [open, setOpen] = useState(false);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: String(row.id),
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      redirect: false,
      onSuccessCallback: () => setOpen(false),
   });

   const handleOpenChange = (nextOpen: boolean) => {
      if (nextOpen) {
         resetServerErrors(form);
         form.reset({ ...defaultValues, ...mapAgamaToFormValues(row) }, { keepDefaultValues: true });
      }

      setOpen(nextOpen);
   };

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
         <DialogTrigger asChild>
            <Button className="h-6" variant="outline" aria-label={`Ubah agama ${row.nama ?? ""}`}>
               <Edit />
            </Button>
         </DialogTrigger>
         <DialogContent className="sm:max-w-md">
            <form
               onSubmit={(e) => {
                  e.preventDefault();
                  void handleSubmit();
               }}
            >
               <DialogHeader>
                  <DialogTitle>Ubah Agama</DialogTitle>
                  <DialogDescription>Perbarui nama agama. Kolom bertanda * wajib diisi.</DialogDescription>
               </DialogHeader>
               <FieldSet className="my-4">
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField
                           name="nama"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => <field.Input label="Nama Agama" col="12" required autoFocus error={getFieldError(field)} />}
                        </form.AppField>
                     </div>
                  </FieldGroup>
               </FieldSet>
               <DialogFooter>
                  <DialogClose asChild>
                     <Button type="button" variant="outline" disabled={isPending}>
                        Batal
                     </Button>
                  </DialogClose>
                  <Button type="submit" disabled={isPending}>
                     {isPending ? "Menyimpan..." : "Simpan"}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}
