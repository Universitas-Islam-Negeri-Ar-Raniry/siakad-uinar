import { useId, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { cn } from "cn";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BATAS_TANPA_CARI } from "@/lib/domain/pilihan";
import { useValidasi, useWajibPilih } from "@/lib/portal/validasi";
import Combobox, { type Item } from "./combobox";

/**
 * Tanda field bermasalah: galat dari server (aria-invalid) atau field wajib yang kosong/tidak valid
 * setelah disentuh atau setelah tombol simpan ditekan (:user-invalid, ditandai browser).
 */
export const galat =
   "aria-invalid:border-destructive aria-invalid:bg-destructive/5 aria-invalid:ring-3 aria-invalid:ring-destructive/20 user-invalid:border-destructive user-invalid:bg-destructive/5 user-invalid:ring-3 user-invalid:ring-destructive/20 dark:aria-invalid:bg-destructive/10 dark:user-invalid:bg-destructive/10";

/** Radix Select tidak menerima value "", jadi "tidak diisi" diwakili nilai ini. */
const KOSONG = "__kosong__";

interface Bungkus {
   label: string;
   hint?: ReactNode;
   error?: string | null;
   wajib?: boolean;
   className?: string;
}

export function LabelField({ htmlFor, label, wajib }: { htmlFor: string; label: string; wajib?: boolean }) {
   return (
      <FieldLabel htmlFor={htmlFor}>
         <span>
            {label}
            {wajib && (
               <span className="text-destructive" aria-hidden>
                  {" "}
                  *
               </span>
            )}
         </span>
      </FieldLabel>
   );
}

/** Galat menggantikan hint; keduanya memakai id yang sama untuk aria-describedby. */
export function Keterangan({ id, hint, error }: { id: string; hint?: ReactNode; error?: string | null }) {
   if (error) return <FieldError id={id}>{error}</FieldError>;
   if (hint) return <FieldDescription id={id}>{hint}</FieldDescription>;
   return null;
}

/** Input tersembunyi yang membawa nilai kontrol berbasis tombol ke FormData dan validasi browser. */
export function InputPendamping({ name, value, wajib, onInvalid }: { name: string; value: string; wajib?: boolean; onInvalid: (e: FormEvent<HTMLInputElement>) => void }) {
   return <input name={name} value={value} required={wajib} onChange={() => {}} onInvalid={onInvalid} tabIndex={-1} aria-hidden className="sr-only" />;
}

export function TextField({ label, hint, error, wajib, className, onBlur, onInput, ...props }: Bungkus & Omit<ComponentProps<"input">, "className">) {
   const id = useId();
   const cek = useValidasi();
   const pesan = cek.pesan ?? error;
   return (
      <Field data-invalid={pesan ? true : undefined} className={cn("gap-1.5", className)}>
         <LabelField htmlFor={id} label={label} wajib={wajib} />
         <Input
            id={id}
            required={wajib}
            aria-invalid={pesan ? true : undefined}
            aria-describedby={`${id}-ket`}
            className={galat}
            {...props}
            onInvalid={cek.onInvalid}
            onBlur={(e) => {
               cek.onBlur(e);
               onBlur?.(e);
            }}
            onInput={(e) => {
               cek.onInput(e);
               onInput?.(e);
            }}
         />
         <Keterangan id={`${id}-ket`} hint={hint} error={pesan} />
      </Field>
   );
}

export interface Opsi {
   value: string | number;
   label: string;
}

interface SelectFieldProps extends Bungkus {
   name: string;
   opsi: Opsi[];
   placeholder?: string;
   disabled?: boolean;
   defaultValue?: string | number | null;
   value?: string | number | null;
   onValueChange?: (value: string) => void;
}

/**
 * Pilihan shadcn: Select untuk daftar pendek, combobox yang bisa dicari untuk daftar panjang.
 * Nilai "" berarti belum dipilih.
 */
export function SelectField({ label, name, opsi, hint, error, wajib, className, placeholder = "Pilih…", disabled, defaultValue, value, onValueChange }: SelectFieldProps) {
   const id = useId();
   const [internal, setInternal] = useState(defaultValue == null ? "" : String(defaultValue));
   const [open, setOpen] = useState(false);
   const nilai = value === undefined ? internal : value == null ? "" : String(value);
   const { pemicu, pesan: pesanWajib, sentuh, onInvalid } = useWajibPilih(wajib, nilai !== "");
   const pesan = pesanWajib ?? error;
   const items: Item[] = opsi.map((o) => ({ value: String(o.value), label: o.label }));

   const ubah = (baru: string) => {
      setInternal(baru);
      onValueChange?.(baru);
   };
   const bukaTutup = (buka: boolean) => {
      setOpen(buka);
      if (!buka) sentuh();
   };
   const umum = { id, invalid: Boolean(pesan), describedBy: `${id}-ket`, disabled };

   return (
      <Field data-invalid={pesan ? true : undefined} className={cn("gap-1.5", className)}>
         <LabelField htmlFor={id} label={label} wajib={wajib} />
         {items.length > BATAS_TANPA_CARI ? (
            <Combobox
               {...umum}
               pemicu={pemicu}
               open={open}
               onOpenChange={bukaTutup}
               items={items}
               terpilih={items.find((i) => i.value === nilai) ?? null}
               onSelect={(item) => ubah(item?.value ?? "")}
               placeholder={placeholder}
               placeholderCari={`Cari ${label.toLowerCase()}…`}
               kosong="Tidak ditemukan."
               bisaDikosongkan={!wajib}
               className={galat}
            />
         ) : (
            <Select value={nilai} onValueChange={(v) => ubah(v === KOSONG ? "" : v)} open={open} onOpenChange={bukaTutup} disabled={disabled}>
               <SelectTrigger ref={pemicu} id={umum.id} aria-invalid={umum.invalid || undefined} aria-describedby={umum.describedBy} className={cn("w-full", galat)}>
                  <SelectValue placeholder={placeholder} />
               </SelectTrigger>
               <SelectContent position="popper" align="start">
                  {!wajib && nilai !== "" && (
                     <SelectItem value={KOSONG} className="text-muted-foreground">
                        Kosongkan pilihan
                     </SelectItem>
                  )}
                  {items.map((o) => (
                     <SelectItem key={o.value} value={o.value}>
                        {o.label}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         )}
         <InputPendamping name={name} value={nilai} wajib={wajib} onInvalid={onInvalid} />
         <Keterangan id={`${id}-ket`} hint={hint} error={pesan} />
      </Field>
   );
}

export function Bagian({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
   return (
      <FieldSet className="gap-4 rounded-2xl border p-4 sm:p-5">
         <FieldLegend className="mb-0 px-1">{title}</FieldLegend>
         {description && <FieldDescription className="-mt-2">{description}</FieldDescription>}
         <div className="grid gap-4 sm:grid-cols-2">{children}</div>
      </FieldSet>
   );
}
