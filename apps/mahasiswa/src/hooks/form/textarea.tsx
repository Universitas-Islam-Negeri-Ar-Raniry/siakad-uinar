import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFieldContext } from "./context";
import type { Props } from "./types";

export function TextArea({
   col = "12",
   label,
   error,
   required = false,
   autoFocus = false,
   placeholder,
   maxLength,
   disabled = false,
   className,
   tooltip,
}: Props) {
   const field = useFieldContext();

   return (
      <Field className={cn("col-12", `col-md-${col}`)} data-invalid={!!error}>
         <FieldContent>
            {label && (
               <FieldLabel htmlFor={field.name}>
                  {label}
                  {required && <span className="text-destructive">*</span>}
               </FieldLabel>
            )}
            <Tooltip>
               <TooltipTrigger asChild>
                  <Textarea
                     id={field.name}
                     name={field.name}
                     placeholder={placeholder ?? label}
                     aria-invalid={!!error}
                     autoFocus={autoFocus}
                     disabled={disabled}
                     maxLength={maxLength}
                     onChange={(event) => field.handleChange(event.target.value)}
                     onBlur={field.handleBlur}
                     value={field.state.value == null ? "" : String(field.state.value)}
                     className={cn("border-input bg-transparent dark:bg-transparent", className)}
                  />
               </TooltipTrigger>
               {tooltip && <TooltipContent>{tooltip}</TooltipContent>}
            </Tooltip>

            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
