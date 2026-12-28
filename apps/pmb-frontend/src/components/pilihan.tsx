import { useId, useRef, useState } from "react";
import { cn } from "cn";
import Combobox, { type Item } from "@/components/pendaftaran/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BATAS_TANPA_CARI } from "@/lib/domain/pilihan";

interface PilihanProps {
   /** Nama kontrol untuk pembaca layar; kontrol ini tidak punya label yang terlihat. */
   label: string;
   items: Item[];
   value: string;
   onChange: (value: string) => void;
   /** Pilihan "Semua …" di urutan pertama; tidak dihitung ke batas combobox. */
   semua?: Item;
   placeholder?: string;
   placeholderCari: string;
   disabled?: boolean;
   className?: string;
}

/** Pilihan di luar formulir: Select untuk daftar pendek, combobox yang bisa dicari untuk daftar panjang. */
export default function Pilihan({
   label,
   items,
   value,
   onChange,
   semua,
   placeholder = "Pilih…",
   placeholderCari,
   disabled,
   className,
}: PilihanProps) {
   const id = useId();
   const pemicu = useRef<HTMLButtonElement>(null);
   const [open, setOpen] = useState(false);
   const daftar = semua ? [semua, ...items] : items;

   if (items.length > BATAS_TANPA_CARI) {
      return (
         <Combobox
            id={id}
            label={label}
            pemicu={pemicu}
            open={open}
            onOpenChange={setOpen}
            items={daftar}
            terpilih={daftar.find((item) => item.value === value) ?? null}
            onSelect={(item) => {
               // Seperti Select: memilih ulang nilai yang sama bukan perubahan.
               if (item && item.value !== value) onChange(item.value);
            }}
            placeholder={placeholder}
            placeholderCari={placeholderCari}
            kosong="Tidak ditemukan."
            disabled={disabled}
            className={className}
         />
      );
   }

   return (
      <Select value={value} onValueChange={onChange} disabled={disabled}>
         <SelectTrigger aria-label={label} className={cn("w-full", className)}>
            <SelectValue placeholder={placeholder} />
         </SelectTrigger>
         <SelectContent position="popper" align="start">
            {daftar.map((item) => (
               <SelectItem key={item.value} value={item.value}>
                  {item.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
}
