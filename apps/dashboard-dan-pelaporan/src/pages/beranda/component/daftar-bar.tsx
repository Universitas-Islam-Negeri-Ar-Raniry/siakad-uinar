import { formatAngka, formatPersen } from "../utils";

type Props = { items: { label: string; jumlah: number; redup?: boolean }[]; total: number };

/** Panjang bar = bagian dari `total`. Angka dan persen selalu tertulis, sehingga warna bukan satu-satunya penanda. */
export default function DaftarBar({ items, total }: Readonly<Props>) {
   return (
      <ul className="flex flex-col gap-3">
         {items.map(({ label, jumlah, redup }) => (
            <li key={label} className="flex flex-col gap-1.5 text-sm">
               <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0">{label}</span>
                  <span className="shrink-0 tabular-nums">
                     <span className="font-medium">{formatAngka(jumlah)}</span>
                     <span className="text-muted-foreground ml-2 inline-block w-12 text-right">{formatPersen(jumlah, total)}</span>
                  </span>
               </div>
               <div className="bg-muted h-2 overflow-hidden rounded-r-sm" aria-hidden="true">
                  <div
                     className={redup ? "bg-muted-foreground/50 h-full rounded-r-sm" : "bg-kategori-1 h-full rounded-r-sm"}
                     style={{ width: `${total > 0 ? (jumlah / total) * 100 : 0}%` }}
                  />
               </div>
            </li>
         ))}
      </ul>
   );
}
