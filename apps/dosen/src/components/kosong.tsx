import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export function Kosong({ title, description }: { title: string; description: string }) {
   return (
      <Empty className="border border-dashed">
         <EmptyHeader>
            <EmptyTitle>{title}</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
         </EmptyHeader>
      </Empty>
   );
}
