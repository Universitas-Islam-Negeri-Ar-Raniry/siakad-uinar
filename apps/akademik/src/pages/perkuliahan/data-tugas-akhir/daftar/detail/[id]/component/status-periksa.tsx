import { Badge } from "@/components/ui/badge";
import type { IyaTidak } from "@/lib/types/iya_tidak";
import { Check, Clock, X } from "lucide-react";
import { statusPeriksa } from "../../../syarat";

const tampilan = {
   SETUJU: { icon: Check, className: "border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100" },
   TOLAK: { icon: X, className: "border-red-200 bg-red-100 text-red-700 hover:bg-red-100" },
   MENUNGGU: { icon: Clock, className: "border-amber-200 bg-amber-100 text-amber-800 hover:bg-amber-100" },
} as const;

type Props = {
   nilai?: IyaTidak;
   catatan?: string;
   labelSetuju: string;
   labelTolak: string;
};

export default function StatusPeriksaBadge({ nilai, catatan, labelSetuju, labelTolak }: Readonly<Props>) {
   const status = statusPeriksa(nilai, catatan);
   const { icon: Icon, className } = tampilan[status];
   const label = { SETUJU: labelSetuju, TOLAK: labelTolak, MENUNGGU: "Menunggu" }[status];

   return (
      <div className="space-y-1">
         <Badge className={className}>
            <Icon /> {label}
         </Badge>
         {status === "TOLAK" && <p className="text-muted-foreground min-w-40 whitespace-pre-line wrap-anywhere">{catatan}</p>}
      </div>
   );
}
