import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Select as ShadcnSelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
            <ShadcnSelect
               value={field.state.value == null ? "" : String(field.state.value)}
               onValueChange={(nextValue) => field.handleChange(nextValue)}
               disabled={disabled}
               name={name}
            >
               <SelectTrigger
                  className="w-full bg-transparent border border-accent"
                  aria-invalid={!!error}
                  onBlur={field.handleBlur}
                  id={id}
               >
                  <SelectValue placeholder={label || placeholder} />
               </SelectTrigger>
               <SelectContent className="p-2">
                  {options &&
                     options?.map((item) => (
                        <SelectItem value={item.value} key={item.value}>
                           {item.label}
                        </SelectItem>
                     ))}
               </SelectContent>
            </ShadcnSelect>
            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
