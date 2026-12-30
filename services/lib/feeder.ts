const BASE_URL_BAWAAN = "https://ar-raniry.feeder-cloud.com/ws/live2.php";
const BATAS_WAKTU_MS = 60_000;
const KODE_TOKEN_TIDAK_SAH = 100;

type FeederResponse<T> = { error_code: number; error_desc?: string; data?: T };

/** Akun belum diatur atau ditolak Feeder; mengulang permintaan tidak akan membantu. */
export class FeederLoginError extends Error {}

const kirim = async <T>(body: Record<string, unknown>, signal: AbortSignal): Promise<FeederResponse<T>> => {
   const response = await fetch(process.env.FEEDER_BASE_URL || BASE_URL_BAWAAN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(BATAS_WAKTU_MS)]),
   });

   if (!response.ok) throw new Error(`Feeder membalas HTTP ${response.status}`);

   return (await response.json()) as FeederResponse<T>;
};

export const buatKlienFeeder = () => {
   // Disimpan sebagai Promise supaya permintaan paralel tidak login bersamaan.
   let token: Promise<string> | null = null;

   const login = async (signal: AbortSignal) => {
      const username = process.env.FEEDER_USERNAME;
      const password = process.env.FEEDER_PASSWORD;

      if (!username || !password) throw new FeederLoginError("Akun Feeder belum diatur di server (FEEDER_USERNAME, FEEDER_PASSWORD)");

      const hasil = await kirim<{ token: string }>({ act: "GetToken", username, password }, signal);

      if (hasil.error_code !== 0 || !hasil.data?.token) {
         throw new FeederLoginError(`Login Feeder ditolak: ${hasil.error_desc || "tanpa keterangan"}`);
      }

      return hasil.data.token;
   };

   const ambilToken = (signal: AbortSignal) => {
      if (!token) {
         const baru = login(signal);
         token = baru;
         baru.catch(() => {
            if (token === baru) token = null;
         });
      }

      return token;
   };

   const minta = async <T>(
      act: string,
      params: { filter?: string; order?: string; limit?: number; offset?: number },
      signal: AbortSignal,
   ): Promise<T> => {
      for (let percobaan = 1; ; percobaan++) {
         const dipakai = ambilToken(signal);
         const hasil = await kirim<T>({ act, token: await dipakai, offset: 0, ...params }, signal);

         if (hasil.error_code === KODE_TOKEN_TIDAK_SAH && percobaan === 1) {
            if (token === dipakai) token = null;
            continue;
         }

         if (hasil.error_code !== 0 || hasil.data === undefined) {
            throw new Error(`Feeder: ${hasil.error_desc || `galat ${hasil.error_code}`}`);
         }

         return hasil.data;
      }
   };

   return { minta };
};
