import { expect, test } from "bun:test";
import { pecahDosen, petakanTugasAkhir, tahapUjian, urutanTahap, type SevimaTugasAkhir, type SevimaUjianTugasAkhir } from "./tugas-akhir";

const ta = (ubah: Partial<SevimaTugasAkhir> = {}): SevimaTugasAkhir => ({
   id_tugas_akhir: 10,
   nim: "1",
   id_jenis_tugas_akhir: "S",
   judul: "Judul",
   judul_en: "",
   topik: null,
   topik_en: null,
   tanggal_pengajuan: "2026-02-01",
   tanggal_mulai: "2026-02-02",
   tanggal_selesai: null,
   abstrak: null,
   dosen_pembimbing: "1. 198001012005011001 - Dr. A - B, M.A. | 2.  - Dosen Luar",
   tanggal_sk: null,
   no_sk: "SK",
   id_periode_selesai: "20252",
   id_status: "S",
   nama_tahap: "Lulus Skripsi",
   ...ubah,
});
const ujian = (ubah: Partial<SevimaUjianTugasAkhir> = {}): SevimaUjianTugasAkhir => ({
   id_tugas_akhir: "10",
   tanggal_ujian: "2026-05-01",
   waktu_mulai_ujian: "09:30:00",
   waktu_selesai_ujian: "12:05:00",
   tahap: "Lulus Skripsi",
   is_ujian_mengulang: "0",
   is_daring: "0",
   url_daring: null,
   id_ruang: "R1",
   dosen_penguji: "1. 11 - A | 2. 11 - A | 3. 22 - B",
   ...ubah,
});

test("pembimbing dan penguji dipecah menjadi urutan, NIP, dan nama", () => {
   expect(pecahDosen("1. 198001012005011001 - Dr. A - B, M.A. | 2.  - Dosen Luar")).toEqual([
      { ke: 1, nip: "198001012005011001", nama: "Dr. A - B, M.A." },
      { ke: 2, nip: null, nama: "Dosen Luar" },
   ]);
   expect(pecahDosen("198001012005011001 - A, M.A.")).toEqual([{ ke: 1, nip: "198001012005011001", nama: "A, M.A." }]);
   expect(pecahDosen(null)).toEqual([]);
});

test("topik kosong menjadi tanda hubung, sidang tanpa ruang dilewati, dan penguji tidak ganda", () => {
   const { tugasAkhir } = petakanTugasAkhir([ta()], [ujian(), ujian({ id_ruang: null })]);

   expect(tugasAkhir).toHaveLength(1);
   expect(tugasAkhir[0]).toMatchObject({ id_jenis: 22, topik: "-", judul_en: null, aktif: false, id_periode_selesai: 20252 });
   expect(tugasAkhir[0].ujian).toHaveLength(1);
   expect(tugasAkhir[0].ujian[0]).toMatchObject({ jam_mulai: "09:30", kode_ruang: "R1", tanggal: new Date("2026-05-01") });
   expect(tugasAkhir[0].ujian[0].penguji.map(({ nip }) => nip)).toEqual(["11", "22"]);
});

test("TA aktif tidak punya periode selesai, dan data tanpa judul atau tanggal dihitung", () => {
   const { tugasAkhir, tidakLengkap } = petakanTugasAkhir(
      [ta({ id_status: "A", nama_tahap: null }), ta({ nim: "2", judul: " " }), ta({ nim: "3", tanggal_mulai: null })],
      [],
   );

   expect(tugasAkhir).toMatchObject([{ aktif: true, id_periode_selesai: null, tahap: "Pengerjaan Skripsi" }]);
   expect(tidakLengkap).toBe(2);
});

test("TA ganda memilih yang selesai, lalu yang paling baru", () => {
   const pilih = (...data: SevimaTugasAkhir[]) => petakanTugasAkhir(data, []);

   expect(pilih(ta({ id_status: "A", tanggal_mulai: "2026-06-01" }), ta({ judul: "Selesai" }))).toMatchObject({
      ganda: 1,
      tugasAkhir: [{ judul: "Selesai" }],
   });
   expect(pilih(ta({ judul: "Baru", tanggal_mulai: "2026-06-01" }), ta()).tugasAkhir).toMatchObject([{ judul: "Baru" }]);
});

test("tahap diurutkan dan tahap ujian dikenali", () => {
   expect(urutanTahap("Pengerjaan Skripsi")).toBeLessThan(urutanTahap("Sidang Skripsi"));
   expect(urutanTahap("Tahap Baru")).toBeGreaterThan(urutanTahap("Lulus Disertasi"));
   expect([tahapUjian("Seminar Hasil"), tahapUjian("Lulus Skripsi"), tahapUjian(null)]).toEqual([true, false, false]);
});
