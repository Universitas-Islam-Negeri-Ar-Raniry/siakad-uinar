import type { ReactNode, Ref } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";

export interface Item {
   value: string;
   label: string;
}

interface ComboboxProps {
   id: string;
   /** Nama untuk pembaca layar bila tidak ada <label> yang menunjuk ke `id`. */
   label?: string;
   pemicu: Ref<HTMLButtonElement>;
   open: boolean;
   onOpenChange: (open: boolean) => void;
   items: Item[];
   /** Label nilai terpilih; kosong berarti belum memilih. */
   terpilih: Item | null;
   onSelect: (item: Item | null) => void;
   placeholder: string;
   placeholderCari: string;
   kosong: ReactNode;
   /** false untuk pencarian ke server: daftar sudah tersaring, cmdk tidak perlu menyaring lagi. */
   saring?: boolean;
   query?: string;
   onQueryChange?: (query: string) => void;
   loading?: boolean;
   /** Tampilkan pilihan untuk mengosongkan (field opsional). */
   bisaDikosongkan?: boolean;
   disabled?: boolean;
   invalid?: boolean;
   describedBy?: string;
   className?: string;
}

/** Combobox shadcn (Popover + Command) dengan tampilan sama seperti Input/Select. */
export default function Combobox({
   id,
   label,
   pemicu,
   open,
   onOpenChange,
   items,
   terpilih,
   onSelect,
   placeholder,
   placeholderCari,
   kosong,
   saring = true,
   query,
   onQueryChange,
   loading,
   bisaDikosongkan,
   disabled,
   invalid,
   describedBy,
   className,
}: ComboboxProps) {
   const pilih = (item: Item | null) => {
      onSelect(item);
      onOpenChange(false);
   };

   return (
      <Popover open={open} onOpenChange={onOpenChange}>
         <PopoverTrigger asChild>
            <Button
               ref={pemicu}
               id={id}
               type="button"
               variant="ghost"
               role="combobox"
               aria-label={label}
               aria-expanded={open}
               aria-invalid={invalid || undefined}
               aria-describedby={describedBy}
               disabled={disabled}
               className={cn(
                  "h-9 w-full justify-between rounded-3xl bg-input/50 px-3 font-normal hover:bg-input/70 active:not-aria-[haspopup]:translate-y-0 aria-expanded:bg-input/70",
                  !terpilih && "text-muted-foreground",
                  className,
               )}
            >
               <span className="truncate">{terpilih?.label ?? placeholder}</span>
               <ChevronDownIcon className="text-muted-foreground" aria-hidden />
            </Button>
         </PopoverTrigger>
         <PopoverContent className="w-(--radix-popover-trigger-width) min-w-72 p-0" align="start">
            <Command shouldFilter={saring}>
               <CommandInput placeholder={placeholderCari} value={query} onValueChange={onQueryChange} />
               <CommandList>
                  {loading ? (
                     <div className="flex justify-center py-6">
                        <Spinner />
                     </div>
                  ) : (
                     <CommandEmpty>{kosong}</CommandEmpty>
                  )}
                  {!loading && (
                     <CommandGroup>
                        {bisaDikosongkan && terpilih && (
                           <CommandItem value="__kosongkan__" keywords={[]} onSelect={() => pilih(null)} className="text-muted-foreground">
                              Kosongkan pilihan
                           </CommandItem>
                        )}
                        {items.map((item) => (
                           // cmdk menyaring berdasarkan `value`, jadi label disertakan agar bisa dicari.
                           <CommandItem key={item.value} value={`${item.label}\u0000${item.value}`} onSelect={() => pilih(item)}>
                              <CheckIcon className={cn(terpilih?.value === item.value ? "opacity-100" : "opacity-0")} aria-hidden />
                              {item.label}
                           </CommandItem>
                        ))}
                     </CommandGroup>
                  )}
               </CommandList>
            </Command>
         </PopoverContent>
      </Popover>
   );
}
