import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusTugasAkhir = "AKTIF" | "SELESAI" | "TIDAK_AKTIF";

type StatusTugasAkhirBadgeProps = {
   status: StatusTugasAkhir | string | null | undefined;
};

export function StatusTugasAkhirBadge({ status }: StatusTugasAkhirBadgeProps) {
   switch (status) {
      case "AKTIF":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Aktif
            </Badge>
         );

      case "SELESAI":
         return (
            <Badge variant="default" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
               <Check className="text-blue-600" />
               Selesai
            </Badge>
         );

      case "TIDAK_AKTIF":
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <X className="text-red-500" />
               Tidak Aktif
            </Badge>
         );

      default:
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               <X className="text-muted-foreground" />
               Tidak Diketahui
            </Badge>
         );
   }
}
