import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { LucideIcon } from "lucide-react";

/** Tab yang datanya belum tersimpan di model `pendaftar`. */
export default function BelumTersedia({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
   return (
      <Empty className="border border-dashed">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <Icon />
            </EmptyMedia>
            <EmptyTitle>Belum ada data {title.toLowerCase()}</EmptyTitle>
            <EmptyDescription>Data {title.toLowerCase()} untuk pendaftar ini belum tersedia.</EmptyDescription>
         </EmptyHeader>
      </Empty>
   );
}
