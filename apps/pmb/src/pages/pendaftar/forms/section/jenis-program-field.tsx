import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { defaultValues, type OptionItem } from "../../utils";

/** Pilihan jenis program mengikuti periode pendaftaran; opsinya disiapkan pemanggil. */
export const JenisProgramField = withForm({
   defaultValues,
   props: {
      optionsJenisProgram: [] as OptionItem[],
   },
   render: function Render({ form, optionsJenisProgram }) {
      return (
         <form.AppField
            name="id_jenis_program_periode_pendaftaran"
            validators={{
               // Dicek ulang saat periode berganti, karena daftar jenis program ikut berganti.
               onChangeListenTo: ["id_periode_pendaftaran"],
               onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisProgram))(String(value)),
            }}
         >
            {(field) => (
               <field.Combobox
                  label="Jenis Program"
                  col="2"
                  required
                  options={optionsJenisProgram}
                  placeholder={optionsJenisProgram.length ? "Pilih jenis program" : "Belum ada jenis program pada periode ini"}
                  error={getFieldError(field)}
               />
            )}
         </form.AppField>
      );
   },
});
