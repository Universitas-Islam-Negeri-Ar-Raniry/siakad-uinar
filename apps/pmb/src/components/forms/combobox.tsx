import {
   Combobox as ShadcnCombobox,
   ComboboxContent,
   ComboboxEmpty,
   ComboboxInput,
   ComboboxItem,
   ComboboxList,
} from "@/components/ui/combobox";
import { FieldContent, FieldLabel, FieldSet } from "@/components/ui/field";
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
   /** Dipanggil dengan string kosong saat pilihan dihapus. */
   onChange?: (value: string) => void;
   label?: string;
};

/** Combobox tanpa TanStack Form, untuk filter halaman list. */
export default function Combobox({ col = "12", placeholder = "Pilih...", options, value = "", onChange, label }: Readonly<Props>) {
   return (
      <FieldSet className={cn("col-12", `col-md-${col}`)}>
         <FieldContent>
            {label && <FieldLabel>{label}</FieldLabel>}
            <ShadcnCombobox
               items={options}
               itemToStringValue={(item: Option) => item.label}
               value={options.find((opt) => opt.value === value) ?? null}
               onValueChange={(nextValue) => {
                  if (Array.isArray(nextValue)) return;
                  onChange?.(nextValue ? nextValue.value : "");
               }}
            >
               <ComboboxInput placeholder={placeholder} aria-label={label ?? placeholder} showClear />
               <ComboboxContent>
                  <ComboboxEmpty>Tidak ada yang ditemukan.</ComboboxEmpty>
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
