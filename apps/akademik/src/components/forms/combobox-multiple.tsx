import {
   Combobox as ShadcnCombobox,
   ComboboxChips,
   ComboboxChip,
   ComboboxChipsInput,
   ComboboxContent,
   ComboboxEmpty,
   ComboboxList,
   ComboboxItem,
   useComboboxAnchor,
} from "@/components/ui/combobox";
import { FieldContent, FieldLabel, FieldSet } from "../ui/field";
import { cn } from "@/lib/utils";
import { useState } from "react";

type Options = {
   label: string;
   value: string;
};

type Props = {
   col?: string;
   placeholder?: string;
   options: Options[];
   label?: string;
   name?: string;
   value?: string[];
   onChange?: (value: string[]) => void;
   className?: string;
};

export default function ComboboxMultiple({
   name,
   col = "12",
   placeholder = "Pilih...",
   options,
   label,
   value,
   onChange,
   className,
}: Props) {
   const anchor = useComboboxAnchor();
   const isControlled = value !== undefined;
   const [internalValue, setInternalValue] = useState<string[]>([]);
   const currentValue = isControlled ? value : internalValue;

   const currentValueSet = new Set(currentValue);
   const selectedOptions = options.filter((option) => currentValueSet.has(option.value));

   return (
      <FieldSet className={cn("col-12", `col-md-${col}`, className)}>
         <FieldContent>
            {label && <FieldLabel htmlFor={name}>{label}</FieldLabel>}
            <ShadcnCombobox
               multiple
               items={options}
               value={selectedOptions}
               onValueChange={(nextValue) => {
                  const selected = Array.isArray(nextValue) ? nextValue : [];
                  const nextValues = selected.map((item) => item.value);
                  if (!isControlled) {
                     setInternalValue(nextValues);
                  }
                  onChange?.(nextValues);
               }}
            >
               <ComboboxChips ref={anchor} className="w-full">
                  {selectedOptions.map((item) => (
                     <ComboboxChip key={item.value} showRemove>
                        {item.label}
                     </ComboboxChip>
                  ))}
                  <ComboboxChipsInput placeholder={placeholder} />
               </ComboboxChips>
               <ComboboxContent anchor={anchor}>
                  <ComboboxEmpty>No items found.</ComboboxEmpty>
                  <ComboboxList>
                     {(item: Options) => (
                        <ComboboxItem key={item.value} value={item}>
                           {item.label}
                        </ComboboxItem>
                     )}
                  </ComboboxList>
               </ComboboxContent>
            </ShadcnCombobox>
         </FieldContent>
      </FieldSet>
   );
}
