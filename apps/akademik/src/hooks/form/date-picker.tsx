import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useFieldContext } from "./context";
import type { Props } from "./types";

export function DatePicker({ col = "12", label, required = false, error, disabled = false, placeholder = "Pilih tanggal", futureYears = 0 }: Props) {
   const [open, setOpen] = useState<boolean>(false);

   const field = useFieldContext();

   const date = useMemo(() => {
      if (!field.state.value) return undefined;

      const parsedDate = parseISO(String(field.state.value));
      return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
   }, [field.state.value]);

   // Batas akhir dropdown tahun: Desember (tahun sekarang + futureYears),
   // diperluas bila tanggal tersimpan melewati batas tersebut.
   const endMonth = useMemo(() => {
      const year = Math.max(new Date().getFullYear() + futureYears, date?.getFullYear() ?? 0);
      return new Date(year, 11);
   }, [futureYears, date]);

   const handleChange = (selectedDate?: Date) => {
      const nextValue = selectedDate ? format(selectedDate, "yyyy-MM-dd") : "";
      field.handleChange(nextValue);

      if (nextValue) setOpen(false);
   };

   return (
      <Field className={cn("col-12", `col-md-${col}`)} data-invalid={!!error}>
         <FieldContent>
            {label && (
               <FieldLabel>
                  {label}
                  {required && ` *`}
               </FieldLabel>
            )}
            <Popover open={open} onOpenChange={setOpen}>
               <PopoverTrigger asChild aria-invalid={!!error} disabled={disabled}>
                  <Button
                     variant="outline"
                     data-empty={!date}
                     className="justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                     onBlur={field.handleBlur}
                     disabled={disabled}
                  >
                     <CalendarIcon />
                     {date ? format(date, "dd-MM-yyyy") : <span className="text-muted-foreground">{placeholder}</span>}
                  </Button>
               </PopoverTrigger>
               <PopoverContent className="w-auto p-0" aria-invalid={!!error} onBlur={field.handleBlur}>
                  <Calendar
                     mode="single"
                     selected={date}
                     onSelect={handleChange}
                     defaultMonth={date}
                     captionLayout="dropdown"
                     endMonth={endMonth}
                  />
               </PopoverContent>
            </Popover>
            {error && <FieldError>{error}</FieldError>}
         </FieldContent>
      </Field>
   );
}
