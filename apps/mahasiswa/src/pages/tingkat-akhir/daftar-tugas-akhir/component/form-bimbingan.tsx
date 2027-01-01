import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Spinner } from "@/components/ui/spinner";
import { refreshTokenIfNeeded } from "@/hooks/apiClient";
import { applyServerErrors } from "@/hooks/apply-server-errors";
import { createFormData } from "@/hooks/create-formdata";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { postFile } from "@/hooks/use-post-file-mutation";
import { composeValidators, maxLength, required } from "@/hooks/validation-schema";
import { isSafeUrl, joinNullable } from "@/lib/utils";
import { hariIniWib, isianBimbingan, masalahBerkas, type Bimbingan, type DaftarBimbingan } from "../utils";

type Props = Readonly<{
   url: string;
   pembimbing: NonNullable<DaftarBimbingan["pembimbing"]>;
   /** Kosong bila menambah catatan baru. */
   data?: Bimbingan;
   onClose: () => void;
   onMuatUlang: () => void;
}>;

type KesalahanServer = { success?: boolean; message?: string; errors?: Record<string, string> };

const tanggalLampau = (value: string) => (value > hariIniWib() ? "Tanggal bimbingan tidak boleh di masa depan" : undefined);
const tautan = (value: string) => (value.trim() && !isSafeUrl(value.trim()) ? "Awali dengan http:// atau https://" : undefined);

export function FormBimbingan({ url, pembimbing, data, onClose, onMuatUlang }: Props) {
   const form = useAppForm({
      defaultValues: isianBimbingan(data),
      onSubmit: async ({ value }) => {
         try {
            await refreshTokenIfNeeded();
            await postFile(data ? `${url}/${data.id}` : url, createFormData(value), data ? "PUT" : "POST");
            gooeyToast.success("Catatan bimbingan tersimpan dan menunggu diperiksa.");
            onMuatUlang();
            onClose();
         } catch (error) {
            const { success, message, errors } = (error ?? {}) as KesalahanServer;

            if (errors) {
               applyServerErrors(form, errors);
               return;
            }

            // Form tetap terbuka agar isian tidak hilang; daftar dimuat ulang karena statusnya mungkin sudah berubah.
            gooeyToast.error((success === false && message) || "Catatan gagal disimpan. Periksa koneksi internet Anda, lalu coba lagi.");
            onMuatUlang();
         }
      },
   });

   const handleSubmit = async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   };

   return (
      <form.Subscribe selector={(state) => state.isSubmitting}>
         {(mengirim) => (
            <Dialog open onOpenChange={(open) => !open && !mengirim && onClose()}>
               <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
                  <DialogHeader>
                     <DialogTitle>{data ? "Ubah Catatan Bimbingan" : "Tambah Catatan Bimbingan"}</DialogTitle>
                     <DialogDescription>
                        {data?.status === "TOLAK"
                           ? "Setelah disimpan, catatan ini kembali menunggu diperiksa dan alasan penolakannya dihapus."
                           : "Catatan diperiksa program studi. Anda masih bisa mengubahnya sampai disetujui."}
                     </DialogDescription>
                  </DialogHeader>
                  <FieldSet disabled={mengirim}>
                     <FieldGroup className="gap-3">
                        <div className="row">
                           <form.AppField name="tanggal_bimbingan" validators={{ onChange: composeValidators(required, tanggalLampau) }}>
                              {(field) => <field.DatePicker col="5" label="Tanggal Bimbingan" error={getFieldError(field)} required />}
                           </form.AppField>
                           <form.AppField name="id_dosen_pembimbing_ta" validators={{ onChange: composeValidators(required) }}>
                              {(field) => (
                                 <field.Select
                                    col="7"
                                    label="Dosen Pembimbing"
                                    error={getFieldError(field)}
                                    options={pembimbing.map(({ id, nip, nama }) => ({ value: id, label: joinNullable(nip, nama) }))}
                                    required
                                 />
                              )}
                           </form.AppField>
                        </div>
                        <div className="row">
                           <form.AppField
                              name="topik"
                              validators={{ onChange: composeValidators(required, (value) => maxLength(value, 255)) }}
                           >
                              {(field) => <field.Input label="Topik Bimbingan" error={getFieldError(field)} required />}
                           </form.AppField>
                        </div>
                        <div className="row">
                           <form.AppField name="deskripsi" validators={{ onChange: composeValidators((value) => maxLength(value, 5000)) }}>
                              {(field) => <field.TextArea label="Deskripsi" error={getFieldError(field)} className="h-28" />}
                           </form.AppField>
                        </div>
                        <div className="row">
                           <form.AppField
                              name="link_pendukung"
                              validators={{ onChange: composeValidators(tautan, (value) => maxLength(value, 500)) }}
                           >
                              {(field) => (
                                 <field.Input col="6" label="Tautan Pendukung" placeholder="https://" error={getFieldError(field)} />
                              )}
                           </form.AppField>
                           <form.AppField
                              name="lampiran"
                              validators={{ onChange: ({ value }) => (value ? (masalahBerkas(value) ?? undefined) : undefined) }}
                           >
                              {(field) => (
                                 <field.Input
                                    col="6"
                                    type="file"
                                    label={data?.ada_lampiran ? "Ganti Lampiran" : "Lampiran"}
                                    error={getFieldError(field)}
                                 />
                              )}
                           </form.AppField>
                        </div>
                        <p className="text-muted-foreground text-sm">
                           Tautan dan lampiran boleh dikosongkan. Lampiran berupa PDF, DOCX, XLSX, JPG, atau PNG, maksimal 10 MB.
                        </p>
                     </FieldGroup>
                  </FieldSet>
                  <DialogFooter>
                     <DialogClose asChild>
                        <Button variant="outline" disabled={mengirim}>
                           Tutup
                        </Button>
                     </DialogClose>
                     <Button disabled={mengirim} onClick={handleSubmit}>
                        {mengirim && <Spinner />} Simpan
                     </Button>
                  </DialogFooter>
               </DialogContent>
            </Dialog>
         )}
      </form.Subscribe>
   );
}
