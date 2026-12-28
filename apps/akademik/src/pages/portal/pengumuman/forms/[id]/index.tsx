import CardForms from "@/components/card-forms";
import { endpoint, type ContentOptions } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { mapPengumumanToFormValues, pengumumanFormDefaults, transformPengumuman, type Pengumuman } from "@/lib/types/pengumuman";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { decode } from "html-entities";

export default function Index() {
   const { id } = useParams();

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsFakultas = useSelectOptions(contentOptions?.fakultas, "id", "nama");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
         id_fakultas: item.id_fakultas,
      })),
      "value",
      "label",
      {
         id_fakultas: "id_fakultas",
      },
   );
   const optionsIyaTidak = useSelectOptions(
      Object.keys(iya_tidak).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   const form = useAppForm({
      defaultValues: pengumumanFormDefaults,
      onSubmit: ({ value }) => onSubmit(transformPengumuman({ ...value })),
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      refetchQuery: [[endpoint]],
      endpoint,
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<Pengumuman>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (!isLoadingDetail && contentDetail) {
         form.reset(mapPengumumanToFormValues({ ...contentDetail, pengumuman: decode(contentDetail.pengumuman) }), {
            keepDefaultValues: true,
         });
      }

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   if (isLoadingOptions || isLoadingDetail) {
      return <div>loading...</div>;
   }

   return (
      <CardForms endpoint={endpoint} title="Pengumuman" isPending={isPending} onSaveClick={handleSubmit}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_fakultas"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsFakultas))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox col="6" label="Fakultas" error={getFieldError(field)} options={optionsFakultas} />}
                  </form.AppField>
                  <form.Subscribe selector={(state) => state.values.id_fakultas}>
                     {(IDFakultas) => (
                        <form.AppField
                           name="id_program_studi"
                           validators={{
                              onChange: ({ value }) => composeValidators((val) => notInList(val, optionsProgramStudi))(String(value)),
                           }}
                        >
                           {(field) => {
                              const filteredOptions = IDFakultas
                                 ? optionsProgramStudi.filter((e) => String(e.id_fakultas) === IDFakultas)
                                 : optionsProgramStudi;

                              return (
                                 <field.Combobox col="6" label="Program Studi" error={getFieldError(field)} options={filteredOptions} />
                              );
                           }}
                        </form.AppField>
                     )}
                  </form.Subscribe>
               </div>
               <div className="row">
                  <form.AppField
                     name="judul"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Judul" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="pengumuman"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TinymceEditor label="Pengumuman" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="link_file">
                     {(field) => <field.Input col="10" label="Link File" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="aktif"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="1" label="Aktif" error={getFieldError(field)} options={optionsIyaTidak} />}
                  </form.AppField>
                  <form.AppField
                     name="prioritas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="1" label="Prioritas" error={getFieldError(field)} options={optionsIyaTidak} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
