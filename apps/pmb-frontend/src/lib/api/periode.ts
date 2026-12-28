import { useQuery } from "@tanstack/react-query";
import type { PeriodePendaftaranPublik } from "@/lib/types";
import { selectPeriodeTampil } from "@/lib/domain/periode";
import { fetchData } from "./fetcher";
import { qk } from "./query-keys";

export async function getPeriodeList(): Promise<PeriodePendaftaranPublik[]> {
   // Disaring ulang di klien agar periode nonaktif tidak pernah tampil walau API mengirimnya.
   return selectPeriodeTampil(await fetchData<PeriodePendaftaranPublik[]>({ path: "/public/periode", validateData: Array.isArray }));
}

export async function getPeriodeById(id: string): Promise<PeriodePendaftaranPublik | null> {
   const periode = await fetchData<PeriodePendaftaranPublik>({
      path: `/public/periode/${encodeURIComponent(id)}`,
      nullOn404: true,
      validateData: (value) => typeof value === "object" && value !== null && !Array.isArray(value),
   });
   return periode && periode.status === "aktif" ? periode : null;
}

export function usePeriodeList() {
   return useQuery({ queryKey: qk.periode, queryFn: getPeriodeList });
}

export function usePeriode(id: string) {
   return useQuery({ queryKey: qk.periodeDetail(id), queryFn: () => getPeriodeById(id) });
}

/** Periode tampil yang salah satu jenis programnya membuka prodi tersebut. */
export function usePeriodeByProdi(idProdi: string) {
   return useQuery({
      queryKey: qk.periode,
      queryFn: getPeriodeList,
      select: (list) => list.filter((p) => p.program.some((g) => g.prodi.some((x) => x.id === idProdi))),
   });
}
