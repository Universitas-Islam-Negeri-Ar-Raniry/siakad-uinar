import { Check, FilePenLine } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type StatusPublishBadgeProps = {
   status: "PUBLISH" | "DRAFT" | null | undefined;
};

export function StatusPublishBadge({ status }: StatusPublishBadgeProps) {
   const isPublish = status === "PUBLISH";

   return isPublish ? (
      <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
         <Check className="text-emerald-600" />
         Publish
      </Badge>
   ) : (
      <Badge variant="secondary" className="text-muted-foreground">
         <FilePenLine className="text-amber-500" />
         Draft
      </Badge>
   );
}
