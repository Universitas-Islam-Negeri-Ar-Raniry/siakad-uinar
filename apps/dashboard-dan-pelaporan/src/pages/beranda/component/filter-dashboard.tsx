import {
   Combobox,
   ComboboxCollection,
   ComboboxContent,
   ComboboxEmpty,
   ComboboxGroup,
   ComboboxInput,
   ComboboxItem,
   ComboboxLabel,
   ComboboxList,
} from "@/components/ui/combobox";
import { useState } from "react";
import type { Filter, OpsiFilter } from "../utils";

type Item = { value: string; label: string };
type Grup = { value: string; items: Item[] };

type Props = { opsi: OpsiFilter; filter: Filter; onChange: (kunci: "periode" | "unit", nilai: string | null) => void };

export default function FilterDashboard({ opsi, filter, onChange }: Readonly<Props>) {
   const [pemulihan, setPemulihan] = useState(0);
   const grup: Grup[] = opsi.fakultas.map((fakultas) => ({
      value: fakultas.id,
      items: [
         { value: `fakultas:${fakultas.id}`, label: fakultas.nama },
         ...fakultas.program_studi.map((prodi) => ({ value: `prodi:${prodi.id}`, label: prodi.nama })),
      ],
   }));
   const unit = grup.flatMap((item) => item.items).find((item) => item.value === filter.unit) ?? null;
   const daftarPeriode: Item[] = opsi.periode.map((item) => ({ value: String(item.id_periode), label: item.nama }));
   const periode = daftarPeriode.find((item) => item.value === String(filter.id_periode)) ?? null;

   return (
      <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
         <Combobox
            items={grup}
            value={unit}
            onValueChange={(item: Item | null) => onChange("unit", item?.value ?? null)}
            isItemEqualToValue={(a: Item, b: Item) => a.value === b.value}
         >
            <ComboboxInput
               className="w-full sm:flex-1 lg:w-80"
               placeholder="Semua fakultas dan prodi"
               aria-label="Fakultas atau program studi"
               showClear={unit !== null}
            />
            <ComboboxContent>
               <ComboboxEmpty>Fakultas atau prodi tidak ditemukan.</ComboboxEmpty>
               <ComboboxList>
                  {(item: Grup) => (
                     <ComboboxGroup key={item.value} items={item.items}>
                        <ComboboxLabel className="sr-only">{item.items[0].label}</ComboboxLabel>
                        <ComboboxCollection>
                           {(pilihan: Item) => (
                              <ComboboxItem
                                 key={pilihan.value}
                                 value={pilihan}
                                 className={pilihan.value.startsWith("prodi:") ? "pl-6 font-normal" : undefined}
                              >
                                 {pilihan.label}
                              </ComboboxItem>
                           )}
                        </ComboboxCollection>
                     </ComboboxGroup>
                  )}
               </ComboboxList>
            </ComboboxContent>
         </Combobox>
         <Combobox
            key={pemulihan}
            items={daftarPeriode}
            value={periode}
            onValueChange={(item: Item | null) => {
               if (item) onChange("periode", item.value);
            }}
            isItemEqualToValue={(a: Item, b: Item) => a.value === b.value}
         >
            <ComboboxInput
               className="w-full sm:w-48"
               placeholder="Pilih periode"
               aria-label="Periode"
               onBlur={(event) => {
                  // Periode wajib ada. Base UI tidak memulihkan teks yang dihapus saat popup tertutup,
                  // jadi pasang ulang agar nama periode yang masih aktif tampil kembali.
                  if (periode && event.currentTarget.value === "") setPemulihan((jumlah) => jumlah + 1);
               }}
            />
            <ComboboxContent>
               <ComboboxEmpty>Periode tidak ditemukan.</ComboboxEmpty>
               <ComboboxList>
                  {(item: Item) => (
                     <ComboboxItem key={item.value} value={item}>
                        {item.label}
                     </ComboboxItem>
                  )}
               </ComboboxList>
            </ComboboxContent>
         </Combobox>
      </div>
   );
}
