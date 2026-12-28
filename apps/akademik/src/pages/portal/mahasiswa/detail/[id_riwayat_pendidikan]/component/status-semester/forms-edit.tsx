import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Periode } from "@/lib/types/periode";
import { useSelectOptions } from "@/lib/utils";
import { defaultValues, endpoint } from "../../utils";
import type { StatusMahasiswa } from "@/lib/types/status_mahasiswa";
import type { Pembiayaan } from "@/lib/types/pembiayaan";
import { composeValidators, greaterThan, notInList, required } from "@/hooks/validation-schema";
import { useEffect } from "react";
import { mapStatusSemesterToFormValues, type StatusSemester } from "@/lib/types/status_semester";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const StatusSemesterFormsEdit = withForm({
   defaultValues,
   props: {
      IDEdit: "" as string,
   },
   render: function Render({ form, IDEdit }) {
      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<StatusSemester>({
         endpoint: `${endpoint}/status-semester`,
         id: IDEdit,
      });

      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
         periode: Periode[];
         status_mahasiswa: StatusMahasiswa[];
         pembiayaan: Pembiayaan[];
      }>({
         endpoint,
         id: "status-semester/options",
      });

      const optionsPeriode = useSelectOptions(contentOptions.periode, "id_periode", "nama");
      const optionsStatusMahasiswa = useSelectOptions(contentOptions.status_mahasiswa, "id", "nama");
      const optionsPembiayaan = useSelectOptions(contentOptions.pembiayaan, "id", "nama");

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;
         form.reset(
            {
               ...defaultValues,
               ...mapStatusSemesterToFormValues(contentDetail),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="portal_mahasiswa_detail_status_semester_forms">
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_semester"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox col="2" label="Periode" error={getFieldError(field)} options={optionsPeriode} disabled={true} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_status_mahasiswa"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsStatusMahasiswa))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="2" label="Status Semester" error={getFieldError(field)} options={optionsStatusMahasiswa} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="sks_semester"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => greaterThan(val, 0))(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="number" col="2" label="SKS Semester" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="id_pembiayaan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPembiayaan))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="2" label="Pembiayaan" error={getFieldError(field)} options={optionsPembiayaan} />}
                     </form.AppField>
                     <form.AppField
                        name="biaya_kuliah_smt"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="number" col="2" label="Biaya Kuliah Semester" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
