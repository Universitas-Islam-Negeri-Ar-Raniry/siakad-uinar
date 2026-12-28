import { cn } from "@/lib/utils";
import { formatIndeks, type IpsSemester } from "../utils";
import { EmptyText } from "./section-card";

const IP_MAKSIMUM = 4;

export function GrafikIps({ data }: Readonly<{ data: IpsSemester[] }>) {
   if (data.length === 0) {
      return <EmptyText>Belum ada indeks prestasi semester.</EmptyText>;
   }

   const label = data.map((item) => `${item.label}: ${formatIndeks(item.ips)}`).join("; ");
   const kolom = { gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` };

   return (
      <div className="flex flex-col gap-2">
         <div role="img" aria-label={`IPS per semester. ${label}`} className="grid h-40 items-end gap-3" style={kolom}>
            {data.map((item, index) => {
               const terakhir = index === data.length - 1;

               return (
                  <div key={item.id_periode} className="flex h-full flex-col items-center justify-end gap-1.5">
                     <span className={cn("text-xs tabular-nums", terakhir ? "font-semibold" : "font-medium")}>{formatIndeks(item.ips)}</span>
                     <div
                        className={cn("w-full rounded-t-xl rounded-b-sm", terakhir ? "bg-primary" : "bg-muted-foreground/30")}
                        style={{ height: `${Math.max(4, (item.ips / IP_MAKSIMUM) * 100)}%` }}
                     />
                  </div>
               );
            })}
         </div>
         <div className="text-muted-foreground grid gap-3 text-center text-xs" style={kolom} aria-hidden="true">
            {data.map((item) => (
               <span key={item.id_periode} className="truncate">
                  {item.label}
               </span>
            ))}
         </div>
      </div>
   );
}
