import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { SelectControl } from "@/components/forms/select-control";
import { useFieldContext } from "./context";
import type { Props } from "./types";

export function Select({ col = "12", label, name, error, options, required = false, disabled = false, placeholder, className }: Props) {
   const field = useFieldContext();
   const id = name ?? field.name;

   return (
      <Field className={cn("col-12", `col-md-${col}`, className)} data-invalid={!!error}>
         <FieldContent>
            {label && (
               <FieldLabel htmlFor={id}>
                  {label}
                  {required && ` *`}
               </FieldLabel>
            )}
            <SelectControl
               id={id}
               name={name}
               value={field.state.value == null ? "" : String(field.state.value)}
               onChange={(nextValue) => field.handleChange(nextValue)}
               onBlur={field.handleBlur}
               options={options}
               placeholder={label || placeholder}
               disabled={disabled}
               invalid={!!error}
               className="border-input bg-transparent dark:bg-transparent"
               clearable
            />
            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
