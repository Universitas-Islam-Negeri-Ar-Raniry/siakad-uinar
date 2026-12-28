import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import type { SyncConfig } from "../sync-config";
import { Button } from "@/components/ui/button";
import { Download, Loader2, CheckCircle2, XCircle, StopCircle } from "lucide-react";
import { useCallback } from "react";
import { usePostMutation } from "@/hooks/use-post-mutation";
import { toast } from "sonner";
import { ButtonGroup } from "@/components/ui/button-group";

type SyncJob = {
   id: string;
   type: string;
   status: "queued" | "processing" | "completed" | "failed";
};

interface SyncItemsProps extends SyncConfig {
   activeJob?: SyncJob;
}

export default function SyncItems({ title, source, icon, endpoint, id, activeJob }: SyncItemsProps) {
   const Icon = icon;

   const { mutate: startSync, isPending } = usePostMutation(endpoint);

   const { mutate: cancelSync, isPending: isCancelling } = usePostMutation(`${endpoint}/${activeJob?.id}/cancel`);

   const handleDownload = useCallback(() => {
      startSync(
         { id },
         {
            onError: (error: { message?: string }) => {
               toast.error(error?.message ?? "Terjadi kesalahan");
            },
            onSuccess: () => {
               window.location.reload();
            },
         },
      );
   }, [startSync, id]);

   const handleCancel = useCallback(() => {
      cancelSync(undefined, {
         onSuccess: () => {
            toast.success("Sync dibatalkan.");
            window.location.reload();
         },
         onError: (error: { message?: string }) => {
            toast.error(error?.message ?? "Gagal membatalkan sync.");
         },
      });
   }, [cancelSync]);

   const isSyncing = isPending || isCancelling || activeJob?.status === "queued" || activeJob?.status === "processing";
   const isCompleted = activeJob?.status === "completed";
   const isFailed = activeJob?.status === "failed";

   return (
      <Item variant="outline" className="h-full">
         <ItemMedia variant="icon">
            <Icon />
         </ItemMedia>
         <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>Sumber : {source}</ItemDescription>
         </ItemContent>
         <ItemActions>
            <ButtonGroup>
               {(isSyncing || isCompleted || isFailed) && (
                  <Button size="sm" variant="destructive" onClick={handleCancel} disabled={!isSyncing || isCancelling}>
                     <StopCircle />
                     Batal
                  </Button>
               )}
               <Button
                  size="sm"
                  onClick={handleDownload}
                  disabled={isSyncing}
                  variant={isCompleted ? "default" : isFailed ? "destructive" : "default"}
               >
                  {isSyncing ? (
                     <Loader2 className="animate-spin" />
                  ) : isCompleted ? (
                     <CheckCircle2 />
                  ) : isFailed ? (
                     <XCircle />
                  ) : (
                     <Download />
                  )}
                  {isSyncing ? "Syncing..." : isCompleted ? "Done" : isFailed ? "Failed" : "Download"}
               </Button>
            </ButtonGroup>
         </ItemActions>
      </Item>
   );
}
