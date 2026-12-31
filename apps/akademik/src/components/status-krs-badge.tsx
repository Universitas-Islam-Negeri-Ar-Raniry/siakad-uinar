import { CheckCircle2, FilePen, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { StatusKrs } from "@/lib/types/status_krs";

type StatusKrsBadgeProps = {
   status: StatusKrs | "" | null | undefined;
};

export function StatusKrsBadge({ status }: StatusKrsBadgeProps) {
   if (!status) {
      return null;
   }

   if (status === "DISETUJUI") {
      return (
         <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
            <CheckCircle2 className="text-emerald-600" />
            Disetujui
         </Badge>
      );
   }

   if (status === "PENGAJUAN") {
      return (
         <Badge variant="default" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
            <Send className="text-blue-600" />
            Pengajuan
         </Badge>
      );
   }

   return (
      <Badge variant="secondary" className="text-muted-foreground">
         <FilePen />
         Draft
      </Badge>
   );
}
