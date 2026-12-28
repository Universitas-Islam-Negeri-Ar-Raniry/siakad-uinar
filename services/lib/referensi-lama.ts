/**
 * Kode yang sudah dihapus dari daftar referensi Feeder, tetapi masih dipakai riwayat pendidikan lama.
 * Namanya diambil dari data mahasiswa di Feeder. Tidak boleh dipilih untuk data baru.
 */
const REFERENSI_LAMA = {
   jalur_masuk: [
      { id: 1, nama: "SBMPTN" },
      { id: 2, nama: "SNMPTN" },
      { id: 5, nama: "Seleksi Mandiri PTN" },
      { id: 6, nama: "Seleksi Mandiri PTS" },
      { id: 7, nama: "Ujian Masuk Bersama PTN (UMB-PT)" },
      { id: 8, nama: "Ujian Masuk Bersama PTS (UMB-PTS)" },
   ],
   jenis_pendaftaran: [
      { id: 8, nama: "Pindahan Alih Bentuk" },
      { id: 11, nama: "Alih Jenjang" },
   ],
   pembiayaan: [{ id: 4, nama: "Bidikmisi" }],
};

type Baris = { id: string | number; nama: string };

/** Menambahkan kode lama ke data dari Feeder. Bila kodenya kembali ada di Feeder, data Feeder yang dipakai. */
export const lengkapiReferensiLama = <T extends Baris>(tabel: string, data: T[]): (T | Baris)[] => {
   const lama: Baris[] = tabel in REFERENSI_LAMA ? REFERENSI_LAMA[tabel as keyof typeof REFERENSI_LAMA] : [];
   const ada = new Set(data.map((item) => item.id));

   return [...data, ...lama.filter((item) => !ada.has(item.id))];
};

/** Syarat Prisma untuk pilihan di form data baru. */
export const tanpaKodeLama = (tabel: keyof typeof REFERENSI_LAMA) => ({ id: { notIn: REFERENSI_LAMA[tabel].map((item) => item.id) } });
