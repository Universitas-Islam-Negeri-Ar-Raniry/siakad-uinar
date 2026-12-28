import type { ReactNode } from "react";

export default function SectionHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
   return (
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
         <div>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
            {description && <p className="mt-1 text-muted-foreground">{description}</p>}
         </div>
         {action}
      </div>
   );
}
