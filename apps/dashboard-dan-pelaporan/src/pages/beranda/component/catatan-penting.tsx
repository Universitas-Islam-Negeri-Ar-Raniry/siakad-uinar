import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export default function CatatanPenting({ children }: Readonly<{ children: ReactNode }>) {
   return (
      <p className="flex items-start gap-2 rounded-xl bg-amber-100 px-3 py-2 text-sm text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
         <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
         <span className="min-w-0">{children}</span>
      </p>
   );
}
