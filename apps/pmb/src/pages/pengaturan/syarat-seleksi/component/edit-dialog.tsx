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
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Edit } from "lucide-react";
import { useCallback, useState } from "react";
import { KodeNama } from "../../periode-pendaftaran/detail/[id]/component/shared";
import { optionsWajibSyarat, syaratPendaftaranEndpoint } from "../../periode-pendaftaran/utils";
import { endpoint, labelPeriode, mapRowToFormValues, transformPayload, type EditFormValues, type SyaratSeleksiRow } from "../utils";

const emptyValues: EditFormValues = { wajib: "IYA" };

/**
 * Endpoint ini tidak menyediakan GET detail, jadi form diisi dari data baris tabel.
 * Hanya status wajib yang bisa diubah; periode, jenis syarat, dan syarat seleksi tetap.
 */
export default function EditDialog({ row }: Readonly<{ row: SyaratSeleksiRow }>) {
   const [open, setOpen] = useState(false);
   const namaSyarat = row.syarat_seleksi?.nama ?? "";

   const form = useAppForm({
      defaultValues: emptyValues,
      onSubmit: ({ value }) => {
         onSubmit(transformPayload(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: row.id,
      form,
      endpoint,
      // Tab Syarat Pendaftaran di detail periode memakai data yang sama.
      refetchQuery: [[endpoint], [syaratPendaftaranEndpoint]],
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
            <Button className="h-6" variant="outline" aria-label={`Ubah syarat ${namaSyarat}`}>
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
                  <DialogTitle>Ubah Syarat Seleksi</DialogTitle>
                  <DialogDescription>Periode, jenis syarat, dan syarat seleksi tidak dapat diubah di sini.</DialogDescription>
               </DialogHeader>
               <dl className="my-4 grid gap-3 rounded-lg border bg-muted/40 p-3 text-sm sm:grid-cols-2">
                  <div className="sm:col-span-2">
                     <dt className="text-xs text-muted-foreground">Periode</dt>
                     <dd className="font-medium">{row.periode_pendaftaran ? labelPeriode(row.periode_pendaftaran) : "-"}</dd>
                  </div>
                  <div>
                     <dt className="text-xs text-muted-foreground">Jenis syarat</dt>
                     <dd>
                        <KodeNama value={row.jenis_syarat_seleksi} />
                     </dd>
                  </div>
                  <div>
                     <dt className="text-xs text-muted-foreground">Syarat seleksi</dt>
                     <dd>
                        <KodeNama value={row.syarat_seleksi} />
                     </dd>
                  </div>
               </dl>
               <FieldSet className="mb-4">
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-3">
                        <form.AppField
                           name="wajib"
                           validators={{
                              onChange: ({ value }) =>
                                 composeValidators(required, (val) => notInList(val, optionsWajibSyarat))(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.RadioGroup label="Wajib" col="12" required error={getFieldError(field)} options={optionsWajibSyarat} />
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
