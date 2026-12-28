import { useId, useState } from "react";
import { CalendarIcon } from "lucide-react";
import { id as localeId } from "react-day-picker/locale";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useWajibPilih } from "@/lib/portal/validasi";
import { galat, InputPendamping, Keterangan, LabelField } from "./fields";

/** "YYYY-MM-DD" ke Date lokal (tanpa geseran zona waktu). */
function keDate(v: string): Date | undefined {
   const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
   return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
}

/** Date lokal ke "YYYY-MM-DD" untuk dikirim ke server. */
function keIso(d: Date) {
   return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const formatTampil = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });

interface DateFieldProps {
   label: string;
   name: string;
   /** "YYYY-MM-DD" atau kosong. */
   defaultValue?: string;
   wajib?: boolean;
   error?: string | null;
   hint?: string;
   /** Tahun paling awal pada pilihan tahun. */
   tahunAwal?: number;
   /** Tahun yang ditampilkan saat belum ada tanggal terpilih. */
   tahunTampil?: number;
   className?: string;
   /** Nilai tetap: tombol dinonaktifkan tetapi tetap ikut terkirim. */
   readOnly?: boolean;
}

/** Date picker shadcn (Popover + Calendar) dengan pilihan bulan/tahun, cocok untuk tanggal lahir. */
export default function DateField({ label, name, defaultValue = "", wajib, error, hint, tahunAwal = 1930, tahunTampil, className, readOnly }: DateFieldProps) {
   const id = useId();
   const [nilai, setNilai] = useState(defaultValue);
   const [open, setOpen] = useState(false);
   const { pemicu, pesan: pesanWajib, sentuh, onInvalid } = useWajibPilih(wajib, nilai !== "");
   const pesan = pesanWajib ?? error;
   const terpilih = keDate(nilai);
   const hariIni = new Date();

   return (
      <Field data-invalid={pesan ? true : undefined} className={cn("gap-1.5", className)}>
         <LabelField htmlFor={id} label={label} wajib={wajib} />
         <Popover
            open={open}
            onOpenChange={(buka) => {
               setOpen(buka);
               if (!buka) sentuh();
            }}
         >
            <PopoverTrigger asChild>
               <Button
                  ref={pemicu}
                  id={id}
                  type="button"
                  variant="ghost"
                  disabled={readOnly}
                  aria-invalid={pesan ? true : undefined}
                  aria-describedby={`${id}-ket`}
                  className={cn(
                     "h-9 w-full justify-between rounded-3xl bg-input/50 px-3 font-normal hover:bg-input/70 active:not-aria-[haspopup]:translate-y-0 aria-expanded:bg-input/70",
                     !terpilih && "text-muted-foreground",
                     galat,
                  )}
               >
                  <span className="truncate">{terpilih ? formatTampil.format(terpilih) : "Pilih tanggal"}</span>
                  <CalendarIcon className="text-muted-foreground" aria-hidden />
               </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto overflow-hidden p-0" align="start">
               <Calendar
                  mode="single"
                  locale={localeId}
                  captionLayout="dropdown"
                  selected={terpilih}
                  defaultMonth={terpilih ?? (tahunTampil ? new Date(tahunTampil, 0) : undefined)}
                  startMonth={new Date(tahunAwal, 0)}
                  endMonth={hariIni}
                  disabled={{ after: hariIni }}
                  onSelect={(d) => {
                     setNilai(d ? keIso(d) : "");
                     setOpen(false);
                  }}
               />
            </PopoverContent>
         </Popover>
         <InputPendamping name={name} value={nilai} wajib={wajib} onInvalid={onInvalid} />
         <Keterangan id={`${id}-ket`} hint={hint} error={pesan} />
      </Field>
   );
}
