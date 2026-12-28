import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

const config = { jumlah: { label: "Jumlah", color: "var(--chart-3)" } } satisfies ChartConfig;

export function Histogram({ items }: Readonly<{ items: { label: string; jumlah: number }[] }>) {
   if (items.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;

   return (
      <ChartContainer config={config} className="aspect-auto h-56 w-full">
         <BarChart data={items} barCategoryGap={2}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={8} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey="jumlah" fill="var(--color-jumlah)" radius={[4, 4, 0, 0]} />
         </BarChart>
      </ChartContainer>
   );
}
