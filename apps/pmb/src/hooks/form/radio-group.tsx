import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { RadioGroup as ShadcnRadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useFieldContext } from "./context";
import type { Props } from "./types";

export function RadioGroup({ col = "12", label, error, options, required = false, disabled = false, className }: Props) {
   const field = useFieldContext();
   const labelId = `${field.name}-label`;

   return (
      <Field className={cn("col-12", `col-md-${col}`, className)} data-invalid={!!error}>
         <FieldContent>
            {label && (
               <FieldLabel id={labelId}>
                  {label}
                  {required && <span className="text-destructive">*</span>}
               </FieldLabel>
            )}
            <ShadcnRadioGroup
               aria-labelledby={label ? labelId : undefined}
               aria-invalid={!!error}
               value={field.state.value == null ? "" : String(field.state.value)}
               onValueChange={(nextValue) => field.handleChange(nextValue)}
               onBlur={field.handleBlur}
               disabled={disabled}
               className="flex flex-wrap gap-x-6 gap-y-2"
            >
               {options?.map((item) => {
                  const itemId = `${field.name}-${item.value}`;

                  return (
                     <Field key={item.value} orientation="horizontal" className="w-auto">
                        <RadioGroupItem id={itemId} value={item.value} aria-invalid={!!error} />
                        <FieldLabel htmlFor={itemId} className="cursor-pointer font-normal">
                           {item.label}
                        </FieldLabel>
                     </Field>
                  );
               })}
            </ShadcnRadioGroup>
            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
