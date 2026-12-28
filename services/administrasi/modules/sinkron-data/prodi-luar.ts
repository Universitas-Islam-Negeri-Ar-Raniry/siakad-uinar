import { kode, nomor, teks } from "./nilai-feeder";

export type FeederProdi = {
   id_perguruan_tinggi: string | null;
   kode_perguruan_tinggi: string | null;
   nama_perguruan_tinggi: string | null;
   id_prodi: string;
   kode_program_studi: string | null;
   nama_program_studi: string | null;
   status: string | null;
   id_jenjang_pendidikan: string | number | null;
   nama_jenjang_pendidikan: string | null;
};

const MAKS_NAMA = 255;
const MAKS_KODE = 20;

/** Prodi tanpa nama atau tanpa perguruan tinggi dilewati karena tidak bisa dipilih di form mana pun. */
export const petakanProdiLuar = (data: FeederProdi[]) =>
   data.flatMap((item) => {
      const nama_program_studi = teks(item.nama_program_studi, MAKS_NAMA);
      const { id_prodi, id_perguruan_tinggi } = item;
      if (!nama_program_studi || !id_perguruan_tinggi) return [];

      return [
         {
            id_perguruan_tinggi,
            kode_perguruan_tinggi: nomor(item.kode_perguruan_tinggi, MAKS_KODE),
            nama_perguruan_tinggi: teks(item.nama_perguruan_tinggi, MAKS_NAMA),
            id_prodi,
            kode_program_studi: nomor(item.kode_program_studi, MAKS_KODE),
            nama_program_studi,
            status: teks(item.status, MAKS_KODE),
            id_jenjang_pendidikan: kode(item.id_jenjang_pendidikan),
            nama_jenjang_pendidikan: teks(item.nama_jenjang_pendidikan, MAKS_NAMA),
         },
      ];
   });

export type BarisProdi = ReturnType<typeof petakanProdiLuar>[number];
