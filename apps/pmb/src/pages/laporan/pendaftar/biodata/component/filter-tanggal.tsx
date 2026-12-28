import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

type Props = Readonly<{
   label: string;
   value: string;
   onChange: (value: string) => void;
   /** Batas pilihan (`YYYY-MM-DD`) agar tanggal awal tidak melewati tanggal akhir. */
   min?: string;
   max?: string;
}>;

/** Pemilih satu tanggal; klik tanggal yang sama lagi untuk mengosongkannya. */
export default function FilterTanggal({ label, value, onChange, min, max }: Props) {
   const [open, setOpen] = useState(false);
   const tanggal = value ? parseISO(value) : undefined;

   return (
      <Popover open={open} onOpenChange={setOpen}>
         <PopoverTrigger asChild>
            <Button
               variant="outline"
               data-empty={!tanggal}
               className="w-full justify-start font-normal data-[empty=true]:text-muted-foreground"
            >
               <CalendarDays aria-hidden />
               <span className="truncate">{tanggal ? `${label}: ${format(tanggal, "dd MMM yyyy", { locale: localeId })}` : label}</span>
            </Button>
         </PopoverTrigger>
         <PopoverContent className="w-auto p-0" align="start">
            <Calendar
               mode="single"
               locale={localeId}
               captionLayout="dropdown"
               defaultMonth={tanggal ?? (min ? parseISO(min) : max ? parseISO(max) : undefined)}
               selected={tanggal}
               disabled={[...(min ? [{ before: parseISO(min) }] : []), ...(max ? [{ after: parseISO(max) }] : [])]}
               onSelect={(baru) => {
                  onChange(baru ? format(baru, "yyyy-MM-dd") : "");
                  setOpen(false);
               }}
            />
         </PopoverContent>
      </Popover>
   );
}
