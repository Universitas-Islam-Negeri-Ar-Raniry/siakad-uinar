import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { KebutuhanKhususField } from "./kebutuhan-khusus-field";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, maxLength, notInList, required } from "@/hooks/validation-schema";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { defaultValues, optionsIyaTidak, ukuranBadan, type OptionItem } from "../../utils";

export const DataTambahanForms = withForm({
   defaultValues,
   props: {
      optionsSuku: [] as OptionItem[],
      optionsJasAlmamater: [] as OptionItem[],
      optionsKebutuhanKhusus: [] as OptionItem[],
   },
   render: function Render({ form, optionsSuku, optionsJasAlmamater, optionsKebutuhanKhusus }) {
      return (
         <FieldSet>
            <FieldLegend>Data Tambahan</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="penerima_kps"
                     validators={{
                        onChange: ({ value }) => notInList(String(value), optionsIyaTidak),
                     }}
                  >
                     {(field) => <field.RadioGroup label="Penerima KPS" col="3" options={optionsIyaTidak} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.Subscribe selector={(state) => state.values.penerima_kps === iya_tidak.IYA}>
                     {(penerimaKps) => (
                        <form.AppField
                           name="nomor_kps"
                           validators={{
                              onChangeListenTo: ["penerima_kps"],
                              onChange: ({ value, fieldApi }) =>
                                 fieldApi.form.getFieldValue("penerima_kps") === iya_tidak.IYA
                                    ? composeValidators(required, (val) => maxLength(val, 80))(String(value).trim())
                                    : undefined,
                           }}
                        >
                           {(field) => (
                              <field.Input
                                 label="Nomor KPS"
                                 col="4"
                                 required={penerimaKps}
                                 disabled={!penerimaKps}
                                 placeholder={penerimaKps ? "Nomor Kartu Perlindungan Sosial" : "Hanya untuk penerima KPS"}
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                     )}
                  </form.Subscribe>
                  <form.AppField
                     name="kebutuhan_khusus"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.RadioGroup
                           label="Berkebutuhan Khusus"
                           col="3"
                           required
                           options={optionsIyaTidak}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
               </div>
               <form.Subscribe selector={(state) => state.values.kebutuhan_khusus === iya_tidak.IYA}>
                  {(berkebutuhanKhusus) =>
                     berkebutuhanKhusus && <KebutuhanKhususField form={form} optionsKebutuhanKhusus={optionsKebutuhanKhusus} />
                  }
               </form.Subscribe>
               <div className="row">
                  <form.AppField
                     name="id_jas_almamater"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJasAlmamater))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Ukuran Jas Almamater"
                           col="3"
                           required
                           options={optionsJasAlmamater}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_suku"
                     validators={{
                        onChange: ({ value }) => notInList(String(value), optionsSuku),
                     }}
                  >
                     {(field) => <field.Combobox label="Suku" col="3" options={optionsSuku} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tinggi_badan" validators={{ onChange: ({ value }) => ukuranBadan(String(value).trim()) }}>
                     {(field) => <field.Input label="Tinggi Badan (cm)" type="number" col="2" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="berat_badan" validators={{ onChange: ({ value }) => ukuranBadan(String(value).trim()) }}>
                     {(field) => <field.Input label="Berat Badan (kg)" type="number" col="2" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
