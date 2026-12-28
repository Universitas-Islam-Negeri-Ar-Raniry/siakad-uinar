import { ChevronDownIcon } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { FaqItem } from "@/lib/content/faq";

export default function FaqList({ items }: { items: FaqItem[] }) {
   return (
      <div className="divide-y rounded-2xl border">
         {items.map((item) => (
            <Collapsible key={item.q} className="group">
               <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium hover:bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                  {item.q}
                  <ChevronDownIcon className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180" aria-hidden />
               </CollapsibleTrigger>
               <CollapsibleContent className="px-5 pb-4 text-sm text-muted-foreground">{item.a}</CollapsibleContent>
            </Collapsible>
         ))}
      </div>
   );
}
