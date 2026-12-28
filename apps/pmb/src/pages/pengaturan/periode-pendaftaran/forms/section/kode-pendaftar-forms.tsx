import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { defaultValues } from "../../utils";

/** Kosong boleh; jika diisi harus bilangan bulat ≥ 1. */
const optionalIntegerMin1 = (value: string) => {
   if (value === "") return undefined;
   const number = Number(value);
   return Number.isInteger(number) && number >= 1 ? undefined : "Harus bilangan bulat minimal 1.";
};

export const KodePendaftarForms = withForm({
   defaultValues,
   props: {},
   render: function Render({ form }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Kode Pendaftar</FieldLegend>
               <FieldDescription>Format nomor pendaftar pada periode ini. Boleh dikosongkan.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="prefik_kode_pendaftar">
                     {(field) => (
                        <field.Input
                           label="Prefiks Kode Pendaftar"
                           col="3"
                           placeholder="Contoh: 2026"
                           tooltip="Awalan nomor pendaftar."
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="jumlah_kode_pendaftar"
                     validators={{
                        onChange: ({ value }) => optionalIntegerMin1(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Input
                           label="Jumlah Digit Kode Pendaftar"
                           col="3"
                           type="number"
                           placeholder="0"
                           tooltip="Jumlah digit nomor urut di belakang prefiks kode pendaftar."
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
