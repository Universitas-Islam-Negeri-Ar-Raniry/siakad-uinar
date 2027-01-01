import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";

type DetailSectionProps = {
   icon: LucideIcon;
   title: string;
   description: string;
   /** Penanda di samping judul, misalnya badge "hari ini". */
   badge?: ReactNode;
   /** Tanpa isi, hanya header yang tampil. */
   children?: ReactNode;
};

/** Panel ber-border untuk satu kelompok data, dengan header ikon, judul, dan deskripsi. */
export function DetailSection({ icon: Icon, title, description, badge, children }: DetailSectionProps) {
   const titleId = useId();
   const descriptionId = useId();

   return (
      <section className="overflow-hidden rounded-lg border" aria-labelledby={titleId} aria-describedby={descriptionId}>
         <div className={cn("flex items-start gap-3 bg-muted/40 px-4 py-3", children && "border-b")}>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-background">
               <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
               <h3 id={titleId} className="flex flex-wrap items-center gap-2 font-medium">
                  {title}
                  {badge}
               </h3>
               <p id={descriptionId} className="text-sm text-muted-foreground">
                  {description}
               </p>
            </div>
         </div>
         {children && <div className="flex flex-col gap-3 p-4">{children}</div>}
      </section>
   );
}
