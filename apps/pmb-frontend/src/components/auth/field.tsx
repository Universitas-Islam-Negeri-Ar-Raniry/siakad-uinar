import { useId, type ComponentProps } from "react";
import { Field as FieldUi, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface FieldProps extends ComponentProps<"input"> {
   label: string;
   hint?: string;
}

export default function Field({ label, hint, ...props }: FieldProps) {
   const id = useId();
   const hintId = hint ? `${id}-hint` : undefined;

   return (
      <FieldUi className="gap-1.5">
         <FieldLabel htmlFor={id}>{label}</FieldLabel>
         <Input id={id} aria-describedby={hintId} {...props} />
         {hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
      </FieldUi>
   );
}
