import type { Dispatch, SetStateAction } from "react";

export const endpoint = "/data-pelengkap/perguruan-tinggi/ruang-kuliah";

export const defaultParams = {
   search: "",
};

export type Params = typeof defaultParams;

export interface FilterParams {
   search: string;
   handleSearch: () => void;
   setSearch: Dispatch<SetStateAction<string>>;
}
