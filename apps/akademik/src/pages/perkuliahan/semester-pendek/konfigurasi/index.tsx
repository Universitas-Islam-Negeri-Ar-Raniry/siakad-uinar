import { useGetQuery } from "@/hooks/use-get-query";
import { Skeleton } from "boneyard-js/react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "./utils";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Fakultas } from "@/lib/types/fakultas";
import React, { useCallback, useEffect, useState } from "react";
import { enumToLabel, formatNumber, joinNullable, useSelectOptions } from "@/lib/utils";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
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
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Save, Settings } from "lucide-react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { StatusBadge } from "@/components/status-badge";

export default function Index() {
   const [openDialog, setOpenDialog] = useState(false);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsSistemKuliah = useSelectOptions(contentOptions?.sistem_kuliah ?? [], "id", "nama");
   const optionsIyaTidak = useSelectOptions(
      Object.keys(iya_tidak).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   const { results, isLoading } = useGetQuery<Fakultas>({
      endpoint,
      usePagination: false,
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      redirect: false,
      refetchQuery: [[endpoint]],
      onSuccessCallback: ({ success }) => {
         if (success) setOpenDialog(false);
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoading || !results) return;
      form.reset(
         {
            ...defaultValues,
            konfigurasi: results?.map((item) => ({
               ...item,
               checked: false,
               program_studi: item?.program_studi?.map((prodi) => ({ ...prodi, checked: false })),
            })),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [form, isLoading, results]);

   return (
      <Skeleton loading={isLoading || isLoadingOptions} name="data_table">
         <form.Field name="konfigurasi" mode="array">
            {(field) => {
               const value = field.state.value;

               return (
                  <Card>
                     <CardHeader>
                        <CardTitle>Daftar Konfigurasi Semester Pendek</CardTitle>
                        <CardDescription>Menampilkan daftar seluruh konfigurasi semester pendek yang tersedia pada sistem.</CardDescription>
                        <CardAction>
                           <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                              <form.Subscribe
                                 selector={(state) =>
                                    state.values.konfigurasi?.some((item) => item.program_studi?.some((prodi) => prodi.checked)) ?? false
                                 }
                              >
                                 {(hasCheckedProgramStudi) => (
                                    <DialogTrigger asChild>
                                       <Button disabled={!hasCheckedProgramStudi}>
                                          <Settings />
                                          Set Aturan
                                       </Button>
                                    </DialogTrigger>
                                 )}
                              </form.Subscribe>
                              <DialogContent className="w-3xl">
                                 <DialogHeader>
                                    <DialogTitle>Pengaturan Semester Pendek Program Studi</DialogTitle>
                                    <DialogDescription>
                                       Atur konfigurasi semester pendek untuk program studi, termasuk penentuan periode dan pengaturan
                                       pelaksanaan semester pendek.
                                    </DialogDescription>
                                 </DialogHeader>
                                 <div className="row">
                                    <form.AppField
                                       name="buka_sp"
                                       validators={{
                                          onChange: ({ value }) =>
                                             composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                                       }}
                                    >
                                       {(field) => (
                                          <field.Select col="4" label="Buka SP" options={optionsIyaTidak} error={getFieldError(field)} />
                                       )}
                                    </form.AppField>
                                    <form.Subscribe selector={(state) => state.values.buka_sp === iya_tidak.IYA}>
                                       {(isSemesterPendekOpen) => (
                                          <>
                                             <form.AppField
                                                name="tarif"
                                                validators={{
                                                   onChange: ({ value, fieldApi }) =>
                                                      fieldApi.form.getFieldValue("buka_sp") === "IYA"
                                                         ? composeValidators(required)(String(value))
                                                         : undefined,
                                                }}
                                             >
                                                {(field) => (
                                                   <field.Input
                                                      type="number"
                                                      col="4"
                                                      label="Minimal Tarif"
                                                      error={getFieldError(field)}
                                                      disabled={!isSemesterPendekOpen}
                                                   />
                                                )}
                                             </form.AppField>
                                             <form.AppField
                                                name="id_sistem_kuliah"
                                                validators={{
                                                   onChange: ({ value, fieldApi }) => {
                                                      if (fieldApi.form.getFieldValue("buka_sp") === "IYA") {
                                                         return composeValidators(required, (val) => notInList(val, optionsSistemKuliah))(
                                                            String(value),
                                                         );
                                                      }

                                                      return undefined;
                                                   },
                                                }}
                                             >
                                                {(field) => (
                                                   <field.Select
                                                      col="4"
                                                      label="Sistem Kuliah"
                                                      options={optionsSistemKuliah}
                                                      error={getFieldError(field)}
                                                      disabled={!isSemesterPendekOpen}
                                                   />
                                                )}
                                             </form.AppField>
                                          </>
                                       )}
                                    </form.Subscribe>
                                 </div>
                                 <DialogFooter>
                                    <DialogClose asChild>
                                       <Button variant="outline">Batal</Button>
                                    </DialogClose>
                                    <Button type="submit" disabled={isPending} onClick={handleSubmit}>
                                       {isPending ? <Spinner /> : <Save />} Simpan
                                    </Button>
                                 </DialogFooter>
                              </DialogContent>
                           </Dialog>
                        </CardAction>
                     </CardHeader>
                     <CardContent className="space-y-4">
                        <Table className="w-full border-collapse [&_th]:border [&_td]:border">
                           <TableHeader>
                              <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                                 <TableHead className="whitespace-normal wrap-break-words align-middle h-8" />
                                 <TableHead className="whitespace-normal wrap-break-words align-middle h-8" colSpan={3}>
                                    Unit/Program Studi
                                 </TableHead>
                                 <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Buka SP</TableHead>
                                 <TableHead className="whitespace-normal wrap-break-words align-middle h-8">
                                    Diterapkan di Sistem Kuliah
                                 </TableHead>
                                 <TableHead className="whitespace-normal wrap-break-words align-middle h-8">Tarif</TableHead>
                              </TableRow>
                           </TableHeader>
                           <TableBody>
                              <TableRow>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                    <form.AppField name={`konfigurasi`}>
                                       {(field) => {
                                          const items = field.state.value ?? [];
                                          const allChecked =
                                             items.length > 0 &&
                                             items.every(
                                                (item) => item.checked && (item.program_studi ?? []).every((prodi) => prodi.checked),
                                             );

                                          return (
                                             <div className="flex justify-center items-center gap-0 h-6">
                                                <field.Checkbox
                                                   checked={allChecked}
                                                   onCheckedChange={(value) => {
                                                      const checked = Boolean(value);

                                                      form.setFieldValue(
                                                         `konfigurasi`,
                                                         items.map((item) => ({
                                                            ...item,
                                                            checked,
                                                            program_studi:
                                                               item.program_studi?.map((prodi) => ({ ...prodi, checked })) ?? [],
                                                         })),
                                                      );
                                                   }}
                                                />
                                             </div>
                                          );
                                       }}
                                    </form.AppField>
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={3}>
                                    UIN Ar-Raniry Banda Aceh
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
                              </TableRow>
                              {value?.map((item, index) => {
                                 return (
                                    <React.Fragment key={item?.id}>
                                       <TableRow>
                                          <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                             <form.AppField name={`konfigurasi[${index}].checked`}>
                                                {(field) => (
                                                   <div className="flex justify-center items-center gap-0 h-6">
                                                      <field.Checkbox
                                                         checked={field.state.value}
                                                         onCheckedChange={(value) => {
                                                            const checked = Boolean(value);

                                                            form.setFieldValue(`konfigurasi[${index}].checked`, checked);

                                                            item?.program_studi?.forEach((_, indexProdi) => {
                                                               form.setFieldValue(
                                                                  `konfigurasi[${index}].program_studi[${indexProdi}].checked`,
                                                                  checked,
                                                               );
                                                            });
                                                         }}
                                                      />
                                                   </div>
                                                )}
                                             </form.AppField>
                                          </TableCell>
                                          <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words border-x-0!" />
                                          <TableCell
                                             className="font-medium h-8 p-2 whitespace-normal wrap-break-words border-l-0!"
                                             colSpan={2}
                                          >
                                             {item?.nama}
                                          </TableCell>
                                          <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
                                          <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
                                       </TableRow>
                                       {item?.program_studi?.length > 0 &&
                                          item?.program_studi?.map((prodi, indexProdi) => {
                                             const { konfigurasi_semester_pendek } = prodi;

                                             const buka_sp = konfigurasi_semester_pendek?.find(
                                                (e) => e.id_program_studi === prodi.id,
                                             )?.buka_sp;
                                             const sistem_kuliah = konfigurasi_semester_pendek?.find((e) => e.id_program_studi === prodi.id)
                                                ?.sistem_kuliah?.nama;
                                             const tarif = konfigurasi_semester_pendek?.find((e) => e.id_program_studi === prodi.id)?.tarif;

                                             return (
                                                <TableRow key={`${item.id}-${prodi.id}`}>
                                                   <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                                      <form.AppField name={`konfigurasi[${index}].program_studi[${indexProdi}].checked`}>
                                                         {(field) => (
                                                            <div className="flex justify-center items-center gap-0 h-6">
                                                               <field.Checkbox
                                                                  checked={field.state.value}
                                                                  onCheckedChange={(value) => {
                                                                     form.setFieldValue(
                                                                        `konfigurasi[${index}].program_studi[${indexProdi}].checked`,
                                                                        Boolean(value),
                                                                     );
                                                                  }}
                                                               />
                                                            </div>
                                                         )}
                                                      </form.AppField>
                                                   </TableCell>
                                                   <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words border-x-0!" />
                                                   <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words border-x-0!" />
                                                   <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words border-l-0!">
                                                      {joinNullable(prodi?.tingkat_pend?.jenjang, prodi?.nama)}
                                                   </TableCell>
                                                   <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                                      <StatusBadge status={buka_sp || "TIDAK"} />
                                                   </TableCell>
                                                   <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                                      {sistem_kuliah}
                                                   </TableCell>
                                                   <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                                      {tarif ? `Rp ${formatNumber(tarif)}` : ""}
                                                   </TableCell>
                                                </TableRow>
                                             );
                                          })}
                                    </React.Fragment>
                                 );
                              })}
                           </TableBody>
                        </Table>
                     </CardContent>
                  </Card>
               );
            }}
         </form.Field>
      </Skeleton>
   );
}
