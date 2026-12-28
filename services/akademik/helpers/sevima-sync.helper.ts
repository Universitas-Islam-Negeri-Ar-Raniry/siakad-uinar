import fs from "fs";
import path from "path";
import { sevimaRequest, sevimaRequestWithStatus } from "./sevima.helper";

const SYNC_STATE_PATH = path.join(__dirname, "../sevima-sync-state.json");

const SEVIMA_MAX_RETRIES = Number(process.env.SEVIMA_MAX_RETRIES ?? 10);
const SEVIMA_RETRY_BASE_DELAY_MS = Number(process.env.SEVIMA_RETRY_BASE_DELAY_MS ?? 1000);
const SEVIMA_MIN_REQUEST_INTERVAL_MS = Number(process.env.SEVIMA_MIN_REQUEST_INTERVAL_MS ?? 120);

type SyncState = {
   lastPage: Record<string, number>;
};

const MAX_KEY_INDEX = 20;
let currentKeyIndex = 1;

const rotateKey = () => {
   currentKeyIndex = (currentKeyIndex % MAX_KEY_INDEX) + 1;
};

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

let lastRequestAt = 0;

const throttleSevimaRequest = async (): Promise<void> => {
   const now = Date.now();
   const waitFor = Math.max(0, lastRequestAt + SEVIMA_MIN_REQUEST_INTERVAL_MS - now);
   if (waitFor > 0) {
      await sleep(waitFor);
   }
   lastRequestAt = Date.now();
};

const isTransientSevimaError = (message: string): boolean =>
   /429|5\d{2}|ECONNREFUSED|ETIMEDOUT|fetch failed|non-JSON response|invalid JSON|empty or truncated/i.test(message);

const getBackoffDelay = (attempt: number): number => SEVIMA_RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);

const requestWithRetry = async <T>(request: () => Promise<T>): Promise<T> => {
   for (let attempt = 1; attempt <= SEVIMA_MAX_RETRIES; attempt++) {
      try {
         await throttleSevimaRequest();
         return await request();
      } catch (error) {
         const message = error instanceof Error ? error.message : String(error);

         if (attempt >= SEVIMA_MAX_RETRIES || !isTransientSevimaError(message)) {
            throw error;
         }

         if (message.includes("429")) {
            rotateKey();
         }

         const backoff = getBackoffDelay(attempt);
         console.warn(
            `[SEVIMA] ${message} - retry ${attempt}/${SEVIMA_MAX_RETRIES} (backoff ${backoff}ms, keyIndex ${currentKeyIndex})...`,
         );
         await sleep(backoff);
      }
   }

   throw new Error("Sevima: max retries tercapai");
};

export const fetchSevimaWithRetry = async <T>(params: {
   endpoint: string;
   query?: Record<string, string | number | boolean | undefined>;
}): Promise<T> => {
   return requestWithRetry(() => sevimaRequest<T>({ ...params, keyIndex: currentKeyIndex }));
};

const fetchSevimaWithStatus = async <T>(params: {
   endpoint: string;
   query?: Record<string, string | number | boolean | undefined>;
}): Promise<{ status: number; data: T }> => {
   return requestWithRetry(() => sevimaRequestWithStatus<T>({ ...params, keyIndex: currentKeyIndex }));
};

export const readSyncState = (statePath?: string): SyncState => {
   const filePath = statePath ?? SYNC_STATE_PATH;
   try {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data);
   } catch {
      return { lastPage: {} };
   }
};

export const writeSyncState = (key: string, page: number, statePath?: string) => {
   const filePath = statePath ?? SYNC_STATE_PATH;

   const state = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, "utf8")) : { lastPage: {} };

   state.lastPage[key] = page;

   fs.writeFileSync(filePath, JSON.stringify(state, null, 2));
};
