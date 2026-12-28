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
import { Spinner } from "@/components/ui/spinner";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { addYears, format } from "date-fns";
import { Plus } from "lucide-react";
import { useState } from "react";
import { endpoint } from "../../utils";
import { IsiKunci } from "./isi-kunci";

const nilaiAwal = () => ({ kedaluwarsa_pada: format(addYears(new Date(), 1), "yyyy-MM-dd"), tanpa_batas: false });

export function BuatKunciDialog({ idAplikasi, disabled }: { idAplikasi: string; disabled: boolean }) {
   const [terbuka, setTerbuka] = useState(false);
   // Key asli dihapus dari halaman saat dialog ditutup.
   const [kunci, setKunci] = useState<string>();

   const form = useAppForm({
      defaultValues: nilaiAwal(),
      onSubmit: ({ value }) => {
         onSubmit(value.tanpa_batas ? { tanpa_batas: true } : { kedaluwarsa_pada: value.kedaluwarsa_pada });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: `${endpoint}/${idAplikasi}/kunci`,
      redirect: false,
      refetchQuery: [[`${endpoint}/${idAplikasi}`]],
      onSuccessCallback: (respons) => setKunci(respons.data?.kunci),
   });

   const ubahTerbuka = (nilai: boolean) => {
      setTerbuka(nilai);

      if (!nilai) {
         setKunci(undefined);
         form.reset();
      }
   };

   const kirim = async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   };

   return (
      <Dialog open={terbuka} onOpenChange={ubahTerbuka}>
         <DialogTrigger asChild>
            <Button disabled={disabled}>
               <Plus /> Buat key
            </Button>
         </DialogTrigger>
         <DialogContent
            onInteractOutside={(event) => kunci && event.preventDefault()}
            onEscapeKeyDown={(event) => kunci && event.preventDefault()}
         >
            {kunci ? (
               <>
                  <DialogHeader>
                     <DialogTitle>Key berhasil dibuat</DialogTitle>
                     <DialogDescription>Pasang key ini di server aplikasi. Key bisa dilihat lagi lewat tombol Lihat di daftar key.</DialogDescription>
                  </DialogHeader>
                  <IsiKunci kunci={kunci} onTutup={() => ubahTerbuka(false)} />
               </>
            ) : (
               <form
                  className="grid gap-6"
                  onSubmit={(event) => {
                     event.preventDefault();
                     void kirim();
                  }}
               >
                  <DialogHeader>
                     <DialogTitle>Buat key</DialogTitle>
                     <DialogDescription>
                        Key berlaku sampai akhir tanggal yang dipilih, maksimal satu tahun dari hari ini. Key tanpa batas waktu
                        berlaku sampai dicabut.
                     </DialogDescription>
                  </DialogHeader>
                  <FieldSet>
                     <FieldGroup className="gap-3">
                        <div className="row">
                           <form.Subscribe selector={(state) => state.values.tanpa_batas}>
                              {(tanpaBatas) => (
                                 <form.AppField name="kedaluwarsa_pada">
                                    {(field) => (
                                       <field.DatePicker
                                          label="Tanggal Kedaluwarsa"
                                          minDate={new Date()}
                                          maxDate={addYears(new Date(), 1)}
                                          disabled={tanpaBatas}
                                          error={tanpaBatas ? undefined : getFieldError(field)}
                                       />
                                    )}
                                 </form.AppField>
                              )}
                           </form.Subscribe>
                        </div>
                        <form.AppField name="tanpa_batas">
                           {(field) => (
                              <field.Checkbox
                                 description="Tanpa batas waktu"
                                 groupClassName="m-0 *:justify-start"
                                 checked={field.state.value}
                                 onCheckedChange={(nilai) => field.handleChange(nilai === true)}
                              />
                           )}
                        </form.AppField>
                     </FieldGroup>
                  </FieldSet>
                  <DialogFooter>
                     <DialogClose asChild>
                        <Button type="button" variant="outline" disabled={isPending}>
                           Batal
                        </Button>
                     </DialogClose>
                     <Button type="submit" disabled={isPending}>
                        {isPending && <Spinner />} Buat key
                     </Button>
                  </DialogFooter>
               </form>
            )}
         </DialogContent>
      </Dialog>
   );
}
