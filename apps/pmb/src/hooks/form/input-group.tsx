import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFieldContext } from "./context";
import type { Props } from "./types";
import { InputGroup as InputGroupShadcn, InputGroupInput, InputGroupAddon } from "@/components/ui/input-group";

export function InputGroup({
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
   groupAddon,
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
                  <InputGroupShadcn className={cn("bg-transparent", "border-border")}>
                     <InputGroupInput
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
                        className={cn(className)}
                        onFocus={(e) => onFocus && e.currentTarget.select()}
                     />
                     <InputGroupAddon>{groupAddon}</InputGroupAddon>
                  </InputGroupShadcn>
               </TooltipTrigger>
               {tooltip && <TooltipContent>{tooltip}</TooltipContent>}
            </Tooltip>

            {fieldError && <FieldError>{fieldError}</FieldError>}
         </FieldContent>
      </Field>
   );
}
