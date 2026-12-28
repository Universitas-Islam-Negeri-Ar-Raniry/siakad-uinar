import { Card, CardContent } from "@/components/ui/card";
import type { ReactNode } from "react";

type Props = { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode };

export function StatCard({ label, value, hint, icon }: Readonly<Props>) {
   return (
      <Card className="py-4">
         <CardContent className="flex items-start justify-between gap-3 px-4">
            <div className="min-w-0">
               <p className="text-muted-foreground truncate text-xs">{label}</p>
               <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
               {hint && <p className="text-muted-foreground mt-0.5 text-xs">{hint}</p>}
            </div>
            {icon && (
               <span className="text-muted-foreground shrink-0" aria-hidden="true">
                  {icon}
               </span>
            )}
         </CardContent>
      </Card>
   );
}
