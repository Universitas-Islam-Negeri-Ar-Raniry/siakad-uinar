import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { usePostMutation } from "@/hooks/use-post-mutation";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Download, KeyRound, Loader2, Pause, Play, Square } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { SyncConfig } from "../sync-config";
import { statusLabel, statusVariant, type SyncStatus } from "../sync-job";
import { useStatusSinkron } from "../use-status-sinkron";
import PilihPeriode from "./pilih-periode";

const numberFormat = new Intl.NumberFormat("id-ID");

type ErrorResponse = { message?: string };

export default function SyncItem({ title, description, icon: Icon, endpoint, satuan, pilihPeriode }: SyncConfig) {
   const { content, isLoading, refetch } = useStatusSinkron(endpoint);

   const [periode, setPeriode] = useState<string | null>(null);

   const status: SyncStatus = content.status ?? "idle";
   const totalPage = content.total_page ?? 0;
   const donePage = content.done_page ?? 0;
   const percent = totalPage > 0 ? Math.min(100, Math.round((donePage / totalPage) * 100)) : 0;

   const start = usePostMutation(endpoint);
   const pause = usePostMutation(`${endpoint}/pause`);
   const resume = usePostMutation(`${endpoint}/resume`);
   const cancel = usePostMutation(`${endpoint}/cancel`);

   const isActive = status === "queued" || status === "processing";
   // Halaman yang sudah tersimpan tidak perlu diunduh ulang.
   const canResume = status === "paused" || (status === "failed" && donePage > 0 && donePage < totalPage);
   const isMutating = start.isPending || pause.isPending || resume.isPending || cancel.isPending;

   const run = useCallback(
      (mutation: typeof start, payload: { id_periode?: string } = {}) => {
         mutation.mutate(
            payload,
            {
               onSuccess: (response: ErrorResponse) => {
                  toast.success(response?.message ?? "Berhasil");
                  void refetch();
               },
               onError: (error: ErrorResponse) => {
                  toast.error(error?.message ?? `Gagal memproses sinkronisasi ${title}.`);
                  void refetch();
               },
            },
         );
      },
      [refetch, title],
   );

   const showProgress = status !== "idle" && totalPage > 0;

   return (
      <Skeleton loading={isLoading} name="sync_item" select="viewport" className="h-full [&>[data-boneyard-content]]:h-full">
         <Item variant="outline" role="listitem" className="h-full content-between items-start">
            <ItemMedia className="size-10 rounded-2xl bg-muted">
               <Icon className="size-5" aria-hidden />
            </ItemMedia>
            <ItemContent className="min-w-0">
               <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <ItemTitle>{title}</ItemTitle>
                  <Badge variant={statusVariant[status]}>
                     {isActive && <Loader2 className="animate-spin" />}
                     {statusLabel[status]}
                  </Badge>
               </div>
               <ItemDescription className="line-clamp-none">{description}</ItemDescription>
               {showProgress && (
                  <div className="mt-1.5 flex flex-col gap-2">
                     <div
                        role="progressbar"
                        aria-label={`Progress sinkronisasi ${title}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        className="h-2 w-full overflow-hidden rounded-full bg-muted"
                     >
                        <div
                           className={cn(
                              "h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
                              status === "failed" ? "bg-destructive" : status === "paused" ? "bg-muted-foreground" : "bg-primary",
                           )}
                           style={{ width: `${percent}%` }}
                        />
                     </div>
                     <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>
                           Halaman {numberFormat.format(donePage)} / {numberFormat.format(totalPage)} ({percent}%)
                        </span>
                        <span>
                           {numberFormat.format(content.saved_data ?? 0)}{" "}
                           {satuan ?? `/ ${numberFormat.format(content.total_data ?? 0)} data tersimpan`}
                        </span>
                     </div>
                     {content.active_key && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                           <KeyRound className="size-3.5" aria-hidden />
                           <span>
                              Key <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">{content.active_key}</code>
                              {(content.key_count ?? 0) > 0 && ` (${content.key_index}/${content.key_count})`}
                           </span>
                           {status === "processing" && content.waiting_rate_limit && <Badge variant="secondary">Menunggu rate limit</Badge>}
                        </div>
                     )}
                     {(content.message || (content.failed_pages?.length ?? 0) > 0) && (
                        <p className={cn("text-xs", status === "failed" ? "text-destructive" : "text-muted-foreground")}>
                           {content.message}
                           {(content.failed_pages?.length ?? 0) > 0 && ` · Halaman gagal: ${content.failed_pages?.slice(0, 10).join(", ")}`}
                           {(content.failed_pages?.length ?? 0) > 10 && "…"}
                        </p>
                     )}
                  </div>
               )}
            </ItemContent>
            <ItemActions className="basis-full flex-wrap justify-end">
               {isActive && (
                  <Button size="sm" variant="outline" onClick={() => run(pause)} disabled={isMutating}>
                     <Pause />
                     Pause
                  </Button>
               )}
               {canResume && (
                  <Button size="sm" onClick={() => run(resume)} disabled={isMutating}>
                     <Play />
                     Lanjutkan
                  </Button>
               )}
               {(isActive || status === "paused") && (
                  <Button size="sm" variant="destructive" onClick={() => run(cancel)} disabled={isMutating}>
                     <Square />
                     Batal
                  </Button>
               )}
               {!isActive && status !== "paused" && (
                  <>
                     {pilihPeriode && <PilihPeriode endpoint={endpoint} value={periode} onChange={setPeriode} disabled={isMutating} />}
                     <Button
                        size="sm"
                        variant={canResume ? "outline" : "default"}
                        onClick={() => run(start, periode ? { id_periode: periode } : {})}
                        disabled={isMutating || (pilihPeriode && !periode)}
                     >
                        {start.isPending ? <Loader2 className="animate-spin" /> : <Download />}
                        Download
                     </Button>
                  </>
               )}
            </ItemActions>
         </Item>
      </Skeleton>
   );
}
