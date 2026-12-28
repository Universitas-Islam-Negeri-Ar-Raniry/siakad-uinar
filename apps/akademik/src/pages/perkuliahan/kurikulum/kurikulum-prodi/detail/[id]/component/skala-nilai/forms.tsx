import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { IsIya } from "@/lib/types/isiya";
import {
   mapSkalaNilaiKurikulumToFormValues,
   skalaNilaiKurikulumFormDefaults,
   transformSkalaNilaiKurikulum,
   type SkalaNilaiKurikulum,
} from "@/lib/types/skala_nilai_kurikulum";
import { enumToLabel, refetchByMatcher, useSelectOptions } from "@/lib/utils";
import { Edit, Save } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { endpoint } from "../../utils";
import { Spinner } from "@/components/ui/spinner";

export default function Forms({ original }: { original: SkalaNilaiKurikulum }) {
   const [openDialog, setOpenDialog] = useState<boolean>(false);

   const form = useAppForm({
      defaultValues: { ...skalaNilaiKurikulumFormDefaults, grade: "" },
      onSubmit: ({ value }) => onSubmit(transformSkalaNilaiKurikulum(value)),
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { onSubmit, isPending } = useSubmitData({
      id: String(original.id),
      endpoint: `${endpoint}/skala-nilai`,
      form,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(`${endpoint}/skala-nilai`);
            setOpenDialog(false);
         }
      },
   });

   useEffect(() => {
      if (original) {
         form.reset({ ...mapSkalaNilaiKurikulumToFormValues(original), grade: original.skala_nilai.grade }, { keepDefaultValues: true });
      }

      return () => {};
   }, [form, original]);

   const optionsNilaiDefault = useSelectOptions(
      Object.keys(IsIya).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   return (
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
         <DialogTrigger asChild>
            <Button className="h-6" variant="outline">
               <Edit />
            </Button>
         </DialogTrigger>
         <DialogContent className="w-3xl">
            <DialogHeader>
               <DialogTitle>Update Skala Nilai</DialogTitle>
               <DialogDescription>
                  Perbarui rentang nilai dan bobot skala nilai yang digunakan dalam penilaian. Pastikan nilai bawah dan nilai atas sesuai
                  dengan ketentuan yang berlaku agar hasil konversi nilai mahasiswa tetap akurat.
               </DialogDescription>
            </DialogHeader>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="grade">
                        {(field) => <field.Input label="Grade" disabled={true} col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="bobot">
                        {(field) => <field.Input label="Bobot" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="nilai_bawah">
                        {(field) => <field.Input label="Nilai bawah" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="nilai_atas">
                        {(field) => <field.Input label="Nilai Atas" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="is_default">
                        {(field) => (
                           <field.Select label="Nilai Default" col="3" error={getFieldError(field)} options={optionsNilaiDefault} />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="keterangan">
                        {(field) => <field.Input label="Keterangan" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>

            <div className="row flex justify-end">
               <Button disabled={isPending} onClick={handleSubmit}>
                  {isPending ? <Spinner /> : <Save />} Simpan
               </Button>
            </div>
         </DialogContent>
      </Dialog>
   );
}
