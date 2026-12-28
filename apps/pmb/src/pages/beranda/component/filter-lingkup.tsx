import Combobox from "@/components/forms/combobox";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useMemo } from "react";
import { endpoint, type FilterLingkup, type OpsiFilter } from "../utils";

type Props = { filter: FilterLingkup; onChange: (key: keyof FilterLingkup, value: string) => void };

export function FilterLingkupBar({ filter, onChange }: Readonly<Props>) {
   const { content } = useGetQueryDetail<Partial<OpsiFilter>>({ endpoint: `${endpoint}/filter-options`, forceEnable: true });

   const periode = useMemo(
      () => (content.periode ?? []).map((item) => ({ value: String(item.id_periode), label: item.nama })),
      [content.periode],
   );
   const gelombang = useMemo(() => (content.gelombang ?? []).map((item) => ({ value: item.id, label: item.nama })), [content.gelombang]);
   const jalur = useMemo(() => (content.jalur ?? []).map((item) => ({ value: String(item.id), label: item.nama })), [content.jalur]);

   return (
      <div className="row w-full gap-y-2">
         <Combobox
            col="4"
            placeholder="Periode akademik"
            options={periode}
            value={filter.periode || (content.default_id_periode ? String(content.default_id_periode) : "")}
            onChange={(v) => onChange("periode", v)}
         />
         <Combobox
            col="4"
            placeholder="Semua gelombang"
            options={gelombang}
            value={filter.gelombang}
            onChange={(v) => onChange("gelombang", v)}
         />
         <Combobox col="4" placeholder="Semua jalur" options={jalur} value={filter.jalur} onChange={(v) => onChange("jalur", v)} />
      </div>
   );
}
