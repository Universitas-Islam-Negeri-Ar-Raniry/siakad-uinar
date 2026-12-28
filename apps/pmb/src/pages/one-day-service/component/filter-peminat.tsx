import Combobox from "@/components/forms/combobox";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
   Combobox as ComboboxRoot,
   ComboboxChip,
   ComboboxChips,
   ComboboxChipsInput,
   ComboboxContent,
   ComboboxEmpty,
   ComboboxItem,
   ComboboxList,
   ComboboxValue,
   useComboboxAnchor,
} from "@/components/ui/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatTanggalID } from "@/lib/utils";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { CalendarDays, RotateCcw, Search } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { defaultParamsPeminat, type OptionItem, type ParamsPeminat } from "../utils";

type Props = Readonly<{
   search: string;
   setSearch: Dispatch<SetStateAction<string>>;
   params: ParamsPeminat;
   setParams: Dispatch<SetStateAction<ParamsPeminat>>;
   opsiProdi: OptionItem[];
}>;

const OPSI_KONTAK: OptionItem[] = [
   { value: "TIDAK", label: "Belum dihubungi" },
   { value: "IYA", label: "Sudah dihubungi" },
];

const keTanggal = (nilai: string) => (nilai ? new Date(`${nilai}T00:00:00`) : undefined);
const keTeks = (tanggal?: Date) => (tanggal ? format(tanggal, "yyyy-MM-dd") : "");
const tampil = (nilai: string) => formatTanggalID(`${nilai}T00:00:00`, "dd MMM yyyy");

function FilterProdi({ opsi, nilai, onChange }: Readonly<{ opsi: OptionItem[]; nilai: string; onChange: (nilai: string) => void }>) {
   const anchor = useComboboxAnchor();
   const terpilih = nilai ? nilai.split(",") : [];
   return (
      <ComboboxRoot
         multiple
         items={opsi}
         itemToStringValue={(item: OptionItem) => item.label}
         value={opsi.filter((o) => terpilih.includes(o.value))}
         onValueChange={(baru: OptionItem[]) => onChange(baru.map((o) => o.value).join(","))}
      >
         <ComboboxChips ref={anchor} className="w-full">
            <ComboboxValue>
               {(dipilih: OptionItem[]) => (
                  <>
                     {dipilih.map((o) => (
                        <ComboboxChip key={o.value}>{o.label}</ComboboxChip>
                     ))}
                     <ComboboxChipsInput placeholder={dipilih.length === 0 ? "Semua prodi" : ""} aria-label="Filter prodi" />
                  </>
               )}
            </ComboboxValue>
         </ComboboxChips>
         <ComboboxContent anchor={anchor}>
            <ComboboxEmpty>Tidak ada yang ditemukan.</ComboboxEmpty>
            <ComboboxList>
               {(item: OptionItem) => (
                  <ComboboxItem key={item.value} value={item}>
                     {item.label}
                  </ComboboxItem>
               )}
            </ComboboxList>
         </ComboboxContent>
      </ComboboxRoot>
   );
}

function FilterTanggal({
   dari,
   sampai,
   onChange,
}: Readonly<{ dari: string; sampai: string; onChange: (dari: string, sampai: string) => void }>) {
   const label = dari ? (sampai && sampai !== dari ? `${tampil(dari)} – ${tampil(sampai)}` : tampil(dari)) : "Tanggal masuk";
   return (
      <Popover>
         <PopoverTrigger asChild>
            <Button
               variant="outline"
               className="w-full justify-start font-normal"
               aria-label={dari ? `Tanggal masuk: ${label}` : "Filter tanggal masuk"}
            >
               <CalendarDays aria-hidden />
               <span className="truncate">{label}</span>
            </Button>
         </PopoverTrigger>
         <PopoverContent className="w-auto p-0" align="start">
            <Calendar
               mode="range"
               locale={localeId}
               defaultMonth={keTanggal(dari)}
               selected={{ from: keTanggal(dari), to: keTanggal(sampai) }}
               onSelect={(rentang) => onChange(keTeks(rentang?.from), keTeks(rentang?.to ?? rentang?.from))}
            />
         </PopoverContent>
      </Popover>
   );
}

/** Pencarian dan filter tabel calon peminat. Pencarian diterapkan lewat tombol Cari atau Enter. */
export default function FilterPeminat({ search, setSearch, params, setParams, opsiProdi }: Props) {
   const cari = () => setParams((prev) => ({ ...prev, search: search.trim() }));
   const terfilter = search !== "" || Object.values(params).some(Boolean);

   return (
      <div className="row mb-2 md:gap-y-3">
         <div className="col-12 col-md-6">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari nama, email, atau telepon..."
                  aria-label="Cari calon peminat"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                     if (e.key === "Enter") cari();
                  }}
               />
               <InputGroupAddon align="inline-end">
                  <InputGroupButton variant="secondary" onClick={cari}>
                     Cari
                  </InputGroupButton>
               </InputGroupAddon>
            </InputGroup>
         </div>
         <div className="col-12 col-md-6">
            <FilterProdi
               opsi={opsiProdi}
               nilai={params.id_program_studi}
               onChange={(v) => setParams((prev) => ({ ...prev, id_program_studi: v }))}
            />
         </div>
         <Combobox
            col="4"
            placeholder="Status kontak"
            options={OPSI_KONTAK}
            value={params.sudah_dihubungi}
            onChange={(v) => setParams((prev) => ({ ...prev, sudah_dihubungi: v }))}
         />
         <div className="col-12 col-md-4">
            <FilterTanggal
               dari={params.tanggal_dari}
               sampai={params.tanggal_sampai}
               onChange={(tanggal_dari, tanggal_sampai) => setParams((prev) => ({ ...prev, tanggal_dari, tanggal_sampai }))}
            />
         </div>
         <div className="col-12 col-md-4">
            <Button
               variant="ghost"
               disabled={!terfilter}
               onClick={() => {
                  setSearch("");
                  setParams(defaultParamsPeminat);
               }}
            >
               <RotateCcw aria-hidden /> Reset Filter
            </Button>
         </div>
      </div>
   );
}
