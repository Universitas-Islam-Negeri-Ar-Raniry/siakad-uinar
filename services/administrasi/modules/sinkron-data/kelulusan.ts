export type SevimaKelulusan = {
   nim: string;
   nama_periode_yudisium: string | null;
   id_periode_wisuda: string | null;
   nama_wisuda: string | null;
   id_status_mahasiswa: string | null;
   nomor_sk_yudisium: string | null;
   tanggal_sk_yudisium: string | null;
   tanggal_keluar: string | null;
   nomor_ijazah: string | null;
   pin: string | null;
   tanggal_ijazah: string | null;
   tanggal_ambil_ijazah: string | null;
   nomor_transkrip: string | null;
   tanggal_transkrip: string | null;
   ipk_lulusan: string | null;
   nama_predikat: string | null;
   jumlah_undangan: string | number | null;
   is_setuju_ikut_wisuda: string | null;
   is_valid_ikut_wisuda: string | null;
   is_hadir_wisuda: string | null;
   is_deleted: string;
};

type Wisuda = {
   nama: string;
   id_periode: number | null;
   setuju: boolean;
   valid: boolean;
   hadir: boolean;
   jumlah_undangan: number;
};

export type Lulusan = {
   nim: string;
   yudisium: string;
   tanggal_keluar: Date | null;
   nomor_sk: string | null;
   tanggal_sk: Date | null;
   nomor_ijazah: string | null;
   pin: string | null;
   tanggal_ijazah: Date | null;
   tanggal_ambil_ijazah: Date | null;
   nomor_transkrip: string | null;
   tanggal_transkrip: Date | null;
   ipk: number | null;
   predikat: string | null;
   wisuda: Wisuda | null;
};

export type RentangYudisium = { nama: string; awal: Date; akhir: Date };

const STATUS_LULUS = "L";

const isi = (nilai: string | number | null | undefined) => String(nilai ?? "").trim() || null;

const tanggal = (nilai: string | null | undefined) => {
   const hasil = new Date(isi(nilai)?.slice(0, 10) ?? "");
   return Number.isNaN(hasil.getTime()) ? null : hasil;
};

const ya = (nilai: string | null) => isi(nilai) === "1";

/** Kunci pencocokan nama periode dan predikat, tanpa membedakan huruf besar dan spasi ganda. */
export const kunciNama = (nama: string | null) => (nama ?? "").trim().replace(/\s+/g, " ").toLowerCase();

const petakanWisuda = (item: SevimaKelulusan): Wisuda | null => {
   const nama = isi(item.nama_wisuda);
   if (!nama) return null;

   return {
      nama,
      id_periode: Number(item.id_periode_wisuda) || null,
      setuju: ya(item.is_setuju_ikut_wisuda),
      valid: ya(item.is_valid_ikut_wisuda),
      hadir: ya(item.is_hadir_wisuda),
      jumlah_undangan: Number(item.jumlah_undangan) || 0,
   };
};

/** Pendaftar yudisium yang belum berstatus lulus dilewati. */
export const petakanLulusan = (data: SevimaKelulusan[], id_periode: number): Lulusan[] => {
   const lulusan = new Map<string, Lulusan>();

   for (const item of data) {
      const nim = isi(item.nim);
      if (!nim || item.is_deleted === "1" || item.id_status_mahasiswa !== STATUS_LULUS) continue;

      lulusan.set(nim, {
         nim,
         yudisium: isi(item.nama_periode_yudisium) ?? String(id_periode),
         tanggal_keluar: tanggal(item.tanggal_keluar),
         nomor_sk: isi(item.nomor_sk_yudisium),
         tanggal_sk: tanggal(item.tanggal_sk_yudisium),
         nomor_ijazah: isi(item.nomor_ijazah),
         pin: isi(item.pin),
         tanggal_ijazah: tanggal(item.tanggal_ijazah),
         tanggal_ambil_ijazah: tanggal(item.tanggal_ambil_ijazah),
         nomor_transkrip: isi(item.nomor_transkrip),
         tanggal_transkrip: tanggal(item.tanggal_transkrip),
         // Sevima mengisi 0.00 bila IPK belum dihitung.
         ipk: Number(item.ipk_lulusan) || null,
         predikat: isi(item.nama_predikat),
         wisuda: petakanWisuda(item),
      });
   }

   return [...lulusan.values()];
};

/** Rentang semester menurut kodenya, misalnya 20122 adalah Februari sampai Agustus 2013. */
export const rentangSemester = (id_periode: number) => {
   const tahun = Math.floor(id_periode / 10);
   return id_periode % 10 === 1
      ? { awal: new Date(Date.UTC(tahun, 8, 1)), akhir: new Date(Date.UTC(tahun + 1, 0, 31)) }
      : { awal: new Date(Date.UTC(tahun + 1, 1, 1)), akhir: new Date(Date.UTC(tahun + 1, 7, 31)) };
};

/**
 * Tanggal pendaftaran wajib di SIAKAD tetapi tidak ada di Sevima, jadi dipakai tanggal SK paling awal dan paling akhir.
 * Periode lama yang tidak punya tanggal SK memakai rentang semesternya.
 */
export const susunPeriodeYudisium = (lulusan: Lulusan[], id_periode: number): RentangYudisium[] => {
   const periode = new Map<string, { nama: string; waktu: number[] }>();
   for (const { yudisium, tanggal_sk } of lulusan) {
      const kunci = kunciNama(yudisium);
      const ini = periode.get(kunci) ?? { nama: yudisium, waktu: [] };
      if (tanggal_sk) ini.waktu.push(tanggal_sk.getTime());
      periode.set(kunci, ini);
   }

   return [...periode.values()].map(({ nama, waktu }) => {
      if (waktu.length === 0) return { nama, ...rentangSemester(id_periode) };

      waktu.sort((a, b) => a - b);
      return { nama, awal: new Date(waktu[0]), akhir: new Date(waktu[waktu.length - 1]) };
   });
};
