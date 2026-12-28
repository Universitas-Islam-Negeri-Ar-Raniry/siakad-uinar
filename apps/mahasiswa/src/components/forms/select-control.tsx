import {
   Combobox,
   ComboboxContent,
   ComboboxEmpty,
   ComboboxInput,
   ComboboxItem,
   ComboboxList,
} from "@/components/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useState } from "react";

const MAX_SELECT_OPTIONS = 5;

type Option = { value: string; label: string };

type Props = {
   id?: string;
   name?: string;
   value: string;
   onChange: (value: string) => void;
   onBlur?: () => void;
   options?: Option[];
   placeholder?: string;
   disabled?: boolean;
   invalid?: boolean;
   /** Kelas untuk trigger select maupun input combobox. */
   className?: string;
   "aria-label"?: string;
   /** Izinkan pilihan dikosongkan saat tampil sebagai combobox. */
   clearable?: boolean;
};

/** Select biasa untuk maksimal 5 opsi; lebih dari itu menjadi combobox agar opsinya bisa dicari. */
export function SelectControl({
   id,
   name,
   value,
   onChange,
   onBlur,
   options = [],
   placeholder,
   disabled = false,
   invalid = false,
   clearable = false,
   className,
   "aria-label": ariaLabel,
}: Props) {
   const [pemulihan, setPemulihan] = useState(0);

   if (options.length > MAX_SELECT_OPTIONS) {
      return (
         <Combobox
            key={pemulihan}
            items={options}
            value={options.find((item) => item.value === value) ?? null}
            onValueChange={(item: Option | null) => {
               if (item) {
                  onChange(item.value);
               } else if (clearable) {
                  onChange("");
               }
            }}
            disabled={disabled}
            name={name}
         >
            <ComboboxInput
               id={id}
               aria-label={ariaLabel}
               className={cn("w-full", className)}
               placeholder={placeholder}
               onBlur={(event) => {
                  // Base UI tidak memulihkan teks yang dihapus saat popup tertutup, sehingga kolom
                  // tampak kosong padahal nilai lama masih aktif. Pasang ulang agar labelnya kembali.
                  if (!clearable && value && event.currentTarget.value === "") setPemulihan((jumlah) => jumlah + 1);
                  onBlur?.();
               }}
               aria-invalid={invalid}
               showClear={clearable}
               disabled={disabled}
            />
            {/* Dialog Radix memblokir klik dan gulir di luar isinya, sedangkan popup ini dirender lewat portal. */}
            <ComboboxContent
               className="pointer-events-auto"
               onWheel={(event) => event.stopPropagation()}
               onTouchMove={(event) => event.stopPropagation()}
            >
               <ComboboxEmpty>Tidak ada yang ditemukan.</ComboboxEmpty>
               <ComboboxList>
                  {(item: Option) => (
                     <ComboboxItem key={item.value} value={item}>
                        {item.label}
                     </ComboboxItem>
                  )}
               </ComboboxList>
            </ComboboxContent>
         </Combobox>
      );
   }

   return (
      <Select value={value} onValueChange={onChange} disabled={disabled} name={name}>
         <SelectTrigger
            className={cn("w-full", className)}
            aria-invalid={invalid}
            aria-label={ariaLabel}
            onBlur={onBlur}
            id={id}
         >
            <SelectValue placeholder={placeholder} />
         </SelectTrigger>
         <SelectContent className="p-2">
            {options.map((item) => (
               <SelectItem value={item.value} key={item.value}>
                  {item.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
}
