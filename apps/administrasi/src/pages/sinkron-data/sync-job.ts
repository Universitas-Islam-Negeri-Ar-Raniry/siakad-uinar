export type SyncStatus = "idle" | "queued" | "processing" | "paused" | "completed" | "failed" | "cancelled";

export type SyncJob = {
   status: SyncStatus;
   total_page: number;
   done_page: number;
   total_data: number;
   saved_data: number;
   failed_pages: number[];
   message: string | null;
   started_by: string | null;
   started_at: string | null;
   finished_at: string | null;
   active_key?: string | null;
   key_index?: number;
   key_count?: number;
   waiting_rate_limit?: boolean;
};

export const statusLabel: Record<SyncStatus, string> = {
   idle: "Belum dijalankan",
   queued: "Dalam antrean",
   processing: "Berjalan",
   paused: "Dijeda",
   completed: "Selesai",
   failed: "Gagal",
   cancelled: "Dibatalkan",
};

export const statusVariant: Record<SyncStatus, "default" | "secondary" | "destructive" | "outline"> = {
   idle: "outline",
   queued: "secondary",
   processing: "default",
   paused: "secondary",
   completed: "default",
   failed: "destructive",
   cancelled: "outline",
};
