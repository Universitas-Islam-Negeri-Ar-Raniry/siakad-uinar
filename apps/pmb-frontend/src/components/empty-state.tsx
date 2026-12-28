import type { ReactNode } from "react";
import { InboxIcon } from "lucide-react";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

interface EmptyStateProps {
   title: string;
   description?: string;
   action?: ReactNode;
   icon?: ReactNode;
}

export default function EmptyState({ title, description, action, icon }: EmptyStateProps) {
   return (
      <Empty className="rounded-2xl border border-dashed py-12">
         <EmptyHeader>
            <EmptyMedia variant="icon">{icon ?? <InboxIcon />}</EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            {description && <EmptyDescription>{description}</EmptyDescription>}
         </EmptyHeader>
         {action && <EmptyContent>{action}</EmptyContent>}
      </Empty>
   );
}
