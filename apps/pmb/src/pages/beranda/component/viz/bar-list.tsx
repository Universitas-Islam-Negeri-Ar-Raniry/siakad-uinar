import { formatAngka } from "../../utils";

type Props = {
   /** `id` (bila ada) jadi key baris; label bisa kembar antar baris. `teks` menggantikan `format(jumlah)` untuk baris itu (mis. "82/100"). */
   items: { id?: string; label: string; jumlah: number; teks?: string }[];
   format?: (jumlah: number) => string;
   /** Nilai penuh bar; bawaan = jumlah terbesar. */
   max?: number;
};

/** Key unik dari label: label kembar diberi urutan kemunculan (`label#2`), tanpa memakai indeks mentah. */
const kunciLabel = (items: { label: string }[], i: number) => {
   const urutan = items.slice(0, i).filter((item) => item.label === items[i].label).length;
   return urutan === 0 ? items[i].label : `${items[i].label}#${urutan + 1}`;
};

export function BarList({ items, format = formatAngka, max }: Readonly<Props>) {
   if (items.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;
   const penuh = max ?? Math.max(...items.map((item) => item.jumlah), 0);

   return (
      <ul className="flex flex-col gap-2">
         {items.map((item, i) => (
            <li key={item.id ?? kunciLabel(items, i)} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
               <span className="truncate text-sm" title={item.label}>
                  {item.label}
               </span>
               <span className="text-sm font-medium tabular-nums">{item.teks ?? format(item.jumlah)}</span>
               <div className="bg-muted col-span-2 h-2 overflow-hidden rounded-full">
                  <div
                     className="h-full rounded-full"
                     style={{
                        width: `${penuh > 0 ? Math.min(100, (item.jumlah / penuh) * 100) : 0}%`,
                        backgroundColor: "var(--chart-3)",
                     }}
                  />
               </div>
            </li>
         ))}
      </ul>
   );
}
