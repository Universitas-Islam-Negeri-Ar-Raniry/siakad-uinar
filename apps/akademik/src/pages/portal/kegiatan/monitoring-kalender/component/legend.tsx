import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Info } from "lucide-react";
import { statusConfig, type CalendarStatus } from "../utils";
import { cn } from "@/lib/utils";

export default function Legend() {
   return (
      <Card>
         <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
               <Info className="size-4 text-muted-foreground" />
               Keterangan Status
            </div>
            <div className="flex flex-wrap gap-2">
               {(Object.entries(statusConfig) as [CalendarStatus, (typeof statusConfig)[CalendarStatus]][]).map(([key, config]) => {
                  const Icon = config.icon;

                  return (
                     <Badge key={key} variant="outline" className={cn("gap-1.5 font-normal", config.className)}>
                        <Icon className="size-3.5" />
                        {config.label}
                     </Badge>
                  );
               })}
            </div>
         </CardContent>
      </Card>
   );
}
