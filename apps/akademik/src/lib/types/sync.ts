import type { LucideIcon } from "lucide-react";

export type SyncSource = "sevima" | "feeder";

export type SyncStatus = "idle" | "loading" | "success" | "error" | "cancelled";

export type SyncParamType = "text" | "select" | "combobox";

export interface SyncParamOption {
   readonly value: string;
   readonly label: string;
}

export interface SyncParam {
   readonly name: string;
   readonly label: string;
   readonly type: SyncParamType;
   readonly options?: readonly SyncParamOption[];
   readonly placeholder?: string;
   readonly required?: boolean;
}

export interface SyncConfig {
   readonly id: string;
   readonly title: string;
   readonly description: string;
   readonly source: SyncSource;
   readonly endpoint: string;
   readonly matcher: string;
   readonly icon: LucideIcon;
   readonly params?: readonly SyncParam[];
   readonly defaultParams?: Record<string, string>;
   readonly paginate?: boolean;
   readonly payloadKey?: string;
   readonly useProdiLoop?: boolean;
   readonly jobType?: string;
}

export interface SyncLogEntry {
   readonly id: string;
   readonly configId: string;
   readonly timestamp: Date;
   readonly status: SyncStatus;
   readonly duration: number;
   readonly message?: string;
   readonly recordCount?: number;
}

export interface SyncItemState {
   readonly status: SyncStatus;
   readonly startTime: number | null;
   readonly endTime: number | null;
   readonly error: string | null;
   readonly recordCount: number | null;
   readonly progress: {
      readonly fetched: number;
      readonly valid: number;
      readonly succeeded: number;
      readonly failed: number;
   } | null;
}

export interface SyncResponse {
   readonly success: boolean;
   readonly data?: {
      readonly message?: string;
      readonly record_count?: number;
   };
}

export interface SyncExecuteParams {
   readonly configId: string;
   readonly endpoint: string;
   readonly source: SyncSource;
   readonly matcher: string;
   readonly params?: Record<string, string>;
}

export type SyncJobStatusType = "queued" | "processing" | "completed" | "failed" | "cancelled";

export interface SyncJobStatus {
   readonly jobId: string;
   readonly type: string;
   readonly status: SyncJobStatusType;
   readonly progress: {
      readonly fetched: number;
      readonly valid: number;
      readonly succeeded: number;
      readonly failed: number;
   };
   readonly error: string | null;
   readonly createdAt: string;
   readonly startedAt: string | null;
   readonly completedAt: string | null;
}

export interface SyncEnqueueResponse {
   readonly success: boolean;
   readonly message: string;
   readonly data: {
      readonly jobId: string;
      readonly type: string;
      readonly status: string;
   };
}

export interface SyncCancelResponse {
   readonly success: boolean;
   readonly message: string;
   readonly data: {
      readonly jobId: string;
      readonly type: string;
      readonly status: string;
   };
}
