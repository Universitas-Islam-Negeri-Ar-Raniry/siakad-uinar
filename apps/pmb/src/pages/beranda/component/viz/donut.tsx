import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { ReactNode } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { formatAngka } from "../../utils";

const WARNA = ["var(--kategori-1)", "var(--kategori-2)", "var(--kategori-3)", "var(--kategori-4)", "var(--kategori-5)"];

type Props = { items: { label: string; jumlah: number }[]; center?: ReactNode; urutTetap?: boolean };

/**
 * Maksimal 5 kategori (sisanya digabung "Lainnya") dengan palet kategorikal `--kategori-*`.
 * `urutTetap` mempertahankan urutan masukan (tanpa sort jumlah). Legenda selalu menampilkan label, angka, dan persen.
 */
export function Donut({ items, center, urutTetap = false }: Readonly<Props>) {
   if (items.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;

   const urut = urutTetap ? items : [...items].sort((a, b) => b.jumlah - a.jumlah);
   const sisa = urut.slice(WARNA.length - 1).reduce((total, item) => total + item.jumlah, 0);
   const data = (urut.length > WARNA.length ? [...urut.slice(0, WARNA.length - 1), { label: "Lainnya", jumlah: sisa }] : urut).map(
      (item, i) => ({ ...item, fill: WARNA[i] }),
   );
   const total = data.reduce((sum, item) => sum + item.jumlah, 0);
   const config = Object.fromEntries(data.map((item) => [item.label, { label: item.label, color: item.fill }])) satisfies ChartConfig;

   return (
      <div className="flex flex-col items-center gap-4 sm:flex-row">
         <div className="relative size-40 shrink-0">
            <ChartContainer config={config} className="aspect-square size-40">
               <PieChart>
                  <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="label" />} />
                  <Pie data={data} dataKey="jumlah" nameKey="label" innerRadius={48} outerRadius={72} stroke="var(--card)" strokeWidth={2}>
                     {data.map((item) => (
                        <Cell key={item.label} fill={item.fill} />
                     ))}
                  </Pie>
               </PieChart>
            </ChartContainer>
            {center && <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center">{center}</div>}
         </div>
         <ul className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
            {data.map((item) => (
               <li key={item.label} className="flex items-center gap-2 text-sm">
                  <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: item.fill }} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate" title={item.label}>
                     {item.label}
                  </span>
                  <span className="font-medium tabular-nums">{formatAngka(item.jumlah)}</span>
                  <span className="text-muted-foreground w-12 text-right tabular-nums">
                     {total > 0 ? `${((item.jumlah / total) * 100).toFixed(1)}%` : "—"}
                  </span>
               </li>
            ))}
         </ul>
      </div>
   );
}
