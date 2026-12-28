import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormValuesDetail, endpoint, type ContentOptionsPembimbing } from "../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useState } from "react";
import { useCariPegawai } from "@/lib/simpeg";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { composeValidators, notInList, required, validEmail } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const FormPembimbingAdd = withForm({
   defaultValues: appFormValuesDetail,
   render: function Render({ form }) {
      const [keywordPembimbing, setKeywordPembimbing] = useState<string>("");

      const { data: daftarPembimbing } = useCariPegawai(useDeferredQuery(keywordPembimbing));

      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsPembimbing>({
         endpoint: `${endpoint}/pembimbing`,
         id: "options-forms",
      });

      const optionsJenisPembimbing = useSelectOptions(contentOptions?.jenis_pembimbing ?? [], "id", "nama");
      const optionsPembimbing = useSelectOptions(
         daftarPembimbing?.map((item) => ({
            ...item,
            label: joinNullable(item.id, item.nama),
         })) ?? [],
         "id",
         "label",
      );

      return (
         <Skeleton loading={isLoadingOptions} name="perkuliahan_kegiatan_pendukung_detail_pembimbing_forms" className="mt-4">
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_jenis_pembimbing"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsJenisPembimbing))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="2" label="Jenis Pembimbing" error={getFieldError(field)} options={optionsJenisPembimbing} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="nip_pembimbing"
                        validators={{
                           onChange: ({ value }) => {
                              const selected = optionsPembimbing.find((e) => e.value === value);

                              if (selected) {
                                 form.setFieldValue("no_telepon", selected.kontak?.noHp ?? "");
                                 form.setFieldValue("email", selected.kontak?.emailUinar ?? "");
                                 form.setFieldValue("nama_pembimbing", selected?.nama);
                              }

                              return composeValidators(required, (val) => notInList(val, optionsPembimbing))(String(value));
                           },
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              col="4"
                              label="Pembimbing"
                              error={getFieldError(field)}
                              options={optionsPembimbing}
                              onSearch={setKeywordPembimbing}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="no_telepon">{(field) => <field.Input col="2" label="No. Telepon" />}</form.AppField>
                     <form.AppField
                        name="email"
                        validators={{
                           onChange: ({ value }) => composeValidators(validEmail)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="3" label="Email" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="pembimbing_ke"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              col="1"
                              label="Pembimbing Ke"
                              error={getFieldError(field)}
                              options={Array.from({ length: 9 }, (_, index) => ({
                                 value: String(index + 1),
                                 label: String(index + 1),
                              }))}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
