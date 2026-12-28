import { SelectControl } from "@/components/forms/select-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { InfoGrafikAsalData, JenisAsal } from "../../types";
import { LABEL_JENIS } from "./susun";

export type FilterAsal = { jenis: JenisAsal; jumlah: "3" | "5" | "10"; id_provinsi: string; id_kab_kota: string };

const JUMLAH: FilterAsal["jumlah"][] = ["3", "5", "10"];
/** Nilai sentinel: Select Radix tidak menerima value kosong pada item. */
const SEMUA = "semua";

type Props = {
   nilai: FilterAsal;
   onChange: (nilai: FilterAsal) => void;
   opsi: Pick<InfoGrafikAsalData, "opsi_provinsi" | "opsi_kab_kota">;
};

export function FilterAsal({ nilai, onChange, opsi }: Readonly<Props>) {
   return (
      <div className="flex flex-wrap gap-2">
         <Select value={nilai.jenis} onValueChange={(v) => onChange({ ...nilai, jenis: v as JenisAsal, id_provinsi: "", id_kab_kota: "" })}>
            <SelectTrigger className="w-44" aria-label="Tampilkan asal berdasarkan">
               <SelectValue />
            </SelectTrigger>
            <SelectContent>
               {(Object.keys(LABEL_JENIS) as JenisAsal[]).map((jenis) => (
                  <SelectItem key={jenis} value={jenis}>
                     {LABEL_JENIS[jenis]}
                  </SelectItem>
               ))}
            </SelectContent>
         </Select>
         <Select value={nilai.jumlah} onValueChange={(v) => onChange({ ...nilai, jumlah: v as FilterAsal["jumlah"] })}>
            <SelectTrigger className="w-32" aria-label="Jumlah asal ditampilkan">
               <SelectValue />
            </SelectTrigger>
            <SelectContent>
               {JUMLAH.map((jumlah) => (
                  <SelectItem key={jumlah} value={jumlah}>
                     {jumlah} teratas
                  </SelectItem>
               ))}
            </SelectContent>
         </Select>
         <SelectControl
            className="w-52"
            value={nilai.id_provinsi || SEMUA}
            onChange={(v) => onChange({ ...nilai, id_provinsi: v === SEMUA ? "" : v, id_kab_kota: "" })}
            aria-label="Provinsi"
            options={[{ value: SEMUA, label: "Semua provinsi" }, ...opsi.opsi_provinsi.map((item) => ({ value: item.id, label: item.nama }))]}
         />
         <SelectControl
            className="w-56"
            value={nilai.id_kab_kota || SEMUA}
            disabled={!nilai.id_provinsi}
            onChange={(v) => onChange({ ...nilai, id_kab_kota: v === SEMUA ? "" : v })}
            aria-label="Kota/Kabupaten"
            options={[{ value: SEMUA, label: "Semua kota/kabupaten" }, ...opsi.opsi_kab_kota.map((item) => ({ value: item.id, label: item.nama }))]}
         />
      </div>
   );
}
