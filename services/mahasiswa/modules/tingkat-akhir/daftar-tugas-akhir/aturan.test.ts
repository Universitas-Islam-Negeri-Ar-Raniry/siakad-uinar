import { expect, test } from "bun:test";
import { susunTugasAkhir } from "./aturan";
import type { TugasAkhirMahasiswa } from "./repository";

const tahap = (id: string, nama: string) => ({ id, tahap_tugas_akhir: { nama } });

const jadwal = (isi: object) => ({
   id: 1,
   // Extension di prisma/prisma.ts mengubah Date menjadi teks ISO saat runtime.
   tanggal_ujian: "2026-10-08T00:00:00.000Z",
   jenis_ruangan: "LURING",
   mengulang: "TIDAK",
   url_ujian: "https://contoh.test/sidang",
   ruang_kuliah: { kode: "R1", nama: "Ruang Sidang" },
   jam_mulai: { waktu: "1970-01-01T09:00:00.000Z" },
   jam_selesai: null,
   tahap_aturan_tugas_akhir: tahap("t2", "Sidang"),
   dosen_penguji_ta: [],
   ...isi,
});

const susun = (...jadwal_ujian_ta: object[]) =>
   susunTugasAkhir({
      id: "ta",
      judul: "Judul",
      id_tahap_aturan_tugas_akhir: "t2",
      tahap_aturan_tugas_akhir: tahap("t2", "Sidang"),
      aturan_tugas_akhir: {
         jenis_aktivitas_mahasiswa: { nama: "Skripsi" },
         tahap_aturan_tugas_akhir: [tahap("t1", "Pelaksanaan"), tahap("t2", "Sidang")],
      },
      dosen_pembimbing_ta: [],
      jadwal_ujian_ta,
   } as unknown as TugasAkhirMahasiswa);

test("tahap berjalan ditandai di daftar tahap", () => {
   const hasil = susun();

   expect(hasil.jenis).toBe("Skripsi");
   expect(hasil.tahap).toBe("Sidang");
   expect(hasil.daftar_tahap.map((item) => [item.nama, item.saat_ini])).toEqual([
      ["Pelaksanaan", false],
      ["Sidang", true],
   ]);
});

test("sidang luring menampilkan ruang tanpa tautan daring", () => {
   const [sidang] = susun(jadwal({})).jadwal_sidang;

   expect(sidang).toMatchObject({ jam_mulai: "09:00", jam_selesai: null, ruang: "Ruang Sidang", url_ujian: null, mengulang: false });
});

test("sidang daring menampilkan tautan tanpa ruang", () => {
   const [sidang] = susun(jadwal({ jenis_ruangan: "DARING", mengulang: "IYA" })).jadwal_sidang;

   expect(sidang).toMatchObject({ ruang: null, url_ujian: "https://contoh.test/sidang", mengulang: true });
});

test("ruang tanpa nama memakai kode", () => {
   expect(susun(jadwal({ ruang_kuliah: { kode: "R1", nama: null } })).jadwal_sidang[0].ruang).toBe("R1");
});
