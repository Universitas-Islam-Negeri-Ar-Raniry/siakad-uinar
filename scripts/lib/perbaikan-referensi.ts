import { teks } from "../../services/administrasi/modules/sinkron-data/nilai-feeder";
import type { BarisFeeder } from "../../services/administrasi/modules/sinkron-data/referensi";

export type Referensi = { id: number; nama: string };
export type BarisLama = { id: number; nama: string | null };

const MAKS_NAMA = 255;

/** Nama boleh kosong: Feeder memakai penghasilan ID 0 tanpa nama untuk orang tua yang tidak mengisi penghasilan. */
export const petakanReferensi = (data: BarisFeeder[], kolomId: string, kolomNama: string): Referensi[] =>
   data.map((item) => {
      const id = Number(String(item[kolomId] ?? "").trim() || Number.NaN);
      const nama = teks(item[kolomNama], MAKS_NAMA) ?? "";
      if (!Number.isInteger(id)) throw new Error(`Referensi Feeder tidak sah: ${JSON.stringify(item)}`);

      return { id, nama };
   });

/** `ganti` berisi ID yang sudah ada tetapi namanya berbeda; `hapus` berisi ID yang tidak ada di Feeder. */
export const susunRencana = <T extends Referensi>(lama: BarisLama[], feeder: T[]) => {
   const petaLama = new Map(lama.map((item) => [item.id, item.nama]));
   const idFeeder = new Set(feeder.map((item) => item.id));
   if (idFeeder.size !== feeder.length) throw new Error("Feeder mengirim ID ganda");

   return {
      tambah: feeder.filter((item) => !petaLama.has(item.id)),
      ganti: feeder.filter((item) => petaLama.has(item.id) && petaLama.get(item.id) !== item.nama),
      hapus: lama.filter((item) => !idFeeder.has(item.id)).map((item) => item.id),
   };
};
