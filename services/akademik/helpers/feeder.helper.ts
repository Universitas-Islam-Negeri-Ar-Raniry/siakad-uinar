import fs from "fs";
import path from "path";

const BASE_URL = process.env.FEEDER_BASE_URL ?? "https://ar-raniry.feeder-cloud.com/ws/live2.php";

const SYNC_STATE_PATH = path.join(__dirname, "../feeder-sync-state.json");

type SyncState = {
   lastPage: Record<string, number>;
};

interface FeederToken {
   token: string;
   expiresAt: number;
}

interface FeederPagination {
   limit?: number;
   offset?: number;
}

interface FeederRequestOptions {
   act: string;
   filter?: string;
   order?: string;
   pagination?: FeederPagination;
   params?: Record<string, string | number | boolean | undefined>;
}

interface FeederResponse<T = unknown> {
   error_code: number;
   error_desc: string;
   data: T;
}

let cachedToken: FeederToken | null = null;

function getCredentials(): { username: string; password: string } {
   const username = process.env.FEEDER_USERNAME;
   const password = process.env.FEEDER_PASSWORD;

   if (!username || !password) {
      throw new Error("Feeder PDDikti credentials not configured");
   }

   return { username, password };
}

function isTokenValid(token: FeederToken): boolean {
   const BUFFER_MS = 60_000;
   return Date.now() < token.expiresAt - BUFFER_MS;
}

async function fetchToken(): Promise<string> {
   if (cachedToken && isTokenValid(cachedToken)) {
      return cachedToken.token;
   }

   const { username, password } = getCredentials();

   const response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
         act: "GetToken",
         username,
         password,
      }),
   });

   if (!response.ok) {
      throw new Error(`Feeder token request failed: HTTP ${response.status}`);
   }

   const result = (await response.json()) as FeederResponse<{ token: string; token_exp: number }>;

   if (result.error_code !== 0 || !result.data?.token) {
      throw new Error(result.error_desc || "Feeder token response missing token");
   }

   const EXPIRY_MS = 3_600_000;
   cachedToken = {
      token: result.data.token,
      expiresAt: Date.now() + EXPIRY_MS,
   };

   return cachedToken.token;
}

export async function feederRequest<T = unknown>({
   act,
   filter = "",
   order = "",
   pagination = {},
   params = {},
}: FeederRequestOptions): Promise<T> {
   const token = await fetchToken();

   const body: Record<string, string | number | boolean> = {
      act,
      token,
      filter,
      order,
      limit: pagination.limit ?? 100,
      offset: pagination.offset ?? 0,
      ...params,
   };

   const response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
   });

   if (!response.ok) {
      throw new Error(`Feeder request failed: HTTP ${response.status}`);
   }

   const result = (await response.json()) as FeederResponse<T>;

   if (result.error_code !== 0) {
      throw new Error(result.error_desc || "Feeder API returned an error");
   }

   return result.data;
}

function invalidateToken(): void {
   cachedToken = null;
}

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

   const raw = fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, "utf8")) : {};
   const state = { lastPage: typeof raw.lastPage === "object" && raw.lastPage !== null ? raw.lastPage : {} };

   state.lastPage[key] = page;

   fs.writeFileSync(filePath, JSON.stringify(state, null, 2));
};
