import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { formatAngka } from "../../utils";

const config = { jumlah: { label: "Pendaftar", color: "var(--chart-3)" } } satisfies ChartConfig;

/** Bar vertikal satu seri dengan label angka di atas; banyak bar → lebar minimum, digulir horizontal. */
export function BarVertikal({ items }: Readonly<{ items: { label: string; jumlah: number }[] }>) {
   if (items.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;

   return (
      <div className="overflow-x-auto">
         <ChartContainer config={config} className="aspect-auto h-64 w-full" style={{ minWidth: Math.max(280, items.length * 44) }}>
            <BarChart data={items} margin={{ top: 20 }}>
               <CartesianGrid vertical={false} />
               <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 13)}…` : v)}
               />
               <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
               <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
               <Bar dataKey="jumlah" fill="var(--color-jumlah)" radius={[4, 4, 0, 0]}>
                  <LabelList
                     dataKey="jumlah"
                     position="top"
                     className="fill-foreground text-xs"
                     formatter={(v) => formatAngka(Number(v))}
                  />
               </Bar>
            </BarChart>
         </ChartContainer>
      </div>
   );
}
