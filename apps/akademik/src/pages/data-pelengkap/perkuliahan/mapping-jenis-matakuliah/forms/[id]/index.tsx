import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import type { JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import type { JenisMatakuliah } from "@/lib/types/jenis_matakuliah";
import {
   mapMappingJenisMatakuliahToFormValues,
   mappingJenisMatakuliahFormDefaults,
   transformMappingJenisMatakuliah,
   type MappingJenisMatakuliah,
} from "@/lib/types/mapping_jenis_matakuliah";
import { useSelectOptions } from "@/lib/utils";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/mapping-jenis-matakuliah";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: mappingJenisMatakuliahFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformMappingJenisMatakuliah({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      jenis_matakuliah: JenisMatakuliah[];
      jenis_aktivitas_mahasiswa: JenisAktivitasMahasiswa[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsJenisMatakuliah = useSelectOptions(contentOptions.jenis_matakuliah, "id", "nama");
   const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa, "id", "nama");

   const { content, isLoading } = useGetQueryDetail<MappingJenisMatakuliah>({
      id,
      endpoint,
   });

   useEffect(() => {
      form.reset(mapMappingJenisMatakuliahToFormValues(content), { keepDefaultValues: true });
   }, [content, form]);

   if (isLoadingOptions || isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Mapping Jenis Mata Kuliah" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_jenis_matakuliah"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsJenisMatakuliah))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="3" label="Jenis Mata Kuliah" options={optionsJenisMatakuliah} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_jenis_aktivitas_mahasiswa"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisAktivitas))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="3" label="Jenis Aktivitas" options={optionsJenisAktivitas} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="6" label="Nama Mapping Mata Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
