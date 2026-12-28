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
import { Edit } from "lucide-react";
import { useCallback, useState } from "react";
import { integerMin } from "../../periode-pendaftaran/detail/[id]/component/use-program-studi-form";
import { programStudiEndpoint } from "../../periode-pendaftaran/utils";
import { defaultValues, endpoint, formatNamaProgramStudi, mapRowToFormValues, transformPayload, type ProgramStudiRow } from "../utils";

/**
 * Endpoint ini tidak menyediakan GET detail, jadi form diisi dari data baris tabel dan tampil dalam dialog.
 * Hanya kuota dan format NIM yang bisa diubah; prodi dan jenis program diatur dari detail periode pendaftaran.
 */
export default function EditDialog({ row }: Readonly<{ row: ProgramStudiRow }>) {
   const [open, setOpen] = useState(false);
   const namaProgramStudi = formatNamaProgramStudi(row.program_studi);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(transformPayload(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: row.id,
      form,
      endpoint,
      // Tab program studi di detail periode memakai data yang sama.
      refetchQuery: [[endpoint], [programStudiEndpoint]],
      redirect: false,
      onSuccessCallback: ({ success }) => {
         if (success) setOpen(false);
      },
   });

   const handleOpenChange = (nextOpen: boolean) => {
      if (nextOpen) {
         resetServerErrors(form);
         form.reset(mapRowToFormValues(row), { keepDefaultValues: true });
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
            <Button className="h-6" variant="outline" aria-label={`Ubah program studi ${namaProgramStudi}`}>
               <Edit />
            </Button>
         </DialogTrigger>
         <DialogContent className="sm:max-w-lg">
            <form
               onSubmit={(e) => {
                  e.preventDefault();
                  void handleSubmit();
               }}
            >
               <DialogHeader>
                  <DialogTitle>Ubah Kuota dan Format NIM</DialogTitle>
                  <DialogDescription>
                     {namaProgramStudi}
                     {row.jenis_program_periode_pendaftaran?.jenis_program
                        ? `, jenis program ${row.jenis_program_periode_pendaftaran.jenis_program.nama}`
                        : ""}
                     . Kolom bertanda * wajib diisi.
                  </DialogDescription>
               </DialogHeader>
               <FieldSet className="my-4">
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-3">
                        <form.AppField
                           name="prefix_nim"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)) ?? integerMin(0)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Input
                                 label="Prefix NIM"
                                 col="6"
                                 type="number"
                                 required
                                 autoFocus
                                 placeholder="0"
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField
                           name="jumlah_urut_nim"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)) ?? integerMin(1)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Input
                                 label="Jumlah Urut NIM"
                                 col="6"
                                 type="number"
                                 required
                                 placeholder="0"
                                 tooltip="Jumlah digit nomor urut di belakang prefix NIM."
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField
                           name="kuota"
                           validators={{
                              onChange: ({ value }) => integerMin(0)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Input
                                 label="Kuota"
                                 col="12"
                                 type="number"
                                 placeholder="Tanpa batas"
                                 tooltip="Kosongkan bila kuota tidak dibatasi."
                                 error={getFieldError(field)}
                              />
                           )}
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
