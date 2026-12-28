import { cn } from "@/lib/utils";
import { useState } from "react";
import { formatAngka, formatPersen, type Dashboard } from "../utils";

/** Warna mengikuti status, bukan peringkat jumlah, supaya tidak berganti saat filter berubah. */
const WARNA: Record<string, string> = {
   A: "var(--kategori-1)",
   N: "var(--kategori-2)",
   U: "var(--kategori-3)",
   C: "var(--kategori-4)",
   M: "var(--kategori-5)",
   G: "var(--kategori-6)",
};
const URUTAN = Object.keys(WARNA);
const JARAK = 0.6;

const posisi = (id: string) => (URUTAN.includes(id) ? URUTAN.indexOf(id) : URUTAN.length);

type Props = Pick<Dashboard["mahasiswa"], "status" | "total">;

export default function DonatStatus({ status, total }: Readonly<Props>) {
   const [disorot, setDisorot] = useState<string | null>(null);

   const urut = [...status].sort((a, b) => posisi(a.id) - posisi(b.id));
   const irisan = urut.map((item, i) => ({
      ...item,
      warna: WARNA[item.id] ?? "var(--muted-foreground)",
      bagian: (item.jumlah / total) * 100,
      mulai: (urut.slice(0, i).reduce((jumlah, lain) => jumlah + lain.jumlah, 0) / total) * 100,
   }));
   const terpilih = irisan.find((item) => item.id === disorot);

   return (
      <div className="flex min-w-0 flex-col items-center gap-5 sm:flex-row">
         <div className="relative size-44 shrink-0">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
               {irisan.map((item) => (
                  <circle
                     key={item.id}
                     cx="50"
                     cy="50"
                     r="42"
                     fill="none"
                     pathLength={100}
                     stroke={item.warna}
                     strokeWidth="13"
                     strokeDasharray={`${item.bagian > JARAK * 2 ? item.bagian - JARAK : item.bagian} 100`}
                     strokeDashoffset={-item.mulai}
                     className={cn("transition-opacity", terpilih && terpilih.id !== item.id && "opacity-30")}
                     onPointerEnter={() => setDisorot(item.id)}
                     onPointerLeave={() => setDisorot(null)}
                  />
               ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-9 text-center">
               <span className="text-xl font-semibold tabular-nums">{formatAngka(terpilih?.jumlah ?? total)}</span>
               <span className="text-muted-foreground text-xs">
                  {terpilih ? `${terpilih.nama} ${formatPersen(terpilih.jumlah, total)}` : "mahasiswa"}
               </span>
            </div>
         </div>
         <ul className="flex w-full min-w-0 flex-1 flex-col gap-1">
            {irisan.map((item) => (
               <li
                  key={item.id}
                  className={cn("flex items-center gap-2 rounded-md px-1.5 py-1 text-sm", disorot === item.id && "bg-muted")}
                  onPointerEnter={() => setDisorot(item.id)}
                  onPointerLeave={() => setDisorot(null)}
               >
                  <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item.warna }} aria-hidden="true" />
                  <span className="min-w-0 flex-1">{item.nama}</span>
                  <span className="font-medium tabular-nums">{formatAngka(item.jumlah)}</span>
                  <span className="text-muted-foreground w-12 text-right tabular-nums">{formatPersen(item.jumlah, total)}</span>
               </li>
            ))}
         </ul>
      </div>
   );
}
