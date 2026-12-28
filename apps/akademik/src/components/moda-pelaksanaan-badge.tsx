import { Monitor, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ModaPelaksanaanBadgeProps = {
   moda: string | null | undefined;
};

export function ModaPelaksanaanBadge({ moda }: ModaPelaksanaanBadgeProps) {
   if (moda === "DARING") {
      return (
         <Badge variant="default" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
            <Monitor className="text-blue-600" />
            Daring
         </Badge>
      );
   }

   if (moda === "LURING") {
      return (
         <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
            <Users className="text-emerald-600" />
            Luring
         </Badge>
      );
   }

   return (
      <Badge variant="secondary" className="text-muted-foreground">
         Tidak Diketahui
      </Badge>
   );
}
