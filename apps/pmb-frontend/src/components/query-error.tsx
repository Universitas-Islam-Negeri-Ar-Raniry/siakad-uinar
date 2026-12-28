import { RefreshCwIcon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "./empty-state";

export default function QueryError({ onRetry }: { onRetry: () => void }) {
   return (
      <EmptyState
         icon={<TriangleAlertIcon />}
         title="Gagal memuat data"
         description="Periksa koneksi internetmu, lalu coba lagi."
         action={
            <Button variant="outline" onClick={onRetry}>
               <RefreshCwIcon data-icon="inline-start" aria-hidden />
               Coba lagi
            </Button>
         }
      />
   );
}
