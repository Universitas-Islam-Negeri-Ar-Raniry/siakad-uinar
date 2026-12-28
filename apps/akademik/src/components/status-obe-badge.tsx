import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusBadge = {
   status: string | boolean | null | undefined;
};

export function StatusOBEBadge({ status }: StatusBadge) {
   const isAktif = status === "OBE" || status === true;

   return isAktif ? (
      <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
         <Check className="text-emerald-600" />
         OBE
      </Badge>
   ) : (
      <Badge variant="secondary" className="text-muted-foreground">
         <X className="text-red-500" />
         NON OBE
      </Badge>
   );
}
