/** Pembacaan nilai Feeder. `null` berarti kosong atau tidak sah. */

export type NilaiFeeder = string | number | null | undefined;

/** Feeder memakai strip atau deretan nol sebagai pengganti nilai kosong. */
const PENGGANTI_KOSONG = /^[-0.\s]*$/;

export const teks = (nilai: NilaiFeeder, maks: number) => {
   const isi = String(nilai ?? "")
      .trim()
      .replaceAll(/\s+/g, " ");

   return PENGGANTI_KOSONG.test(isi) ? null : isi.slice(0, maks);
};

/** Untuk nomor dan kode: nilai yang terlalu panjang diabaikan, karena potongannya akan salah. */
export const nomor = (nilai: NilaiFeeder, maks: number) => {
   const isi = teks(nilai, maks + 1);

   return isi && isi.length <= maks ? isi : null;
};

export const kode = (nilai: NilaiFeeder) => {
   const isi = String(nilai ?? "").trim();

   return /^\d{1,9}$/.test(isi) ? Number(isi) : null;
};

export const tanggal = (nilai: NilaiFeeder) => {
   const cocok = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(nilai ?? "").trim());
   if (!cocok) return null;

   const [, hari, bulan, tahun] = cocok;
   const iso = `${tahun}-${bulan}-${hari}`;
   const waktu = new Date(`${iso}T00:00:00Z`);
   // 31-02 bergeser ke Maret, jadi hasilnya dibandingkan lagi dengan teks asal.
   const sah = !Number.isNaN(waktu.getTime()) && waktu.toISOString().startsWith(iso);

   return sah && Number(tahun) >= 1900 ? iso : null;
};
