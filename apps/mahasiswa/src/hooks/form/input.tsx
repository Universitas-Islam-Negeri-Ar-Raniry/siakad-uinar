import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Input as ShadcnInput } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFieldContext } from "./context";
import type { Props } from "./types";

export function Input({
   type = "text",
   col = "12",
   label,
   error,
   required = false,
   autoFocus = false,
   placeholder,
   maxLength,
   max,
   disabled = false,
   className,
   tooltip,
   onFocus = false,
}: Props) {
   const field = useFieldContext();
   const fieldError = field.state.meta.errors?.find(Boolean) ?? error;

   return (
      <Field className={cn("col-12", `col-md-${col}`)} data-invalid={!!fieldError}>
         <FieldContent>
            {label && (
               <FieldLabel htmlFor={field.name}>
                  {label}
                  {required && <span className="text-destructive">*</span>}
               </FieldLabel>
            )}
            <Tooltip>
               <TooltipTrigger asChild>
                  <ShadcnInput
                     id={field.name}
                     name={field.name}
                     placeholder={placeholder ?? label}
                     type={type}
                     aria-invalid={!!fieldError}
                     autoFocus={autoFocus}
                     disabled={disabled}
                     maxLength={maxLength}
                     max={max}
                     onChange={(event) => {
                        if (type === "file") {
                           field.handleChange(event.target.files?.[0] ?? null);

                           return;
                        }

                        field.handleChange(event.target.value);
                     }}
                     onBlur={field.handleBlur}
                     value={type === "file" ? undefined : field.state.value == null ? "" : String(field.state.value)}
                     className={cn("border-input bg-transparent dark:bg-transparent", className)}
                     onFocus={(e) => onFocus && e.currentTarget.select()}
                  />
               </TooltipTrigger>
               {tooltip && <TooltipContent>{tooltip}</TooltipContent>}
            </Tooltip>

            {fieldError && <FieldError>{fieldError}</FieldError>}
         </FieldContent>
      </Field>
   );
}
