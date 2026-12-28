import { ArrowRightIcon, CalendarRangeIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { getStatusPeriode } from "@/lib/domain/periode";
import { formatTanggal } from "@/lib/domain/format";
import type { PeriodePendaftaranPublik } from "@/lib/types";
import StatusPeriodeBadge from "./status-periode-badge";

export default function PeriodeCard({ periode }: { periode: PeriodePendaftaranPublik }) {
   return (
      <article className="group relative flex flex-col gap-3 rounded-2xl border bg-card p-5 transition hover:border-primary/40 hover:shadow-sm has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
         <div className="flex items-start justify-between gap-3">
            <div>
               <h3 className="font-semibold leading-snug">
                  <Link to={`/jalur-seleksi/${periode.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                     {periode.jalur.nama}
                  </Link>
               </h3>
               <p className="text-sm text-muted-foreground">
                  {periode.gelombang} · {periode.sistem_kuliah}
               </p>
            </div>
            <StatusPeriodeBadge status={getStatusPeriode(periode)} className="shrink-0" />
         </div>
         <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{periode.jenjang}</Badge>
            {periode.buka_kip_kuliah && <Badge variant="secondary">KIP Kuliah</Badge>}
            {periode.buka_beasiswa && <Badge variant="secondary">Beasiswa</Badge>}
         </div>
         <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarRangeIcon className="size-4 shrink-0" aria-hidden />
            {formatTanggal(periode.tanggal_mulai)} – {formatTanggal(periode.tanggal_berakhir)}
         </p>
         <span className="mt-auto flex items-center gap-1 pt-1 text-sm font-medium text-primary">
            Lihat detail
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
         </span>
      </article>
   );
}
