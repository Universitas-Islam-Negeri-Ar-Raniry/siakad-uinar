import { useQuery } from "@tanstack/react-query";
import type { ProdiPublik } from "@/lib/types";
import { fetchData } from "./fetcher";
import { qk } from "./query-keys";

export function getProdiList(): Promise<ProdiPublik[]> {
   return fetchData<ProdiPublik[]>({ path: "/public/prodi", validateData: Array.isArray });
}

export function getProdiById(id: string): Promise<ProdiPublik | null> {
   return fetchData<ProdiPublik>({
      path: `/public/prodi/${encodeURIComponent(id)}`,
      nullOn404: true,
      validateData: (value) => typeof value === "object" && value !== null && !Array.isArray(value),
   });
}

export function useProdiList() {
   return useQuery({ queryKey: qk.prodi, queryFn: getProdiList });
}

export function useProdi(id: string) {
   return useQuery({ queryKey: qk.prodiDetail(id), queryFn: () => getProdiById(id), enabled: id.length > 0 });
}
