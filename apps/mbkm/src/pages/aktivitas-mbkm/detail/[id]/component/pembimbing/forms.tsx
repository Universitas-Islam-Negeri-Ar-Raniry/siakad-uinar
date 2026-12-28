import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { composeValidators, notInList, required, validEmail } from "@/hooks/validation-schema";
import { useCariPegawai, type PegawaiResponse } from "@/lib/simpeg";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { useSelector } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { useDeferredValue, useMemo, useState } from "react";
import { defaultValuesPembimbing, endpointPembimbing, type ContentOptionsPembimbing } from "../../../../utils";

const MIN_KEYWORD_LENGTH = 3;

const optionsPembimbingKe = Array.from({ length: 9 }, (_, index) => ({
   value: String(index + 1),
   label: String(index + 1),
}));

export const FormsPembimbing = withForm({
   defaultValues: defaultValuesPembimbing,
   props: {
      isLoadingDetail: false as boolean,
   },
   render: function Render({ form, isLoadingDetail }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsPembimbing>({
         endpoint: endpointPembimbing,
         id: "form-options",
      });

      const optionsJenisPembimbing = useSelectOptions(contentOptions?.jenis_pembimbing ?? [], "id", "nama");

      const [keywordPegawai, setKeywordPegawai] = useState<string>("");
      const deferredKeyword = useDeferredValue(keywordPegawai);

      const { data: daftarPegawai, isLoading: isLoadingPegawai } = useCariPegawai(
         deferredKeyword.length >= MIN_KEYWORD_LENGTH ? deferredKeyword : undefined,
      );

      const nip = useSelector(form.store, (state) => state.values.nip);
      const nama = useSelector(form.store, (state) => state.values.nama);

      // Pegawai yang sudah tersimpan tetap dimasukkan ke opsi agar lolos validasi saat edit tanpa pencarian ulang.
      const daftarPegawaiWithCurrent = useMemo<PegawaiResponse[]>(() => {
         const list = daftarPegawai ?? [];
         if (!nip || list.some((item) => item.id === nip)) return list;
         return [{ id: nip, nama }, ...list];
      }, [daftarPegawai, nip, nama]);

      const optionsPegawai = useSelectOptions(
         daftarPegawaiWithCurrent.map((item) => ({
            ...item,
            label: joinNullable(item.id, item.nama),
         })),
         "id",
         "label",
      );

      return (
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="aktivitas_mbkm_detail_pembimbing_forms">
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_jenis_pembimbing"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisPembimbing))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select label="Jenis Pembimbing" col="4" error={getFieldError(field)} options={optionsJenisPembimbing} required />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="pembimbing_ke"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPembimbingKe))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select label="Pembimbing Ke" col="2" error={getFieldError(field)} options={optionsPembimbingKe} required />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="nip"
                        validators={{
                           onChange: ({ value }) => {
                              const selected = daftarPegawaiWithCurrent.find((item) => item.id === value);
                              if (selected) {
                                 form.setFieldValue("nama", selected.nama);
                                 if (selected.kontak?.noHp) form.setFieldValue("telepon", selected.kontak.noHp);
                                 if (selected.kontak?.emailUinar) form.setFieldValue("email", selected.kontak.emailUinar);
                              }

                              return composeValidators(required, (val) => notInList(val, optionsPegawai))(String(value));
                           },
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Pembimbing"
                              col="12"
                              error={getFieldError(field)}
                              options={optionsPegawai}
                              onSearch={setKeywordPegawai}
                              isLoading={isLoadingPegawai}
                              placeholder={`NIP atau nama pegawai (minimal ${MIN_KEYWORD_LENGTH} karakter)`}
                              required
                           />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="telepon">
                        {(field) => <field.Input label="Telepon" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="email"
                        validators={{
                           onChange: ({ value }) => composeValidators(validEmail)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Email" col="8" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
