import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";
import { Field } from "@/components/ui/field";
import { useWajibPilih } from "@/lib/portal/validasi";
import Combobox, { type Item } from "./combobox";
import { galat, InputPendamping, Keterangan, LabelField } from "./fields";

interface SearchSelectProps<T> {
   label: string;
   name: string;
   cari: (query: string) => Promise<T[]>;
   toItem: (row: T) => Item;
   value: Item | null;
   onChange: (item: Item | null) => void;
   wajib?: boolean;
   error?: string;
   hint?: string;
   disabled?: boolean;
   className?: string;
}

/** Combobox shadcn dengan pencarian ke server (minimal 3 huruf). */
export default function SearchSelect<T>({ label, name, cari, toItem, value, onChange, wajib, error, hint, disabled, className }: SearchSelectProps<T>) {
   const id = useId();
   const [open, setOpen] = useState(false);
   const [query, setQuery] = useState("");
   const [rows, setRows] = useState<T[]>([]);
   const [loading, setLoading] = useState(false);
   const nomor = useRef(0);
   const { pemicu, pesan: pesanWajib, sentuh, onInvalid } = useWajibPilih(wajib, Boolean(value));
   const pesan = pesanWajib ?? error;
   const cukup = query.trim().length >= 3;

   useEffect(() => {
      const q = query.trim();
      if (!open || q.length < 3) return;
      const ini = ++nomor.current;
      const t = setTimeout(async () => {
         setLoading(true);
         try {
            const hasil = await cari(q);
            if (ini === nomor.current) setRows(hasil);
         } catch {
            if (ini === nomor.current) setRows([]);
         } finally {
            if (ini === nomor.current) setLoading(false);
         }
      }, 300);
      return () => clearTimeout(t);
   }, [query, open, cari]);

   return (
      <Field data-invalid={pesan ? true : undefined} className={cn("gap-1.5", className)}>
         <LabelField htmlFor={id} label={label} wajib={wajib} />
         <Combobox
            id={id}
            pemicu={pemicu}
            open={open}
            onOpenChange={(buka) => {
               setOpen(buka);
               if (!buka) sentuh();
            }}
            items={cukup ? rows.map(toItem) : []}
            terpilih={value}
            onSelect={onChange}
            placeholder="Pilih…"
            placeholderCari="Ketik minimal 3 huruf…"
            kosong={cukup ? "Tidak ditemukan." : "Ketik minimal 3 huruf untuk mencari."}
            saring={false}
            query={query}
            onQueryChange={setQuery}
            loading={cukup && loading}
            bisaDikosongkan={!wajib}
            disabled={disabled}
            invalid={Boolean(pesan)}
            describedBy={`${id}-ket`}
            className={galat}
         />
         <InputPendamping name={name} value={value?.value ?? ""} wajib={wajib} onInvalid={onInvalid} />
         <Keterangan id={`${id}-ket`} hint={hint} error={pesan} />
      </Field>
   );
}
