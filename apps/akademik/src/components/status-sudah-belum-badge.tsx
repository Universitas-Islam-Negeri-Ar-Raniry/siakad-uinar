import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusSudahBelumBadge = {
   status: string | boolean | null | undefined;
};

export function StatusSudahBelumBadge({ status }: StatusSudahBelumBadge) {
   const isAktif = status === "SUDAH" || status === true;

   return isAktif ? (
      <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
         <Check className="text-emerald-600" />
         Sudah
      </Badge>
   ) : (
      <Badge variant="secondary" className="text-muted-foreground">
         <X className="text-red-500" />
         Belum
      </Badge>
   );
}
