import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";

export const CATATAN_MAKS = 500;

const validasiCatatan = (value: string) => {
   const catatan = value.trim();
   if (!catatan) return "Catatan wajib diisi.";
   if (catatan.length > CATATAN_MAKS) return `Catatan maksimal ${CATATAN_MAKS} karakter.`;
   return undefined;
};

type Props = Readonly<{
   open: boolean;
   onOpenChange: (open: boolean) => void;
   namaBerkas: string;
   isPending: boolean;
   onSubmit: (catatan: string) => void;
}>;

/**
 * Minta catatan wajib sebelum berkas ditandai tidak valid; catatan ini dibaca pendaftar.
 * Form ada di dalam `DialogContent` (dilepas saat dialog tertutup) agar setiap kali dibuka catatan kosong lagi,
 * termasuk setelah parent menutup dialog sesudah simpan berhasil.
 */
export default function DialogTidakValid({ open, onOpenChange, namaBerkas, isPending, onSubmit }: Props) {
   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-lg">
            <IsiDialog namaBerkas={namaBerkas} isPending={isPending} onSubmit={onSubmit} />
         </DialogContent>
      </Dialog>
   );
}

function IsiDialog({ namaBerkas, isPending, onSubmit }: Omit<Props, "open" | "onOpenChange">) {
   const form = useAppForm({
      defaultValues: { catatan: "" },
      onSubmit: ({ value }) => onSubmit(value.catatan.trim()),
   });

   return (
      <form
         onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
         }}
      >
         <DialogHeader>
            <DialogTitle>Tandai berkas tidak valid</DialogTitle>
            <DialogDescription>
               {namaBerkas}. Tulis apa yang harus diperbaiki pendaftar; catatan ini tampil di portal pendaftaran.
            </DialogDescription>
         </DialogHeader>
         <FieldSet className="my-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="catatan"
                     validators={{ onChange: ({ value }) => validasiCatatan(value), onSubmit: ({ value }) => validasiCatatan(value) }}
                  >
                     {(field) => (
                        <field.TextArea
                           label="Catatan"
                           required
                           autoFocus
                           maxLength={CATATAN_MAKS}
                           placeholder="Contoh: Ijazah buram, unggah ulang hasil pindaian yang terbaca."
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
            <Button type="submit" variant="destructive" disabled={isPending}>
               {isPending && <Spinner />} Tandai tidak valid
            </Button>
         </DialogFooter>
      </form>
   );
}
