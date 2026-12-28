import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, type ContentOptions } from "../../../utils";
import { useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";

export const Biodata = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const optionsJenisPT = useSelectOptions(contentOptions?.jenis_perguruan_tinggi ?? [], "id", "nama");
      const optionsLembagaNaungan = useSelectOptions(contentOptions?.lembaga_naungan ?? [], "id", "nama");
      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="kode">
                     {(field) => <field.Input col="2" label="Kode Unit" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="nama">
                     {(field) => <field.Input col="3" label="Nama Unit" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="nama_en">
                     {(field) => <field.Input col="3" label="Nama Unit (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="nama_singkat">
                     {(field) => <field.Input col="2" label="Nama Singkat" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="id_jenis_perguruan_tinggi">
                     {(field) => (
                        <field.Select col="2" label="Jenis Perguruan Tinggi" options={optionsJenisPT} error={getFieldError(field)} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="id_lembaga_naungan">
                     {(field) => (
                        <field.Combobox col="4" label="Lembaga Naungan" error={getFieldError(field)} options={optionsLembagaNaungan} />
                     )}
                  </form.AppField>
                  <form.AppField name="id_periode_berdiri">
                     {(field) => <field.Combobox col="2" label="Periode Berdiri" error={getFieldError(field)} options={optionsPeriode} />}
                  </form.AppField>
                  <form.AppField name="nomor_sk_pendirian">
                     {(field) => <field.Input col="4" label="Nomor SK Pendirian" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_sk_pendirian">
                     {(field) => <field.DatePicker col="2" label="Tanggal SK Pendirian" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
