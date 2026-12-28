import { cn } from "@/lib/utils";
import { Field, FieldGroup } from "@/components/ui/field";
import { Checkbox as ShadcnCheckbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useFieldContext } from "./context";
import type { Props } from "./types";

export function Checkbox({ description, className, checked, onCheckedChange, groupClassName, value, disabled }: Props) {
   const field = useFieldContext();

   return (
      <FieldGroup className={cn("m-2", groupClassName)}>
         <Field orientation="horizontal" className={cn(className, "flex justify-center")}>
            <ShadcnCheckbox
               id={field.name}
               name={field.name}
               onBlur={field.handleBlur}
               onCheckedChange={onCheckedChange}
               checked={checked}
               value={value}
               disabled={disabled}
            />
            {description && <Label htmlFor={field.name}>{description}</Label>}
         </Field>
      </FieldGroup>
   );
}
