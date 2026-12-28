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
import { Edit } from "lucide-react";
import { useCallback, useState } from "react";
import {
   requiredText,
   validateJamSelesai,
   validateTanggalSelesai,
} from "../../periode-pendaftaran/detail/[id]/component/use-jadwal-seleksi-form";
import {
   jadwalSeleksiPendaftaranEndpoint,
   seleksiPendaftaranEndpoint,
} from "../../periode-pendaftaran/utils";
import { emptyEditValues, endpoint, mapRowToFormValues, transformPayload, type SeleksiRow } from "../utils";

/**
 * Endpoint ini tidak menyediakan GET detail, jadi form diisi dari data baris tabel dan tampil dalam dialog.
 * Hanya waktu yang bisa diubah; tahapan seleksi dan jenis program diubah dari detail periode pendaftaran,
 * ruang dari halaman Ruang & Peserta jadwal seleksi.
 */
export default function EditDialog({ row }: Readonly<{ row: SeleksiRow }>) {
   const [open, setOpen] = useState(false);
   const namaSeleksi = row.seleksi_pendaftaran?.jenis_seleksi?.nama ?? "seleksi";
   const namaJenisProgram = row.jenis_program_periode_pendaftaran?.jenis_program?.nama ?? "-";

   const form = useAppForm({
      defaultValues: emptyEditValues,
      onSubmit: ({ value }) => {
         onSubmit(transformPayload(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: row.id,
      form,
      endpoint,
      // Tab seleksi & jadwal di detail periode memakai data yang sama.
      refetchQuery: [[endpoint], [jadwalSeleksiPendaftaranEndpoint], [seleksiPendaftaranEndpoint]],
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
            <Button className="h-6" variant="outline" aria-label={`Ubah jadwal ${namaSeleksi} ${namaJenisProgram}`}>
               <Edit />
            </Button>
         </DialogTrigger>
         <DialogContent className="sm:max-w-2xl">
            <form
               onSubmit={(e) => {
                  e.preventDefault();
                  void handleSubmit();
               }}
            >
               <DialogHeader>
                  <DialogTitle>Ubah Jadwal Seleksi</DialogTitle>
                  <DialogDescription>
                     {namaSeleksi} untuk jenis program {namaJenisProgram}. Atur waktu pelaksanaan; kolom bertanda * wajib diisi.
                  </DialogDescription>
               </DialogHeader>
               <FieldSet className="my-4">
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-3">
                        <form.AppField name="tanggal_mulai" validators={{ onChange: ({ value }) => requiredText(value) }}>
                           {(field) => <field.DatePicker label="Tanggal Mulai" col="3" required error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField
                           name="tanggal_selesai"
                           validators={{
                              onChangeListenTo: ["tanggal_mulai"],
                              onChange: ({ value, fieldApi }) =>
                                 validateTanggalSelesai(value, fieldApi.form.getFieldValue("tanggal_mulai")),
                           }}
                        >
                           {(field) => <field.DatePicker label="Tanggal Selesai" col="3" required error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField name="jam_mulai" validators={{ onChange: ({ value }) => requiredText(value) }}>
                           {(field) => <field.Input label="Jam Mulai" col="3" type="time" required error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField
                           name="jam_selesai"
                           validators={{
                              onChangeListenTo: ["jam_mulai", "tanggal_mulai", "tanggal_selesai"],
                              onChange: ({ value, fieldApi }) => {
                                 const { getFieldValue } = fieldApi.form;
                                 return validateJamSelesai(
                                    value,
                                    getFieldValue("jam_mulai"),
                                    getFieldValue("tanggal_mulai") === getFieldValue("tanggal_selesai"),
                                 );
                              },
                           }}
                        >
                           {(field) => <field.Input label="Jam Selesai" col="3" type="time" required error={getFieldError(field)} />}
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
