import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldLabel } from "./field";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Button } from "./button";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "./calendar";
import { format, parseISO } from "date-fns";
import { useMemo, useState } from "react";

export default function DatePicker({
   col = "12",
   label,
   value,
   onChange,
   disabled = false,
   placeholder = "Pilih tanggal",
}: {
   col?: string;
   label?: string;
   value?: string;
   onChange?: (value: string) => void;
   disabled?: boolean;
   placeholder?: string;
}) {
   const [open, setOpen] = useState<boolean>(false);

   const date = useMemo(() => {
      if (!value) return undefined;

      const parsedDate = parseISO(String(value));
      return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
   }, [value]);

   const handleChange = (selectedDate?: Date) => {
      const nextValue = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
      onChange?.(nextValue);
      if (selectedDate) setOpen(false);
   };

   return (
      <Field className={cn("col-12", `col-md-${col}`)}>
         <FieldContent>
            {label && <FieldLabel>{label}</FieldLabel>}
            <Popover open={open} onOpenChange={setOpen}>
               <PopoverTrigger asChild disabled={disabled}>
                  <Button
                     variant="outline"
                     data-empty={!date}
                     className="justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                     disabled={disabled}
                  >
                     <CalendarIcon />
                     {date ? format(date, "dd-MM-yyyy") : <span className="text-muted-foreground">{placeholder}</span>}
                  </Button>
               </PopoverTrigger>
               <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={handleChange} defaultMonth={date} captionLayout="dropdown" />
               </PopoverContent>
            </Popover>
         </FieldContent>
      </Field>
   );
}
