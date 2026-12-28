import { SelectControl } from "./select-control";
import { Field, FieldContent, FieldError, FieldLabel } from "../ui/field";
import { cn } from "@/lib/utils";

type Props = {
   col?: string;
   label?: string;
   name?: string;
   value?: string;
   error?: string;
   onChange?: (value: string) => void;
   onBlur?: () => void;
   options?: { value: string; label: string }[];
   required?: boolean;
   disabled?: boolean;
   placeholder?: string;
};

export default function Select({
   col = "12",
   label,
   name,
   value,
   error,
   onChange,
   onBlur,
   options,
   required = false,
   disabled = false,
   placeholder = "",
}: Props) {
   return (
      <Field className={cn("col-12", `col-md-${col}`)} data-invalid={!!error}>
         <FieldContent>
            {label && (
               <FieldLabel htmlFor={name}>
                  {label}
                  {required && ` *`}
               </FieldLabel>
            )}
            <SelectControl
               id={name}
               name={name}
               value={value ?? ""}
               onChange={(nextValue) => onChange?.(nextValue)}
               onBlur={onBlur}
               options={options}
               placeholder={label || placeholder}
               disabled={disabled}
               invalid={!!error}
            />
            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
