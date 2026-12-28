import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type SectionCardProps = {
   title: string;
   description?: ReactNode;
   linkTo?: string;
   linkLabel?: string;
   className?: string;
   children: ReactNode;
};

/** Kartu beranda: judul, tautan "lihat semua" opsional, dan isi. */
export function SectionCard({ title, description, linkTo, linkLabel, className, children }: Readonly<SectionCardProps>) {
   return (
      <Card className={cn("min-w-0", className)}>
         <CardHeader>
            <CardTitle>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
            {linkTo && linkLabel && (
               <CardAction>
                  <Button asChild variant="ghost" size="sm">
                     <Link to={linkTo}>
                        {linkLabel}
                        <ChevronRight data-icon="inline-end" />
                     </Link>
                  </Button>
               </CardAction>
            )}
         </CardHeader>
         <CardContent className="flex flex-1 flex-col">{children}</CardContent>
      </Card>
   );
}

export function ListSkeleton({ rows = 3 }: Readonly<{ rows?: number }>) {
   return (
      <div className="flex flex-col gap-4">
         {Array.from({ length: rows }, (_, index) => (
            <div key={index} className="flex items-center gap-3">
               <Skeleton className="size-10 rounded-full" />
               <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
               </div>
            </div>
         ))}
      </div>
   );
}

export function EmptyText({ children }: Readonly<{ children: ReactNode }>) {
   return <p className="text-muted-foreground py-6 text-center text-sm">{children}</p>;
}
