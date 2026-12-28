import { parseFeederDate } from "../../services/akademik/helpers/feeder-date";

const SATU_HARI_MS = 86_400_000;

export type Koreksi =
   | { jenis: "mundur" | "isi"; baru: string }
   | { jenis: "sama" | "beda" | "db_kosong" | "feeder_kosong" | "kosong" };

/** `db` berformat YYYY-MM-DD. Hanya jenis yang membawa `baru` yang boleh ditulis. */
export const nilaiKoreksi = (db: string | null, feeder: string | null | undefined, isiKosong: boolean): Koreksi => {
   const benar = parseFeederDate(feeder);
   if (!benar) return { jenis: db ? "feeder_kosong" : "kosong" };

   const baru = benar.toISOString().slice(0, 10);
   if (!db) return isiKosong ? { jenis: "isi", baru } : { jenis: "db_kosong" };

   const selisih = Date.parse(db) - benar.getTime();
   if (selisih === 0) return { jenis: "sama" };

   return selisih === -SATU_HARI_MS ? { jenis: "mundur", baru } : { jenis: "beda" };
};
