import { withForm } from "@/hooks/form";
import { defaultValues } from "../utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { getFieldError } from "@/hooks/get-field-error";
import { PilihanProgramStudi } from "./pilihan-program-studi";

export const ProgramStudiForms = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <form.Subscribe
            selector={({ values }) =>
               values.role_akses === "operator" && values.pengguna_module_akses.some((item) => item.id === "akademik" && item.checked)
            }
         >
            {(perluProdi) =>
               perluProdi && (
                  <form.Field name="pengguna_program_studi">
                     {(field) => (
                        <PilihanProgramStudi
                           value={field.state.value ?? []}
                           onChange={(ids) => {
                              field.handleChange(ids);
                              resetServerErrors(form, "pengguna_program_studi");
                           }}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.Field>
               )
            }
         </form.Subscribe>
      );
   },
});
