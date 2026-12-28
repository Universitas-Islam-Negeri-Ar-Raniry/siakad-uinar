import { Checkbox as CheckboxShadcn } from "../ui/checkbox";
import { Field, FieldGroup } from "../ui/field";
import { Label } from "../ui/label";

interface Props {
   label?: string;
}

export default function Checkbox({ label }: Props) {
   return (
      <FieldGroup>
         <Field orientation="horizontal">
            <CheckboxShadcn id="terms-checkbox" name="terms-checkbox" />
            <Label htmlFor="terms-checkbox">{label}</Label>
         </Field>
      </FieldGroup>
   );
}
