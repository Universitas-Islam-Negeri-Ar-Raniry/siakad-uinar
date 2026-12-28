import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type StatCardProps = {
   label: string;
   icon: LucideIcon;
   value: ReactNode;
   suffix?: ReactNode;
   footer?: ReactNode;
   loading?: boolean;
};

export function StatCard({ label, icon: Icon, value, suffix, footer, loading }: Readonly<StatCardProps>) {
   return (
      <Card>
         <CardContent className="flex flex-col gap-3">
            <div className="text-muted-foreground flex items-center justify-between">
               <span className="text-[13px]">{label}</span>
               <Icon className="size-4" aria-hidden="true" />
            </div>
            {loading ? (
               <>
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-4 w-32" />
               </>
            ) : (
               <>
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                     <span className="text-3xl leading-none font-semibold tracking-tight tabular-nums">{value}</span>
                     {suffix && <span className="text-muted-foreground">{suffix}</span>}
                  </div>
                  {footer && <div className="text-muted-foreground text-xs">{footer}</div>}
               </>
            )}
         </CardContent>
      </Card>
   );
}
