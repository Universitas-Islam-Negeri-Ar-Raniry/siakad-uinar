import { cn } from "@/lib/utils";
import { useState } from "react";
import { formatAngka, formatPersen, urutkanStatus, type Dashboard } from "../utils";

/** Warna mengikuti status, bukan peringkat jumlah, supaya tidak berganti saat filter berubah. */
const WARNA: Record<string, string> = {
   A: "var(--kategori-1)",
   N: "var(--kategori-2)",
   U: "var(--kategori-3)",
   C: "var(--kategori-4)",
   M: "var(--kategori-5)",
   G: "var(--kategori-6)",
};

const titik = (bagian: number) => {
   const sudut = bagian * 2 * Math.PI;
   return `${(50 + 49 * Math.sin(sudut)).toFixed(3)} ${(50 - 49 * Math.cos(sudut)).toFixed(3)}`;
};

type Props = Pick<Dashboard["mahasiswa"], "status" | "total">;

export default function PieStatus({ status, total }: Readonly<Props>) {
   const [disorot, setDisorot] = useState<string | null>(null);

   const urut = urutkanStatus(status);
   const irisan = urut.map((item, i) => {
      const mulai = urut.slice(0, i).reduce((jumlah, lain) => jumlah + lain.jumlah, 0) / total;
      const bagian = item.jumlah / total;
      return {
         ...item,
         warna: WARNA[item.id] ?? "var(--muted-foreground)",
         bagian,
         bidang: `M 50 50 L ${titik(mulai)} A 49 49 0 ${bagian > 0.5 ? 1 : 0} 1 ${titik(mulai + bagian)} Z`,
      };
   });

   return (
      <div className="flex min-w-0 flex-col items-center gap-4">
         <svg viewBox="0 0 100 100" className="w-full max-w-44" aria-hidden="true">
            {irisan.map((item) => {
               const props = {
                  fill: item.warna,
                  className: cn("stroke-card transition-opacity", disorot && disorot !== item.id && "opacity-30"),
                  onPointerEnter: () => setDisorot(item.id),
                  onPointerLeave: () => setDisorot(null),
               };
               // Busur satu putaran penuh berawal dan berakhir di titik yang sama, sehingga tidak tergambar.
               return item.bagian === 1 ? (
                  <circle key={item.id} cx="50" cy="50" r="49" {...props} />
               ) : (
                  <path key={item.id} d={item.bidang} strokeWidth={0.8} strokeLinejoin="round" {...props} />
               );
            })}
         </svg>
         <p className="text-center text-sm">
            <span className="font-semibold tabular-nums">{formatAngka(total)}</span>{" "}
            <span className="text-muted-foreground">mahasiswa</span>
         </p>
         <ul className="@container flex w-full flex-col gap-1 text-sm">
            {irisan.map((item) => (
               <li
                  key={item.id}
                  className={cn("flex items-baseline gap-2 rounded-md px-1.5 py-1", disorot === item.id && "bg-muted")}
                  onPointerEnter={() => setDisorot(item.id)}
                  onPointerLeave={() => setDisorot(null)}
               >
                  <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item.warna }} aria-hidden="true" />
                  {/* Kolom sempit: angka turun ke bawah nama, tetapi jumlah dan persentase tetap sebaris. */}
                  <span className="flex min-w-0 flex-1 flex-col @min-[15rem]:flex-row @min-[15rem]:justify-between @min-[15rem]:gap-2">
                     <span className="min-w-0">{item.nama}</span>
                     <span className="flex shrink-0 items-baseline justify-between tabular-nums">
                        <span className="font-medium">{formatAngka(item.jumlah)}</span>
                        <span className="text-muted-foreground w-13 text-right">{formatPersen(item.jumlah, total)}</span>
                     </span>
                  </span>
               </li>
            ))}
         </ul>
      </div>
   );
}
