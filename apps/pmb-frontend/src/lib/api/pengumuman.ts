import { useQuery } from "@tanstack/react-query";
import type { PengumumanPmb } from "@/lib/types";
import { fetchData } from "./fetcher";
import { qk } from "./query-keys";

export async function getPengumumanList(): Promise<PengumumanPmb[]> {
   const list = await fetchData<PengumumanPmb[]>({ path: "/public/pengumuman", validateData: Array.isArray });
   return [...list].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}

export function getPengumumanById(id: string): Promise<PengumumanPmb | null> {
   return fetchData<PengumumanPmb>({
      path: `/public/pengumuman/${encodeURIComponent(id)}`,
      nullOn404: true,
      validateData: (value) => typeof value === "object" && value !== null && !Array.isArray(value),
   });
}

export function usePengumumanList(limit?: number) {
   return useQuery({
      queryKey: qk.pengumuman,
      queryFn: getPengumumanList,
      select: (list) => (limit === undefined ? list : list.slice(0, limit)),
   });
}

export function usePengumuman(id: string) {
   return useQuery({ queryKey: qk.pengumumanDetail(id), queryFn: () => getPengumumanById(id) });
}
