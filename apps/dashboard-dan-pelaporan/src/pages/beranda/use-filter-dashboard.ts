import { useApiQuery } from "@/hooks/use-api-query";
import { useSearchParams } from "react-router-dom";
import { endpoint, filterDariUrl, type Filter, type OpsiFilter } from "./utils";

/** Periode dan unit tersimpan di URL, sehingga ikut terbawa ke halaman detail. */
export function useFilterDashboard() {
   const [params, setParams] = useSearchParams();
   const queryOpsi = useApiQuery<{ data: OpsiFilter }>({ url: `${endpoint}/filter-options`, options: { enabled: true } });
   const opsi = queryOpsi.data?.data;
   const filter: Filter = opsi ? filterDariUrl(params, opsi) : { id_periode: null, unit: null };

   const ubahFilter = (kunci: "periode" | "unit", nilai: string | null) =>
      setParams(
         (lama) => {
            const baru = new URLSearchParams(lama);
            if (nilai) baru.set(kunci, nilai);
            else baru.delete(kunci);
            return baru;
         },
         { replace: true },
      );

   return { queryOpsi, opsi, filter, ubahFilter };
}
