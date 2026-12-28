import { Link } from "react-router-dom";
import { formatTanggal } from "@/lib/domain/format";
import type { PengumumanPmb } from "@/lib/types";

export default function PengumumanCard({ item }: { item: PengumumanPmb }) {
   return (
      <article className="relative rounded-2xl border bg-card p-5 transition hover:border-primary/40 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
         <time dateTime={item.tanggal} className="text-xs text-muted-foreground">
            {formatTanggal(item.tanggal)}
         </time>
         <h3 className="mt-1 font-semibold leading-snug">
            <Link to={`/pengumuman/${item.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
               {item.judul}
            </Link>
         </h3>
         <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.ringkasan}</p>
      </article>
   );
}
