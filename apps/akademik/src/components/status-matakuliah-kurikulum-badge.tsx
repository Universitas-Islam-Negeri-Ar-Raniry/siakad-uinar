import { BookOpen, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type StatusMatakuliahKurikulumBadgeProps = {
   status: "WAJIB" | "PILIHAN" | "" | null | undefined;
};

export function StatusMatakuliahKurikulumBadge({ status }: StatusMatakuliahKurikulumBadgeProps) {
   if (!status) {
      return null;
   }

   const isWajib = status === "WAJIB";

   return isWajib ? (
      <Badge variant="default" className="border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100">
         <BookOpen className="text-blue-600" />
         Wajib
      </Badge>
   ) : (
      <Badge variant="secondary" className="border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100">
         <ListChecks className="text-amber-600" />
         Pilihan
      </Badge>
   );
}
