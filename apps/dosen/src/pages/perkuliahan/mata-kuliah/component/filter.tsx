import { SelectControl } from "@/components/forms/select-control";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useApiQuery } from "@/hooks/use-api-query";
import { ENDPOINT, type FilterParams, type Params } from "../utils";

interface Referensi {
   id: string;
   nama: string;
}

interface Pilihan {
   tahun_kurikulum: number[];
   program_studi: Referensi[];
   kelompok: Referensi[];
}

/** Select tidak menerima nilai kosong, jadi "Semua ..." memakai nilai tersendiri. */
const SEMUA = "semua";

const toOptions = (data: Referensi[] = []) => data.map(({ id, nama }) => ({ value: id, label: nama }));

export default function Filter({ params, search, setSearch, handleSearch, setParams }: FilterParams) {
   // Permintaan yang sama dengan pilihan periode, jadi tidak dikirim dua kali.
   const { data } = useApiQuery<{ filter: Pilihan }>({ url: `${ENDPOINT}/options`, options: { enabled: true } });
   const pilihan = data?.filter;

   const select = (kunci: keyof Params, label: string, options: Array<{ value: string; label: string }>) => (
      <div className="col-12 col-md-3">
         <SelectControl
            aria-label={label}
            disabled={!pilihan}
            value={params[kunci] || SEMUA}
            onChange={(value) => setParams({ [kunci]: value === SEMUA ? "" : value })}
            options={[{ value: SEMUA, label: `Semua ${label}` }, ...options]}
         />
      </div>
   );

   return (
      <div className="row">
         <form
            className="col-12 col-md-3"
            onSubmit={(event) => {
               event.preventDefault();
               handleSearch();
            }}
         >
            <InputGroup>
               <InputGroupInput
                  aria-label="Cari kode atau nama mata kuliah"
                  placeholder="Kode/nama..."
                  maxLength={100}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
               />
               <InputGroupAddon align="inline-end">
                  <InputGroupButton type="submit" variant="secondary">
                     Cari
                  </InputGroupButton>
               </InputGroupAddon>
            </InputGroup>
         </form>
         {select(
            "tahun_kurikulum",
            "kurikulum",
            (pilihan?.tahun_kurikulum ?? []).map((tahun) => ({ value: String(tahun), label: String(tahun) })),
         )}
         {select("id_program_studi", "prodi", toOptions(pilihan?.program_studi))}
         {select("id_kelompok_matakuliah", "kelompok", toOptions(pilihan?.kelompok))}
      </div>
   );
}
