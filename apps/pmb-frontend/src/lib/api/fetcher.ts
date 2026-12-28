import { API_URL } from "@/lib/env";

export class HttpError extends Error {
   readonly status: number;

   constructor(status: number, message: string) {
      super(message);
      this.name = "HttpError";
      this.status = status;
   }
}

interface FetchOptions {
   path: string;
   /** Untuk endpoint detail: 404 berarti data tidak ada, bukan gangguan. */
   nullOn404?: boolean;
   /** Pemeriksaan bentuk payload teratas dari endpoint. */
   validateData?: (value: unknown) => boolean;
}

/** Satu pintu pengambilan data dari API publik. */
export async function fetchData<T>(opts: FetchOptions & { nullOn404: true }): Promise<T | null>;
export async function fetchData<T>(opts: FetchOptions): Promise<T>;
export async function fetchData<T>({ path, nullOn404 = false, validateData }: FetchOptions): Promise<T | null> {
   const res = await fetch(`${API_URL}${path}`, { headers: { Accept: "application/json" } });
   if (res.status === 404 && nullOn404) return null;
   if (!res.ok) throw new HttpError(res.status, `Gagal memuat ${path} (${res.status})`);
   let json: unknown;
   try {
      json = await res.json();
   } catch {
      throw new HttpError(502, "Respons API bukan JSON yang valid.");
   }
   if (typeof json !== "object" || json === null || !("data" in json)) {
      throw new HttpError(502, "Respons API tidak memiliki data.");
   }
   const data = (json as { data: unknown }).data;
   if (validateData && !validateData(data)) throw new HttpError(502, "Bentuk data dari API tidak sesuai.");
   return data as T;
}
