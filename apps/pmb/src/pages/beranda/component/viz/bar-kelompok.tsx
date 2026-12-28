import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import type { ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { formatAngka } from "../../utils";

type Seri = { kunci: string; label: string; warna: string };
type Baris = { label: string } & Record<string, string | number | null>;

type Props = {
   data: Baris[];
   /** Maksimal 2 seri, digambar berdampingan per kategori. */
   seri: Seri[];
   /** Isi tambahan di bawah angka tooltip (mis. persen dari peminat). */
   tooltipExtra?: (baris: Baris, seri: Seri) => ReactNode;
   /** Lebar minimum chart (px); di bawah itu kartu bisa digulir horizontal. */
   lebarMin?: number;
};

/** Bar vertikal berkelompok dengan label angka di atas bar dan legenda di bawah. */
export function BarKelompok({ data, seri, tooltipExtra, lebarMin = 640 }: Readonly<Props>) {
   if (data.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;
   const config = Object.fromEntries(seri.map((s) => [s.kunci, { label: s.label, color: s.warna }])) satisfies ChartConfig;

   return (
      <div className="flex flex-col gap-3">
         <div className="overflow-x-auto">
            <ChartContainer config={config} className="aspect-auto h-72 w-full" style={{ minWidth: lebarMin }}>
               <BarChart data={data} margin={{ top: 20 }} barCategoryGap="20%">
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} interval={0} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
                  <ChartTooltip
                     cursor={false}
                     content={({ active, payload }) => {
                        const baris = payload?.[0]?.payload as Baris | undefined;
                        if (!active || !baris) return null;
                        return (
                           <div className="bg-background grid min-w-40 gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl">
                              <p className="font-medium">{baris.label}</p>
                              {seri.map((s) =>
                                 baris[s.kunci] === null ? null : (
                                    <div key={s.kunci} className="flex flex-col">
                                       <div className="flex items-center gap-2">
                                          <span
                                             className="size-2.5 shrink-0 rounded-sm"
                                             style={{ backgroundColor: s.warna }}
                                             aria-hidden="true"
                                          />
                                          <span className="text-muted-foreground flex-1">{s.label}</span>
                                          <span className="font-medium tabular-nums">{formatAngka(Number(baris[s.kunci]))}</span>
                                       </div>
                                       {tooltipExtra && <span className="text-muted-foreground pl-4.5">{tooltipExtra(baris, s)}</span>}
                                    </div>
                                 ),
                              )}
                           </div>
                        );
                     }}
                  />
                  {seri.map((s) => (
                     <Bar key={s.kunci} dataKey={s.kunci} fill={s.warna} radius={[4, 4, 0, 0]}>
                        <LabelList
                           dataKey={s.kunci}
                           position="top"
                           className="fill-foreground text-xs"
                           formatter={(v) => formatAngka(Number(v))}
                        />
                     </Bar>
                  ))}
               </BarChart>
            </ChartContainer>
         </div>
         <ul className="flex flex-wrap items-center justify-center gap-4 text-sm">
            {seri.map((s) => (
               <li key={s.kunci} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: s.warna }} aria-hidden="true" />
                  {s.label}
               </li>
            ))}
         </ul>
      </div>
   );
}
