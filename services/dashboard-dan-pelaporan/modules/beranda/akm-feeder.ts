import type { buatKlienFeeder } from "../../../lib/feeder";

type Klien = Pick<ReturnType<typeof buatKlienFeeder>, "minta">;

const PERMINTAAN_PARALEL = 4;
/** Untuk seluruh prodi, supaya halaman tidak menunggu lama saat Feeder lambat. */
const BATAS_WAKTU_MS = 20_000;
const UMUR_CACHE_MS = 10 * 60_000;

async function hitungPerProdi(klien: Klien, idPeriode: number, idProdi: string[]) {
   const signal = AbortSignal.timeout(BATAS_WAKTU_MS);
   const antrean = [...idProdi];
   const jumlah = new Map<string, number>();

   await Promise.all(
      Array.from({ length: PERMINTAAN_PARALEL }, async () => {
         for (let id = antrean.shift(); id; id = antrean.shift()) {
            const filter = `id_semester='${idPeriode}' and id_prodi='${id}'`;
            const hasil = Number(await klien.minta<string>("GetCountPerkuliahanMahasiswa", { filter }, signal));
            if (!Number.isInteger(hasil)) throw new Error("Feeder: jumlah AKM bukan angka");
            jumlah.set(id, hasil);
         }
      }),
   );
   return jumlah;
}

/**
 * Jumlah AKM di Feeder per `id_prodi_feeder`. Hasil satu periode disimpan sebentar karena Feeder hanya bisa dihitung satu prodi
 * per permintaan. Yang disimpan Promise-nya, supaya pengguna yang membuka bersamaan tidak menghitung dua kali.
 */
export function buatPenghitungAkmFeeder(klien: Klien, sekarang: () => number = Date.now) {
   const cache = new Map<number, { kedaluwarsa: number; jumlah: Promise<Map<string, number>> }>();

   return (idPeriode: number, idProdi: string[]) => {
      const tersimpan = cache.get(idPeriode);
      if (tersimpan && tersimpan.kedaluwarsa > sekarang()) return tersimpan.jumlah;

      const jumlah = hitungPerProdi(klien, idPeriode, idProdi);
      const baru = { kedaluwarsa: sekarang() + UMUR_CACHE_MS, jumlah };
      cache.set(idPeriode, baru);
      jumlah.catch(() => {
         if (cache.get(idPeriode) === baru) cache.delete(idPeriode);
      });
      return jumlah;
   };
}
