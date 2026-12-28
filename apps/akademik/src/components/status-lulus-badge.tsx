import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusLulusBadgeProps = {
   status: "LULUS" | "TIDAK_LULUS" | "" | null | undefined;
};

export function StatusLulusBadge({ status }: StatusLulusBadgeProps) {
   if (!status) {
      return null;
   }

   const isLulus = status === "LULUS";

   return isLulus ? (
      <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
         <Check className="text-emerald-600" />
         Lulus
      </Badge>
   ) : (
      <Badge variant="secondary" className="text-muted-foreground">
         <X className="text-red-500" />
         Tidak Lulus
      </Badge>
   );
}
