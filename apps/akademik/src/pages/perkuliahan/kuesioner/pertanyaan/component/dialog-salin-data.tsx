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
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { ArrowDownToLine, ArrowRight, ArrowUpFromLine, Copy } from "lucide-react";
import { endpoint, salinDataDefaultValues, type ContentOptions } from "../utils";
import { refetchByMatcher, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useState } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { Spinner } from "@/components/ui/spinner";
import { ButtonGroup } from "@/components/ui/button-group";
import { composeValidators, notInList, notSameAs, required } from "@/hooks/validation-schema";

export default function DialogSalinData() {
   const [openDialog, setOpenDialog] = useState<boolean>(false);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
   const optionsKategori = useSelectOptions(contentOptions?.kategori_edom, "id", "nama");
   const optionsTingkatPend = useSelectOptions(contentOptions?.tingkat_pend, "id", "keterangan");

   const form = useAppForm({
      defaultValues: salinDataDefaultValues,
      onSubmit: ({ value }) => onSubmit(value),
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint: `${endpoint}/salin-data`,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setOpenDialog(false);
            refetchByMatcher(endpoint);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Dialog onOpenChange={setOpenDialog} open={openDialog}>
         <DialogTrigger asChild>
            <Button className="bg-yellow-600 hover:bg-yellow-700" onClick={() => setOpenDialog(true)}>
               <Copy /> Salin Data
            </Button>
         </DialogTrigger>
         <DialogContent className="max-w-4xl">
            <DialogHeader>
               <DialogTitle>Salin Data Pertanyaan Kuesioner</DialogTitle>
               <DialogDescription>
                  Pilih kuesioner sumber untuk menyalin data pertanyaannya ke kuesioner ini. Pertanyaan akan disalin sebagai data baru pada
                  kuesioner tujuan.
               </DialogDescription>
            </DialogHeader>
            {isLoadingOptions ? (
               <div>loading...</div>
            ) : (
               <FieldSet>
                  <FieldGroup>
                     <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
                        <div className="rounded-xl border bg-muted/30 p-5 shadow-sm">
                           <div className="mb-5 flex items-center gap-3">
                              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                 <ArrowDownToLine className="size-5" />
                              </div>
                              <div>
                                 <h3 className="font-semibold">Sumber</h3>
                                 <p className="text-sm text-muted-foreground">Data yang akan disalin</p>
                              </div>
                           </div>
                           <div className="space-y-3">
                              <form.AppField
                                 name="id_periode_sumber"
                                 validators={{
                                    onChange: ({ value }) =>
                                       composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                                 }}
                              >
                                 {(field) => <field.Combobox label="Periode" options={optionsPeriode} error={getFieldError(field)} />}
                              </form.AppField>
                              <form.AppField
                                 name="id_kategori_edom_sumber"
                                 validators={{
                                    onChange: ({ value }) =>
                                       composeValidators(required, (val) => notInList(val, optionsKategori))(String(value)),
                                 }}
                              >
                                 {(field) => <field.Combobox label="Kategori" options={optionsKategori} error={getFieldError(field)} />}
                              </form.AppField>
                              <form.AppField
                                 name="id_tingkat_pend_sumber"
                                 validators={{
                                    onChange: ({ value }) =>
                                       composeValidators(
                                          required,
                                          (val) => notInList(val, optionsTingkatPend),
                                          (val) => notSameAs(val, form.state.values.id_tingkat_pend_target),
                                       )(String(value)),
                                 }}
                              >
                                 {(field) => (
                                    <field.Combobox label="Tingkat Pendidikan" options={optionsTingkatPend} error={getFieldError(field)} />
                                 )}
                              </form.AppField>
                           </div>
                        </div>

                        {/* Arrow */}
                        <div className="flex items-center justify-center">
                           <div className="flex size-10 items-center justify-center rounded-full border bg-background shadow-sm">
                              <ArrowRight className="size-5 text-muted-foreground" />
                           </div>
                        </div>

                        {/* Target */}
                        <div className="rounded-xl border border-primary/30 bg-primary/5 p-5 shadow-sm">
                           <div className="mb-5 flex items-center gap-3">
                              <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                 <ArrowUpFromLine className="size-5" />
                              </div>
                              <div>
                                 <h3 className="font-semibold">Target</h3>
                                 <p className="text-sm text-muted-foreground">Data tujuan penyalinan</p>
                              </div>
                           </div>
                           <div className="space-y-3">
                              <form.AppField
                                 name="id_periode_target"
                                 validators={{
                                    onChange: ({ value }) =>
                                       composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                                 }}
                              >
                                 {(field) => <field.Combobox label="Periode" options={optionsPeriode} error={getFieldError(field)} />}
                              </form.AppField>
                              <form.AppField
                                 name="id_kategori_edom_target"
                                 validators={{
                                    onChange: ({ value }) =>
                                       composeValidators(required, (val) => notInList(val, optionsKategori))(String(value)),
                                 }}
                              >
                                 {(field) => <field.Combobox label="Kategori" options={optionsKategori} error={getFieldError(field)} />}
                              </form.AppField>
                              <form.AppField
                                 name="id_tingkat_pend_target"
                                 validators={{
                                    onChange: ({ value }) =>
                                       composeValidators(
                                          required,
                                          (val) => notInList(val, optionsTingkatPend),
                                          (val) => notSameAs(val, form.state.values.id_tingkat_pend_sumber),
                                       )(String(value)),
                                 }}
                              >
                                 {(field) => (
                                    <field.Combobox label="Tingkat Pendidikan" options={optionsTingkatPend} error={getFieldError(field)} />
                                 )}
                              </form.AppField>
                           </div>
                        </div>
                     </div>
                  </FieldGroup>
               </FieldSet>
            )}
            <DialogFooter>
               <ButtonGroup>
                  <DialogClose asChild>
                     <Button variant="destructive" onClick={() => setOpenDialog(false)}>
                        Batal
                     </Button>
                  </DialogClose>
                  <Button onClick={handleSubmit} disabled={isPending}>
                     {isPending ? <Spinner /> : <Copy />} Ya, Salin Data
                  </Button>
               </ButtonGroup>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
