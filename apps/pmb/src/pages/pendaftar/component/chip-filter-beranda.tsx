import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import type { Params } from "./params-dari-url";

type Opsi = { id: string | number; nama: string };
type FilterOptions = { periode?: { id_periode: number | string; nama: string }[]; gelombang?: Opsi[]; jalur?: Opsi[] };

const namaDari = (daftar: Opsi[] | undefined, id: string) => daftar?.find((item) => String(item.id) === id)?.nama ?? id;

/** Penanda lingkup yang dibawa dari beranda; ✕ mengosongkan ketiga filter lingkup. */
export default function ChipFilterBeranda({ params, setParams }: { params: Params; setParams: Dispatch<SetStateAction<Params>> }) {
   const { content } = useGetQueryDetail({ endpoint: "/dashboard/filter-options", forceEnable: true });
   const { id_periode, id_gelombang, id_jalur_pendaftaran } = params;
   if (!id_periode && !id_gelombang && !id_jalur_pendaftaran) return null;

   const options = content as FilterOptions;
   const periode = options.periode?.find((item) => String(item.id_periode) === id_periode)?.nama ?? id_periode;
   const label = [
      id_periode && periode,
      id_gelombang && namaDari(options.gelombang, id_gelombang),
      id_jalur_pendaftaran && namaDari(options.jalur, id_jalur_pendaftaran),
   ]
      .filter(Boolean)
      .join(" · ");

   return (
      <Badge variant="secondary" className="mb-3 h-auto max-w-full gap-1 py-1 pr-1">
         <span className="truncate">Filter dari beranda: {label}</span>
         <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-5"
            aria-label="Hapus filter beranda"
            onClick={() => setParams((prev) => ({ ...prev, id_periode: "", id_gelombang: "", id_jalur_pendaftaran: "" }))}
         >
            <X aria-hidden />
         </Button>
      </Badge>
   );
}
