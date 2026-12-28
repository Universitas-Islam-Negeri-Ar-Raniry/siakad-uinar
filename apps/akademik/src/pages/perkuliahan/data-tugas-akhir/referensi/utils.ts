export const endpoint = "/perkuliahan/data-tugas-akhir/referensi";

export interface FilterParams {
   search: string;
   setSearch: React.Dispatch<React.SetStateAction<string>>;
   handleSearch: () => void;
   params: Record<string, string>;
   setParams: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}
