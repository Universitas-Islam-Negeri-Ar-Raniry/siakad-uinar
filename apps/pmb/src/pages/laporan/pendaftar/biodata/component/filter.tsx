import Combobox from "@/components/forms/combobox";
import { OPSI_STATUS, type FilterParams, type OpsiBiodata, type Params } from "../utils";
import FilterTanggal from "./filter-tanggal";

interface FilterProps extends FilterParams {
   opsi: Partial<OpsiBiodata>;
}

export default function Filter({ params, setParams, opsi }: Readonly<FilterProps>) {
   const ubah = (kunci: keyof Params) => (value: string) => setParams((prev) => ({ ...prev, [kunci]: value }));

   const pilihan = [
      { kunci: "id_periode", label: "Periode", options: opsi.periode },
      { kunci: "id_jalur_pendaftaran", label: "Jalur pendaftar", options: opsi.jalur_pendaftaran },
      { kunci: "id_gelombang", label: "Gelombang", options: opsi.gelombang },
      { kunci: "id_sistem_kuliah", label: "Sistem kuliah", options: opsi.sistem_kuliah },
      { kunci: "status", label: "Status", options: OPSI_STATUS },
      { kunci: "id_jenis_seleksi", label: "Jenis seleksi", options: opsi.jenis_seleksi },
      { kunci: "id_program_studi", label: "Program studi", options: opsi.program_studi },
   ] as const;

   return (
      <div className="row mb-2 md:gap-y-3">
         {pilihan.map(({ kunci, label, options }) => (
            <Combobox key={kunci} col="4" placeholder={label} options={options ?? []} value={params[kunci]} onChange={ubah(kunci)} />
         ))}
         <div className="col-12 col-md-4">
            <FilterTanggal
               label="Tanggal daftar (awal)"
               value={params.tanggal_awal}
               max={params.tanggal_akhir}
               onChange={ubah("tanggal_awal")}
            />
         </div>
         <div className="col-12 col-md-4">
            <FilterTanggal
               label="Tanggal daftar (akhir)"
               value={params.tanggal_akhir}
               min={params.tanggal_awal}
               onChange={ubah("tanggal_akhir")}
            />
         </div>
      </div>
   );
}
