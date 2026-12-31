import { Check, Clock, X, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type Status = "DIAJUKAN" | "AKTIF" | "REVISI" | "DITOLAK";

type StatusBadgeProps = {
   status: Status | string | null | undefined;
};

export function StatusProposalBadge({ status }: StatusBadgeProps) {
   switch (status) {
      case "DIAJUKAN":
         return (
            <Badge variant="default" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
               <Clock className="text-blue-600" />
               Diajukan
            </Badge>
         );

      case "AKTIF":
         return (
            <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
               <Check className="text-emerald-600" />
               Aktif
            </Badge>
         );

      case "REVISI":
         return (
            <Badge variant="default" className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100">
               <RefreshCw className="text-amber-600" />
               Revisi
            </Badge>
         );

      case "DITOLAK":
         return (
            <Badge variant="default" className="border-red-200 bg-red-100 text-red-700 hover:bg-red-100">
               <X className="text-red-600" />
               Ditolak
            </Badge>
         );

      default:
         return (
            <Badge variant="secondary" className="text-muted-foreground">
               -
            </Badge>
         );
   }
}
