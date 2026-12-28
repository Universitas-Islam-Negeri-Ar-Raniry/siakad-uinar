import { Button } from "@/components/ui/button";
import { FieldDescription, FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink, FileText, ListPlus, Trash2 } from "lucide-react";
import { defaultValues, emptyDetail, optionsTipeSyarat } from "../utils";

export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
      fileTemplate: "" as string,
      linkFileTemplate: "" as string,
      optionsKelompokSyarat: [] as { value: string; label: string }[],
   },
   render: function Render({ form, autoFocus, fileTemplate, linkFileTemplate, optionsKelompokSyarat }) {
      const shouldReduceMotion = useReducedMotion();

      return (
         <>
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Informasi Syarat Seleksi</FieldLegend>
                  <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="kode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Kode" col="3" required autoFocus={autoFocus} error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="nama"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Nama Syarat Seleksi" col="9" required error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="poin"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="number" label="Poin" col="3" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="tipe_syarat"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTipeSyarat))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select label="Tipe Syarat" col="3" required options={optionsTipeSyarat} error={getFieldError(field)} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_kelompok_syarat"
                        validators={{
                           onChange: ({ value }) => (value ? notInList(String(value), optionsKelompokSyarat) : undefined),
                        }}
                     >
                        {(field) => (
                           <field.Combobox label="Kelompok Syarat" col="6" options={optionsKelompokSyarat} error={getFieldError(field)} />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>

            <FieldSeparator className="my-6" />

            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Berkas Template</FieldLegend>
                  <FieldDescription>Opsional. PDF, Word, Excel, JPG, atau PNG dengan ukuran maksimal 10MB.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  {linkFileTemplate && (
                     <a
                        href={linkFileTemplate}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-fit max-w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                     >
                        <FileText className="size-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{fileTemplate || "Berkas template"}</span>
                        <ExternalLink className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
                     </a>
                  )}
                  <div className="row">
                     <form.AppField name="file_template_upload">
                        {(field) => (
                           <field.Input
                              type="file"
                              label={linkFileTemplate ? "Ganti Berkas Template" : "Unggah Berkas Template"}
                              col="6"
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>

            <FieldSeparator className="my-6" />

            {/*
               Sengaja tanpa mode="array": pada @tanstack/react-form 1.33, mode array hanya re-render
               saat pushValue/removeValue, sehingga data dari form.reset() (halaman edit) tidak tampil.
            */}
            <form.AppField name="detail">
               {(arrayField) => (
                  <FieldSet>
                     <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="space-y-1">
                           <FieldLegend>Detail Syarat</FieldLegend>
                           <FieldDescription>Rincian penilaian beserta poinnya.</FieldDescription>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={() => arrayField.pushValue({ ...emptyDetail })}>
                           <ListPlus /> Tambah Detail
                        </Button>
                     </div>

                     {arrayField.state.value.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                           Belum ada detail syarat. Klik "Tambah Detail" untuk menambahkan.
                        </div>
                     ) : (
                        <FieldGroup className="gap-2">
                           <AnimatePresence initial={false}>
                              {arrayField.state.value.map((_, index) => (
                                 <motion.div
                                    key={index}
                                    initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="rounded-lg border border-border p-3"
                                 >
                                    <div className="row items-end">
                                       <form.AppField
                                          name={`detail[${index}].nama`}
                                          validators={{
                                             onChange: ({ value }) => composeValidators(required)(String(value)),
                                          }}
                                       >
                                          {(field) => (
                                             <field.Input
                                                label={`Nama Detail ${index + 1}`}
                                                col="7"
                                                required
                                                error={getFieldError(field)}
                                             />
                                          )}
                                       </form.AppField>
                                       <form.AppField
                                          name={`detail[${index}].poin`}
                                          validators={{
                                             onChange: ({ value }) => composeValidators(required)(String(value)),
                                          }}
                                       >
                                          {(field) => (
                                             <field.Input type="number" label="Poin" col="3" required error={getFieldError(field)} />
                                          )}
                                       </form.AppField>
                                       <div className="col-12 col-md-2 mt-2 md:mt-0">
                                          <Button
                                             type="button"
                                             variant="outline"
                                             className="w-full text-destructive hover:text-destructive"
                                             onClick={() => arrayField.removeValue(index)}
                                             aria-label={`Hapus detail ${index + 1}`}
                                          >
                                             <Trash2 /> Hapus
                                          </Button>
                                       </div>
                                    </div>
                                 </motion.div>
                              ))}
                           </AnimatePresence>
                        </FieldGroup>
                     )}
                  </FieldSet>
               )}
            </form.AppField>
         </>
      );
   },
});
