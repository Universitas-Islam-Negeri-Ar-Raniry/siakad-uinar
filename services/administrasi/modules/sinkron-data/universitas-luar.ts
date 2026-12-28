import { nomor, teks } from "./nilai-feeder";

export type FeederPt = {
   id_perguruan_tinggi: string;
   kode_perguruan_tinggi: string | null;
   nama_perguruan_tinggi: string | null;
   nama_singkat: string | null;
};

export type BarisPt = { id: string; kode: string | null; nama: string; nama_singkat: string | null };

const MAKS_NAMA = 255;
const MAKS_KODE = 20;

/** Baris tanpa nama dilewati karena tidak bisa dipilih di form mana pun. */
export const petakanUniversitasLuar = (data: FeederPt[]): BarisPt[] =>
   data.flatMap((item) => {
      const nama = teks(item.nama_perguruan_tinggi, MAKS_NAMA);
      if (!nama) return [];

      return [
         {
            id: item.id_perguruan_tinggi,
            kode: nomor(item.kode_perguruan_tinggi, MAKS_KODE),
            nama,
            nama_singkat: teks(item.nama_singkat, MAKS_NAMA),
         },
      ];
   });
