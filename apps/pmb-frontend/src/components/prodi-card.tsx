import { ArrowRightIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { ringkasanProdi } from "@/lib/domain/prodi";
import type { ProdiPublik } from "@/lib/types";
import AkreditasiBadge from "./akreditasi-badge";

export default function ProdiCard({ prodi }: { prodi: ProdiPublik }) {
   const ringkasan = ringkasanProdi(prodi);
   return (
      <article className="group relative flex flex-col gap-3 rounded-2xl border bg-card p-5 transition hover:border-primary/40 hover:shadow-sm has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
         <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{prodi.jenjang}</Badge>
            <AkreditasiBadge akreditasi={prodi.akreditasi} />
         </div>
         <div>
            <h3 className="font-semibold leading-snug">
               <Link to={`/program-studi/${prodi.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {prodi.nama}
               </Link>
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{prodi.fakultas.nama}</p>
         </div>
         {ringkasan && <p className="line-clamp-3 text-sm text-muted-foreground">{ringkasan}</p>}
         <span className="mt-auto flex items-center gap-1 pt-1 text-sm font-medium text-primary">
            Lihat detail
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
         </span>
      </article>
   );
}
