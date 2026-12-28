import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { composeValidators, notInList, required, validEmail } from "@/hooks/validation-schema";
import { JenisKelamin } from "@/lib/types/jeniskelamin";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { defaultValuesPembimbing, endpointPembimbing, type ContentOptionsPembimbing } from "../../../../utils";

export const labelJenisKelamin: Record<string, string> = {
   [JenisKelamin.L]: "Laki-laki",
   [JenisKelamin.P]: "Perempuan",
};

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

      const optionsAgama = useSelectOptions(contentOptions?.agama ?? [], "id", "nama");
      const optionsJenisKelamin = useSelectOptions(
         Object.values(JenisKelamin).map((item) => ({
            value: item,
            label: labelJenisKelamin[item],
         })),
         "value",
         "label",
      );

      return (
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="data_pelengkap_mitra_daftar_mitra_detail_pembimbing_forms">
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="gelar_depan">
                        {(field) => <field.Input label="Gelar Depan" col="2" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="nama_pegawai"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Nama Pegawai" col="6" error={getFieldError(field)} required />}
                     </form.AppField>
                     <form.AppField name="gelar_belakang">
                        {(field) => <field.Input label="Gelar Belakang" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="jekel"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisKelamin))(String(value)),
                        }}
                     >
                        {(field) => <field.Select label="Jenis Kelamin" col="3" error={getFieldError(field)} options={optionsJenisKelamin} required />}
                     </form.AppField>
                     <form.AppField
                        name="id_agama"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => (val ? notInList(val, optionsAgama) : undefined))(String(value)),
                        }}
                     >
                        {(field) => <field.Select label="Agama" col="3" error={getFieldError(field)} options={optionsAgama} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="telepon"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Telepon" col="4" error={getFieldError(field)} required />}
                     </form.AppField>
                     <form.AppField name="telepon_alternatif">
                        {(field) => <field.Input label="Telepon Alternatif" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="email"
                        validators={{
                           onChange: ({ value }) => composeValidators(validEmail)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Email" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="alamat">
                        {(field) => <field.TextArea label="Alamat" col="12" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
