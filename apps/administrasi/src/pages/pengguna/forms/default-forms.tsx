import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { RoleAkses } from "@/lib/types/roleakses";

export const DefaultForms = withForm({
   defaultValues,
   props: {
      disable_input: false as boolean,
   },
   render: function Render({ form, disable_input }) {
      const optionsRoleAkses = useSelectOptions(
         Object.keys(RoleAkses)?.map((item) => ({
            value: item,
            label: enumToLabel(item),
         })) ?? [],
         "value",
         "label",
      );

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="username">
                     {(field) => <field.Input label="Username" col="3" error={getFieldError(field)} disabled={disable_input} />}
                  </form.AppField>
                  <form.AppField name="role_akses">
                     {(field) => <field.Select label="Role Akses" col="2" options={optionsRoleAkses} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
