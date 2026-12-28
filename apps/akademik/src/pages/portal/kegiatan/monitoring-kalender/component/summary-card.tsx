import { Card, CardContent } from "@/components/ui/card";
import type { SummaryCardProps } from "../utils";
import { cn } from "@/lib/utils";

export default function SummaryCard({ title, value, description, icon: Icon, className }: SummaryCardProps) {
   return (
      <Card className={cn("transition-shadow hover:shadow-sm", className)}>
         <CardContent>
            <div className="flex items-start justify-between gap-3">
               <div>
                  <p className="text-sm text-muted-foreground"> {title} </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight"> {value} </p>
                  <p className="mt-1 text-xs text-muted-foreground"> {description} </p>
               </div>
               <div className="rounded-lg bg-muted p-2.5">
                  <Icon className="size-5 text-muted-foreground" />
               </div>
            </div>
         </CardContent>
      </Card>
   );
}
