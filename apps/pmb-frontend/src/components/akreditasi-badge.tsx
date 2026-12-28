import { AwardIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Akreditasi } from "@/lib/types";

export default function AkreditasiBadge({ akreditasi }: { akreditasi: Akreditasi | null }) {
   if (!akreditasi) {
      return <Badge variant="outline" className="text-muted-foreground">Belum terakreditasi</Badge>;
   }
   const unggul = akreditasi === "Unggul" || akreditasi === "A";
   return (
      <Badge variant={unggul ? "default" : "secondary"}>
         <AwardIcon data-icon="inline-start" aria-hidden />
         {akreditasi}
      </Badge>
   );
}
