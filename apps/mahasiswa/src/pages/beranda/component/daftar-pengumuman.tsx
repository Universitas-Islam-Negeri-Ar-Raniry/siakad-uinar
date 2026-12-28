import { Badge } from "@/components/ui/badge";
import type { Pengumuman } from "@/lib/types/pengumuman";
import { Megaphone } from "lucide-react";
import { Link } from "react-router-dom";
import { getUnitName } from "../../jadwal/pengumuman/utils";
import { endpointPengumuman, formatTanggalPengumuman } from "../utils";
import { EmptyText } from "./section-card";

export function DaftarPengumuman({ data }: Readonly<{ data: Pengumuman[] }>) {
   if (data.length === 0) {
      return <EmptyText>Belum ada pengumuman.</EmptyText>;
   }

   return (
      <ul className="-mx-3 flex flex-col gap-1">
         {data.map((item) => (
            <li key={item.id}>
               <Link
                  to={`${endpointPengumuman}/detail/${item.id}`}
                  className="hover:bg-muted focus-visible:ring-ring/50 flex gap-3.5 rounded-2xl p-3 outline-none focus-visible:ring-3"
               >
                  <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-full">
                     <Megaphone className="size-4" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                     <span className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{item.judul}</span>
                        {item.prioritas === "IYA" && <Badge>Penting</Badge>}
                     </span>
                     <span className="text-muted-foreground text-xs">
                        {[getUnitName(item.fakultas, item.program_studi), formatTanggalPengumuman(item.create_at)].filter(Boolean).join(" · ")}
                     </span>
                  </span>
               </Link>
            </li>
         ))}
      </ul>
   );
}
