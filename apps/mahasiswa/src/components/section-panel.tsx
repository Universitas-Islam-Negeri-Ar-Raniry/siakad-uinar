import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";

type SectionPanelProps = {
   icon: LucideIcon;
   title: string;
   description: string;
   /** Penanda di samping judul, misalnya badge "hari ini". */
   badge?: ReactNode;
   children?: ReactNode;
};

const SectionHeader = ({
   icon: Icon,
   title,
   description,
   badge,
   titleId,
   descriptionId,
   hasBody = true,
}: Omit<SectionPanelProps, "children"> & {
   titleId?: string;
   descriptionId: string;
   hasBody?: boolean;
}) => (
   <div className={cn("bg-muted/40 flex items-start gap-3 px-4 py-3", hasBody && "border-b")}>
      <div className="bg-background flex size-8 shrink-0 items-center justify-center rounded-md border">
         <Icon className="text-muted-foreground size-4" aria-hidden="true" />
      </div>
      <div className="space-y-0.5">
         <h3 id={titleId} className="flex flex-wrap items-center gap-2 font-medium">
            {title}
            {badge}
         </h3>
         <p id={descriptionId} className="text-muted-foreground text-sm">
            {description}
         </p>
      </div>
   </div>
);

/** Panel ber-border untuk satu kelompok field form, dengan header ikon, judul, dan deskripsi. */
export const FormSection = ({ icon, title, description, badge, children }: SectionPanelProps) => {
   const descriptionId = useId();

   return (
      <section className="overflow-hidden rounded-lg border">
         <SectionHeader icon={icon} title={title} description={description} badge={badge} descriptionId={descriptionId} />
         <FieldSet className="p-4" aria-describedby={descriptionId}>
            {/* Legend disembunyikan secara visual; judul sudah tampil di header panel. */}
            <FieldLegend className="sr-only">{title}</FieldLegend>
            <FieldGroup className="gap-3">{children}</FieldGroup>
         </FieldSet>
      </section>
   );
};

/**
 * Versi baca-saja dari FormSection untuk halaman list dan detail; isinya bukan input, jadi tanpa fieldset.
 * Tanpa children, hanya header yang tampil (mis. hari tanpa jadwal yang cukup dijelaskan lewat deskripsi).
 */
export const DetailSection = ({ icon, title, description, badge, children }: SectionPanelProps) => {
   const titleId = useId();
   const descriptionId = useId();
   const hasBody = children !== undefined && children !== null && children !== false;

   return (
      <section className="overflow-hidden rounded-lg border" aria-labelledby={titleId} aria-describedby={descriptionId}>
         <SectionHeader
            icon={icon}
            title={title}
            description={description}
            badge={badge}
            titleId={titleId}
            descriptionId={descriptionId}
            hasBody={hasBody}
         />
         {hasBody && <div className="flex flex-col gap-3 p-4">{children}</div>}
      </section>
   );
};
