export type SevimaRuang = {
   id_ruang: string;
   nama_ruang: string | null;
   lokasi_ruang: string | null;
   kuota_ruang: string | null;
   is_aktif: string;
   is_deleted: string;
};

/** Sevima menyimpan jadwal mingguan; `hari` 1 adalah Senin dan 7 adalah Minggu. */
export type SevimaJadwal = {
   id_kelas: number | string;
   no_jadwal: number;
   kode_mata_kuliah: string;
   nama_kelas: string;
   hari: string;
   jam_mulai: string;
   jam_selesai: string;
   id_ruang: string | null;
   jenis_jadwal: string | null;
   is_deleted: string;
};

export type RuangBaru = { kode: string; nama: string; kapasitas: number; keterangan: string };

export type ReferensiJadwal = {
   /** ID ruang menurut kode. */
   ruang: Map<string, string>;
   /** ID slot waktu menurut jam, misalnya "07:45". */
   slot: Map<string, string>;
   id_kuliah: string;
   id_praktikum: string;
};

export type PolaJadwal = {
   /** Tanggal pertemuan pertama. */
   tanggal: Date;
   id_jam_mulai: string | null;
   id_jam_selesai: string | null;
   id_ruang_kuliah: string | null;
   id_jenis_pertemuan: string;
};

export type KelasBerjadwal = {
   id: string;
   id_sevima: string;
   tanggal_mulai: Date;
   jumlah_pertemuan: number;
   id_dosen: string | null;
   /** Pola pertemuan pertama yang tersimpan; `null` bila kelas belum punya jadwal. */
   lama: PolaJadwal | null;
   /** Jadwalnya sudah diubah, diisi materi, atau dipakai presensi di SIAKAD sehingga tidak boleh diganti. */
   terkunci: boolean;
};

export type JadwalKelas = PolaJadwal & { id_kelas_kuliah: string; id_kelas_kuliah_dosen_pengajar: string; jumlah_pertemuan: number };

const HARI_MS = 24 * 60 * 60 * 1000;

const isi = (nilai: string | null | undefined) => String(nilai ?? "").trim();

/** Ruang nonaktif tidak ditambahkan supaya tidak muncul di pilihan ruang. */
export const petakanRuang = (data: SevimaRuang[], kodeTersimpan: Set<string>): RuangBaru[] =>
   data
      .filter((item) => item.is_aktif === "1" && item.is_deleted !== "1" && isi(item.id_ruang) && !kodeTersimpan.has(isi(item.id_ruang)))
      .map((item) => ({
         kode: isi(item.id_ruang),
         nama: isi(item.nama_ruang),
         kapasitas: Number(item.kuota_ruang) || 0,
         keterangan: isi(item.lokasi_ruang),
      }));

/** Tanggal pertama pada hari itu, sejak kelas dimulai. */
export const tanggalPertama = (mulai: Date, hari: number) => new Date(mulai.getTime() + ((hari - mulai.getUTCDay() + 7) % 7) * HARI_MS);

export const tanggalPertemuan = (pertama: Date, sesi: number) => new Date(pertama.getTime() + (sesi - 1) * 7 * HARI_MS);

const samaPola = (a: PolaJadwal, b: PolaJadwal) =>
   a.tanggal.getTime() === b.tanggal.getTime() &&
   a.id_jam_mulai === b.id_jam_mulai &&
   a.id_jam_selesai === b.id_jam_selesai &&
   a.id_ruang_kuliah === b.id_ruang_kuliah &&
   a.id_jenis_pertemuan === b.id_jenis_pertemuan;

/** Memilih jadwal kelas yang belum ada atau berbeda dari Sevima. */
export const bandingkanJadwal = (data: SevimaJadwal[], kelas: KelasBerjadwal[], referensi: ReferensiJadwal) => {
   const menurutSevima = new Map(kelas.map((item) => [item.id_sevima, item]));
   const tidakDikenal = new Set<string>();

   // SIAKAD hanya punya satu pertemuan per minggu, jadi yang dipakai jadwal pertama kelas itu.
   const pertama = new Map<string, SevimaJadwal>();
   for (const item of data) {
      const id_kelas = String(item.id_kelas);
      const ada = pertama.get(id_kelas);
      if (item.is_deleted !== "1" && (!ada || Number(item.no_jadwal) < Number(ada.no_jadwal))) pertama.set(id_kelas, item);
   }

   const cari = (daftar: Map<string, string>, kunci: string, label: string) => {
      const id = daftar.get(kunci);
      if (!id && kunci) tidakDikenal.add(`${label} ${kunci}`);
      return id ?? null;
   };

   const jadwal: JadwalKelas[] = [];
   for (const [id_sevima, item] of pertama) {
      const ini = menurutSevima.get(id_sevima);
      if (!ini || ini.terkunci) continue;

      const nama = `kelas ${item.kode_mata_kuliah} ${item.nama_kelas}`;
      const hari = Number(item.hari);
      if (!Number.isInteger(hari) || hari < 1 || hari > 7) {
         tidakDikenal.add(`${nama} (hari kosong)`);
         continue;
      }

      const pola: PolaJadwal = {
         tanggal: tanggalPertama(ini.tanggal_mulai, hari),
         id_jam_mulai: cari(referensi.slot, isi(item.jam_mulai).slice(0, 5), "jam"),
         id_jam_selesai: cari(referensi.slot, isi(item.jam_selesai).slice(0, 5), "jam"),
         id_ruang_kuliah: cari(referensi.ruang, isi(item.id_ruang), "ruang"),
         id_jenis_pertemuan: item.jenis_jadwal === "P" ? referensi.id_praktikum : referensi.id_kuliah,
      };
      if (ini.lama && samaPola(ini.lama, pola)) continue;

      if (!ini.id_dosen) {
         tidakDikenal.add(`${nama} (belum ada dosen)`);
         continue;
      }

      jadwal.push({
         ...pola,
         id_kelas_kuliah: ini.id,
         id_kelas_kuliah_dosen_pengajar: ini.id_dosen,
         jumlah_pertemuan: ini.jumlah_pertemuan,
      });
   }

   return { jadwal, tidakDikenal: [...tidakDikenal] };
};
