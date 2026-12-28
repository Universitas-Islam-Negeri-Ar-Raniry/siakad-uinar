import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusIyaBukanBadge = {
   status: string | boolean | null | undefined;
};

export function StatusIyaBukanBadge({ status }: StatusIyaBukanBadge) {
   const isAktif = status === "IYA" || status === true;

   return isAktif ? (
      <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
         <Check className="text-emerald-600" />
         Iya
      </Badge>
   ) : (
      <Badge variant="secondary" className="text-muted-foreground">
         <X className="text-red-500" />
         Bukan
      </Badge>
   );
}
