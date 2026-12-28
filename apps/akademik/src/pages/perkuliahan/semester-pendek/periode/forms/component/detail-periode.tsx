import { withForm } from "@/hooks/form";
import { defaultValues, type ContentOptions } from "../../utils";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { IsAktifStatusEnum } from "@/lib/types/isaktifstatusenum";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";

export const FormDetailPeriode = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const { id_periode } = useParams();

      const optionsTahunAjaran = useSelectOptions(
         contentOptions?.periode?.map((item) => {
            const tahun = Number(String(item.id_periode).slice(0, -1));

            return {
               value: String(tahun),
               label: `${tahun}/${tahun + 1}`,
            };
         }) ?? [],
         "value",
         "label",
      );
      const optionsStatus = useSelectOptions(
         Object.keys(IsAktifStatusEnum).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );

      return (
         <FieldSet>
            <FieldLegend>Detail Periode</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="tahun_ajaran"
                     validators={{
                        onChange: ({ value }) => {
                           if (value) {
                              form.setFieldValue("id_periode", `${value}3`);
                              form.setFieldValue("periode.nama", `${Number(value)}/${Number(value) + 1} Pendek`);
                           }

                           return composeValidators(required, (val) => notInList(val, optionsTahunAjaran))(String(value));
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="2"
                           label="Tahun Ajaran"
                           error={getFieldError(field)}
                           options={optionsTahunAjaran}
                           disabled={Boolean(id_periode)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="id_periode">
                     {(field) => <field.Input col="2" label="Kode Periode" error={getFieldError(field)} disabled={true} />}
                  </form.AppField>
                  <form.AppField name="periode.nama">
                     {(field) => <field.Input col="2" label="Nama Periode" error={getFieldError(field)} disabled={true} />}
                  </form.AppField>
                  <form.AppField
                     name="status"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsStatus))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Aktif" error={getFieldError(field)} options={optionsStatus} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
