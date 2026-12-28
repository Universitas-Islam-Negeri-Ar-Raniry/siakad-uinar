import {
   Combobox as ShadcnCombobox,
   ComboboxContent,
   ComboboxEmpty,
   ComboboxInput,
   ComboboxItem,
   ComboboxList,
} from "@/components/ui/combobox";
import { FieldContent, FieldLabel, FieldSet } from "../ui/field";
import { cn } from "@/lib/utils";

type Option = {
   value: string;
   label: string;
};

type Props = {
   col?: string;
   placeholder?: string;
   options: Option[];
   value?: string;
   onChange?: (value: string) => void;
   label?: string;
};

export default function Combobox({ col = "12", placeholder = "Pilih...", options, value = "", onChange, label }: Props) {
   return (
      <FieldSet className={cn("col-12", `col-md-${col}`)}>
         <FieldContent>
            {label && <FieldLabel>{label}</FieldLabel>}
            <ShadcnCombobox
               items={options}
               value={options.find((opt) => opt.value === value) ?? null}
               onValueChange={(nextValue) => {
                  if (nextValue && !Array.isArray(nextValue)) {
                     onChange?.(nextValue.value);
                  }
               }}
            >
               <ComboboxInput placeholder={placeholder} />
               <ComboboxContent>
                  <ComboboxEmpty>No items found.</ComboboxEmpty>
                  <ComboboxList>
                     {(item: Option) => (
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
