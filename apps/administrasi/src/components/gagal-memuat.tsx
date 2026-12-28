import { CloudAlert } from "lucide-react";
import { Button } from "./ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./ui/empty";

export function GagalMemuat({ title, onRetry }: { title: string; onRetry: () => void }) {
   return (
      <Empty role="alert">
         <EmptyHeader>
            <EmptyMedia variant="icon">
               <CloudAlert />
            </EmptyMedia>
            <EmptyTitle>{title} gagal dimuat</EmptyTitle>
            <EmptyDescription>Status dan data terbarunya belum diketahui.</EmptyDescription>
         </EmptyHeader>
         <EmptyContent>
            <Button onClick={onRetry}>Coba lagi</Button>
         </EmptyContent>
      </Empty>
   );
}
