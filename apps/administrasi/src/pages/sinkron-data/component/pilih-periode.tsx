import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";

type Periode = { id_periode: string | number; nama: string };
type Opsi = { value: string; label: string };

type Props = {
   endpoint: string;
   value: string | null;
   onChange: (value: string | null) => void;
   disabled?: boolean;
};

export default function PilihPeriode({ endpoint, value, onChange, disabled }: Props) {
   const { content, isLoading, error } = useGetQueryDetail<Periode[]>({ endpoint: `${endpoint}/periode`, forceEnable: true });

   const opsi: Opsi[] = Array.isArray(content)
      ? content.map((item) => ({ value: String(item.id_periode), label: item.nama }))
      : [];
   const placeholder = isLoading ? "Memuat periode…" : error ? "Periode gagal dimuat" : "Pilih periode";

   return (
      <Combobox
         items={opsi}
         value={opsi.find((item) => item.value === value) ?? null}
         onValueChange={(item: Opsi | null) => onChange(item?.value ?? null)}
         disabled={disabled || isLoading}
      >
         <ComboboxInput className="min-w-0 flex-1" aria-label="Periode" placeholder={placeholder} disabled={disabled || isLoading} />
         <ComboboxContent>
            <ComboboxEmpty>Periode tidak ditemukan</ComboboxEmpty>
            <ComboboxList>
               {(item: Opsi) => (
                  <ComboboxItem key={item.value} value={item}>
                     {item.label}
                  </ComboboxItem>
               )}
            </ComboboxList>
         </ComboboxContent>
      </Combobox>
   );
}
