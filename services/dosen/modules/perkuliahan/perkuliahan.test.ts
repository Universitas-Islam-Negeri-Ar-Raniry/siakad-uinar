import { expect, test } from "bun:test";
import Fastify from "fastify";
import type { KeycloakUser } from "../../../../prisma/keycloak-auth";
import { perkuliahanKelasKuliahController } from "./kelas-kuliah/controller";
import { perkuliahanMataKuliahController } from "./mata-kuliah/controller";

const NIP = "198001012005011001";
const ID = "11111111-1111-4111-8111-111111111111";
const DIAJAR = { kelas_kuliah_dosen_pengajar: { some: { nip_dosen_pengajar: NIP } } };
const PRODI = { nama: "Hukum", tingkat_pend: { jenjang: "S1" } };
const PERIODE = { id_periode: 20261, nama: "2026/2027 Ganjil", status: "AKTIF" };
const PERIODE_LALU = { id_periode: 20252, nama: "2025/2026 Genap", status: "TIDAK_AKTIF" };

const siapkan = async (hasil: Record<string, unknown> = {}, nip: string | null = NIP) => {
   const app = Fastify();
   const query: Record<string, any> = {};
   const tiruan = (nama: string, bawaan: unknown) => async (args: unknown) => {
      query[nama] = args;
      return hasil[nama] ?? bawaan;
   };

   app.decorate("prisma", {
      periode: { findFirst: tiruan("periodeAktif", null), findMany: tiruan("periode", []) },
      kelas_kuliah: { findMany: tiruan("daftarKelas", []), findFirst: tiruan("kelas", null) },
      krs_detail: { groupBy: tiruan("jumlahPeserta", []) },
      matakuliah: {
         findMany: tiruan("daftarMatakuliah", []),
         count: tiruan("jumlahMatakuliah", 0),
         findFirst: tiruan("matakuliah", null),
      },
      tahun_kurikulum: { findMany: tiruan("tahunKurikulum", []) },
      program_studi: { findMany: tiruan("programStudi", []) },
      kelompok_matakuliah: { findMany: tiruan("kelompok", []) },
      kelas_kuliah_dosen_pengajar: { findMany: tiruan("pengajar", []) },
      pemetaan_cpl_mk: { findMany: tiruan("cpl", []) },
      pemetaan_cpmk: { findMany: tiruan("cpmk", []) },
      matakuliah_rps: { findUnique: tiruan("rps", null) },
      rencana_pembelajaran: { findMany: tiruan("pembelajaran", []) },
      rencana_evaluasi: { findMany: tiruan("evaluasi", []) },
      pertanyaan_kuesioner: { findMany: tiruan("pertanyaan", []) },
      pilihan_jawaban_kuesioner: { findMany: tiruan("pilihan", []) },
   } as never);
   app.addHook("onRequest", async (request) => {
      if (nip) request.user = { preferred_username: nip } as KeycloakUser;
   });
   await app.register(perkuliahanKelasKuliahController, { prefix: "/kelas-kuliah" });
   await app.register(perkuliahanMataKuliahController, { prefix: "/mata-kuliah" });

   return { app, query };
};

const pertemuan = (sesi: number, tanggal: string, termasuk_ujian = "TIDAK") => ({
   id: String(sesi),
   sesi,
   tanggal: `${tanggal}T00:00:00.000Z`,
   status_jadwal: "TERJADWAL",
   jenis_pertemuan: { nama: "Kuliah", termasuk_ujian },
   jam_mulai: null,
   jam_selesai: null,
   ruang_kuliah: { kode: "R1", nama: null },
   kelas_kuliah_dosen_pengajar: { nama_dosen_pengajar: "Dosen A" },
});

const kelasDaftar = (lain: Record<string, unknown> = {}) => ({
   id: ID,
   nama: "A",
   kapasitas: 40,
   kunci_nilai: "IYA",
   is_mbkm: "TIDAK",
   mode_kelas: { nama: "Luring" },
   tahun_kurikulum: { tahun: 2024 },
   matakuliah: { kode: "MK1", nama: "Fikih", sks: 2 },
   program_studi: PRODI,
   matakuliah_kurikulum: { semester: 3, status: "WAJIB" },
   kelas_kuliah_dosen_pengajar: [{ nama_dosen_pengajar: "Dosen A", status: "UTAMA" }],
   kelas_kuliah_jadwal: [],
   ...lain,
});

test("daftar kelas dibatasi ke kelas yang diajar pada periode terpilih", async () => {
   const { app, query } = await siapkan({
      daftarKelas: [kelasDaftar()],
      jumlahPeserta: [{ id_kelas_kuliah: ID, _count: 31 }],
   });
   const respons = await app.inject("/kelas-kuliah?id_periode=20261");

   expect(query.daftarKelas.where).toEqual({ id_periode: 20261, ...DIAJAR });
   expect(query.jumlahPeserta.where).toEqual({ id_kelas_kuliah: { in: [ID] } });
   expect(respons.json().data).toEqual([
      {
         id: ID,
         nama: "A",
         kapasitas: 40,
         peserta: 31,
         semester: 3,
         status_matakuliah: "WAJIB",
         mode_kelas: "Luring",
         mbkm: false,
         tahun_kurikulum: 2024,
         matakuliah: { kode: "MK1", nama: "Fikih", sks: 2 },
         program_studi: "S1 - Hukum",
         dosen: [{ nama_dosen_pengajar: "Dosen A", status: "UTAMA" }],
         jadwal: null,
         nilai_dikunci: true,
      },
   ]);
});

test("daftar kelas memuat jadwal rutin tanpa menghitung ujian", async () => {
   const { app } = await siapkan({
      daftarKelas: [
         kelasDaftar({
            kunci_nilai: null,
            kelas_kuliah_jadwal: [pertemuan(1, "2026-09-08", "IYA"), pertemuan(2, "2026-09-15", "IYA"), pertemuan(3, "2026-09-07")],
         }),
      ],
   });
   const { data } = (await app.inject("/kelas-kuliah?id_periode=20261")).json();

   expect(data[0]).toMatchObject({
      nilai_dikunci: false,
      jadwal: { nama_hari: "Senin", jenis_pertemuan: "Kuliah", ruang: { kode: "R1" } },
   });
});

const matakuliahDaftar = (lain: Record<string, unknown> = {}) => ({
   id: ID,
   kode: "MK1",
   nama: "Fikih",
   sks: 2,
   id_tahun_kurikulum: "tk",
   program_studi: PRODI,
   tahun_kurikulum: { tahun: 2024 },
   mapping_jenis_matakuliah: null,
   matakuliah_rps: [],
   pemetaan_cpl_mk: [],
   pemetaan_cpmk: [],
   ...lain,
});

test("daftar mata kuliah dibatasi ke yang diajar dan dikirim per halaman", async () => {
   const { app, query } = await siapkan({ periodeAktif: PERIODE, daftarMatakuliah: [matakuliahDaftar()], jumlahMatakuliah: 25 });
   const respons = (await app.inject("/mata-kuliah?limit=10&page=1")).json();
   const where = { kelas_kuliah: { some: { id_periode: 20261, ...DIAJAR } } };

   expect(query.daftarMatakuliah).toMatchObject({ where, skip: 10, take: 10 });
   expect(query.jumlahMatakuliah).toEqual({ where });
   expect(respons).toMatchObject({ total: 25, meta: { page: 1, limit: 10 } });
   expect(respons.data).toEqual([
      {
         id: ID,
         kode: "MK1",
         nama: "Fikih",
         sks: 2,
         jenis: null,
         program_studi: "S1 - Hukum",
         tahun_kurikulum: 2024,
         rps: false,
         cpl: false,
         cpmk: false,
      },
   ]);
});

test("daftar mata kuliah disaring tanpa melepas batas pengajar", async () => {
   const { app, query } = await siapkan({ periodeAktif: PERIODE });
   await app.inject(`/mata-kuliah?search=%20fikih%20&tahun_kurikulum=2024&id_program_studi=${ID}&id_kelompok_matakuliah=F`);
   const where = {
      kelas_kuliah: { some: { id_periode: 20261, ...DIAJAR } },
      tahun_kurikulum: { tahun: 2024 },
      id_program_studi: ID,
      id_kelompok_matakuliah: "F",
      OR: [{ kode: { contains: "fikih", mode: "insensitive" } }, { nama: { contains: "fikih", mode: "insensitive" } }],
   };

   expect(query.daftarMatakuliah.where).toEqual(where);
   expect(query.jumlahMatakuliah.where).toEqual(where);
   expect((await app.inject("/mata-kuliah?id_program_studi=salah")).statusCode).toBe(400);
});

test("pilihan filter mata kuliah hanya dari yang diajar, kecuali kelompok", async () => {
   const { app, query } = await siapkan({
      periode: [PERIODE],
      tahunKurikulum: [{ tahun: "2024" }, { tahun: "2020" }],
      programStudi: [{ id: ID, ...PRODI }],
      kelompok: [{ id: "F", nama: "MKU" }],
   });
   const respons = (await app.inject("/mata-kuliah/options")).json();
   const diajar = { matakuliah: { some: { kelas_kuliah: { some: DIAJAR } } } };

   expect(query.tahunKurikulum).toMatchObject({ where: diajar, distinct: ["tahun"] });
   expect(query.programStudi.where).toEqual(diajar);
   expect(respons).toEqual({
      success: true,
      data: [PERIODE],
      filter: { tahun_kurikulum: [2024, 2020], program_studi: [{ id: ID, nama: "S1 - Hukum" }], kelompok: [{ id: "F", nama: "MKU" }] },
   });
});

test("halaman mata kuliah di luar jangkauan menjadi halaman terakhir", async () => {
   const { app, query } = await siapkan({ periodeAktif: PERIODE, jumlahMatakuliah: 25 });

   expect((await app.inject("/mata-kuliah?limit=10&page=99")).json().meta.page).toBe(2);
   expect(query.daftarMatakuliah).toMatchObject({ skip: 20, take: 10 });
   expect((await app.inject("/mata-kuliah?limit=1000")).statusCode).toBe(400);
});

test("status pengisian hanya dihitung dari kurikulum mata kuliah itu dan periode terpilih", async () => {
   const { app, query } = await siapkan({
      daftarMatakuliah: [
         matakuliahDaftar({
            mapping_jenis_matakuliah: { nama: "Wajib Prodi" },
            matakuliah_rps: [{ id_tahun_kurikulum: "tk" }],
            pemetaan_cpl_mk: [{ id_tahun_kurikulum: "lain" }, { id_tahun_kurikulum: "tk" }],
            pemetaan_cpmk: [{ id_tahun_kurikulum: "lain" }],
         }),
      ],
      jumlahMatakuliah: 1,
   });
   const { data } = (await app.inject("/mata-kuliah?id_periode=20261")).json();

   expect(query.daftarMatakuliah.select.matakuliah_rps.where).toEqual({ id_periode: 20261 });
   expect(query.daftarMatakuliah.select.pemetaan_cpl_mk.where).toEqual({ is_digunakan: "IYA" });
   expect(data[0]).toMatchObject({ jenis: "Wajib Prodi", rps: true, cpl: true, cpmk: false });
});

test("detail kelas memuat peserta dan pertemuan", async () => {
   const { app, query } = await siapkan({
      kelas: {
         id: ID,
         nama: "A",
         kapasitas: 40,
         jumlah_pertemuan: 16,
         tanggal_mulai: "2026-09-01T00:00:00.000Z",
         tanggal_selesai: null,
         periode: PERIODE,
         matakuliah: { id: ID, kode: "MK1", nama: "Fikih", sks: 2 },
         program_studi: { ...PRODI, id_jenjang_pend: "s1" },
         matakuliah_kurikulum: { semester: 3 },
         tahun_kurikulum: { tahun: 2024 },
         sistem_kuliah: { nama: "Reguler" },
         mode_kelas: { nama: "Luring" },
         lingkup_kelas: { nama: "Internal" },
         is_mbkm: "IYA",
         kunci_nilai: "IYA",
         id_matakuliah: "mk",
         id_tahun_kurikulum: "tk",
         id_periode: 20261,
         kontrak_kuliah: { isi_kontrak: "Isi", dokumen: "https://contoh.test/kontrak.pdf" },
         kelas_kuliah_dosen_pengajar: ["1", "2"].map((id) => ({
            id,
            nip_dosen_pengajar: id,
            nama_dosen_pengajar: `Dosen ${id}`,
            status: "UTAMA",
            metode_pembelajaran: { nama: "Team Teaching" },
         })),
         kelas_kuliah_jadwal: [1, 2, 3, 5, 7, 8].map((sesi) => ({
            ...pertemuan(sesi, "2026-09-07"),
            jenis_pertemuan: { nama: "Kuliah", termasuk_ujian: "TIDAK", masuk_persentase_presensi: sesi === 8 ? "TIDAK" : "IYA" },
            id_kelas_kuliah_dosen_pengajar: "1",
            rencana_materi: null,
            realisasi_materi: "Akad",
            presensi_mahasiswa: [
               {
                  id_riwayat_pendidikan: "r1",
                  status_hadir: sesi === 7 ? { nama: "Sakit", terhitung_hadir: "TIDAK" } : { nama: "Hadir", terhitung_hadir: "IYA" },
               },
               { id_riwayat_pendidikan: "r2", status_hadir: null },
               // Bukan peserta kelas lagi, jadi tidak boleh ikut dihitung.
               { id_riwayat_pendidikan: "r9", status_hadir: { nama: "Hadir", terhitung_hadir: "IYA" } },
            ],
         })),
         sebaran_kelas: [
            { program_studi: { ...PRODI, fakultas: { nama: "Syariah" } } },
            { program_studi: { ...PRODI, nama: "Kimia", fakultas: { nama: "Saintek" } } },
            { program_studi: { ...PRODI, nama: "Ekonomi", fakultas: { nama: "Syariah" } } },
         ],
         krs_detail: ["1", "2"].map((nim) => ({
            id: `k${nim}`,
            nilai_detail: nim === "1" ? [{ id_rencana_evaluasi: "e1", nilai: "80.5" }] : null,
            nilai_angka: nim === "1" ? 80.5 : null,
            nilai_huruf: nim === "1" ? "A-" : null,
            is_lulus: nim === "1" ? "LULUS" : null,
            krs: {
               status: "DISETUJUI",
               riwayat_pendidikan: {
                  id: `r${nim}`,
                  nim,
                  id_periode_masuk: 20241,
                  mahasiswa: { nama_mahasiswa: "Mahasiswa" },
                  program_studi: PRODI,
               },
            },
         })),
      },
      evaluasi: [{ id: "e1", bobot: "30", unsur_nilai: { nama: "UTS" } }],
      rps: { tujuan: "Tujuan", materi: "Materi", dokumen: null },
      pertanyaan: [
         { id: "q1", pertanyaan: "Tepat waktu", kategori_edom: { nama: "Pengelolaan Kelas" } },
         { id: "q2", pertanyaan: "Disiplin", kategori_edom: { nama: "Pengelolaan Kelas" } },
         { id: "q3", pertanyaan: "Jelas", kategori_edom: { nama: "Proses Pengajaran" } },
      ],
      pilihan: [{ id: "j1", jawaban: "Baik", nilai: "3" }],
   });
   const { data } = (await app.inject(`/kelas-kuliah/${ID}`)).json();

   expect(query.kelas.where).toEqual({ id: ID, ...DIAJAR });
   expect(data).toMatchObject({
      tanggal_mulai: "2026-09-01",
      tanggal_selesai: null,
      periode: "2026/2027 Ganjil",
      mode_kelas: "Luring",
      lingkup_kelas: "Internal",
      mbkm: true,
      kontrak_kuliah: { isi_kontrak: "Isi", dokumen: "https://contoh.test/kontrak.pdf" },
      metode_pengajaran: ["Team Teaching"],
      jadwal: { nama_hari: "Senin", jumlah_pertemuan: 6 },
      sebaran_program_studi: [
         { fakultas: "Syariah", program_studi: ["S1 - Hukum", "S1 - Ekonomi"] },
         { fakultas: "Saintek", program_studi: ["S1 - Kimia"] },
      ],
   });
   expect(data).toMatchObject({ nilai_dikunci: true, komposisi_nilai: [{ id: "e1", nama: "UTS", bobot: 30 }] });
   expect(data.rps).toEqual({ tujuan: "Tujuan", materi: "Materi", dokumen: null });
   expect(query.rps.where).toEqual({
      id_tahun_kurikulum_id_matakuliah_id_periode: { id_tahun_kurikulum: "tk", id_matakuliah: "mk", id_periode: 20261 },
   });
   expect(data.kuesioner).toEqual({
      pilihan: [{ id: "j1", jawaban: "Baik", nilai: 3 }],
      kategori: [
         {
            nama: "Pengelolaan Kelas",
            pertanyaan: [
               { id: "q1", pertanyaan: "Tepat waktu" },
               { id: "q2", pertanyaan: "Disiplin" },
            ],
         },
         { nama: "Proses Pengajaran", pertanyaan: [{ id: "q3", pertanyaan: "Jelas" }] },
      ],
   });
   expect(query.pertanyaan.where).toEqual({ id_periode: 20261, id_tingkat_pend: "s1" });
   expect(query.pilihan.where).toEqual({ id_periode: 20261, id_tingkat_pend: "s1" });
   expect(query.evaluasi.where).toEqual({ id_matakuliah: "mk", id_tahun_kurikulum: "tk", id_periode: 20261 });
   expect(data.pertemuan).toHaveLength(6);
   expect(data.pertemuan[0]).toMatchObject({
      rencana_materi: null,
      realisasi_materi: "Akad",
      hadir: 1,
      presensi: { "1": "Hadir", "2": null },
   });
   expect(data.pertemuan[0].presensi).not.toHaveProperty("undefined");
   expect(data.pertemuan[4]).toMatchObject({ sesi: 7, hadir: 0, presensi: { "1": "Sakit" } });
   expect(data.dosen).toMatchObject([
      {
         id: "1",
         nama_dosen_pengajar: "Dosen 1",
         status: "UTAMA",
         jadwal: { nama_hari: "Senin", jumlah_pertemuan: 6 },
         sesi: "1-3, 5, 7-8",
      },
      { id: "2", jadwal: null, sesi: null },
   ]);
   expect(data.peserta).toEqual([
      {
         id: "k1",
         nim: "1",
         nama: "Mahasiswa",
         program_studi: "S1 - Hukum",
         angkatan: 2024,
         status_krs: "DISETUJUI",
         presensi: { hadir: 4, total: 5 },
         nilai: { rincian: { e1: 80.5 }, angka: 80.5, huruf: "A-", lulus: true },
      },
      expect.objectContaining({
         id: "k2",
         presensi: { hadir: 0, total: 5 },
         nilai: { rincian: {}, angka: null, huruf: null, lulus: null },
      }),
   ]);
});

const matakuliahDetail = (lain: Record<string, unknown> = {}) => ({
   id: ID,
   kode: "MK1",
   nama: "Fikih",
   nama_en: null,
   sks: 2,
   id_tahun_kurikulum: "tk",
   id_program_studi: "ps",
   kelompok_matakuliah: null,
   mapping_jenis_matakuliah: null,
   program_studi: PRODI,
   tahun_kurikulum: { tahun: 2024 },
   koordinator_matakuliah: null,
   pengembang_rps: [],
   kelas_kuliah: [
      { id: "k1", nama: "A", periode: PERIODE },
      { id: "k2", nama: "A", periode: PERIODE_LALU },
   ],
   ...lain,
});

test("detail mata kuliah memuat isi tab untuk kurikulum mata kuliah itu dan periode terpilih", async () => {
   const { app, query } = await siapkan({
      matakuliah: matakuliahDetail(),
      cpl: [{ manajemen_cpl: { id: "l1", kode: "CPL1", deskripsi: "Mampu", deskripsi_en: null } }],
      cpmk: [{ id: "c1", kode: "CPMK1", deskripsi: "Paham", deskripsi_en: null }],
      rps: { tanggal_penyusunan: "2026-08-01T00:00:00.000Z", deskripsi: "Isi", tujuan: "Tujuan" },
      pembelajaran: [
         {
            id: "r1",
            sesi: "1",
            materi: "Akad",
            jenis_pertemuan: { nama: "Kuliah" },
            mapping_cpmk_pembelajaran: [{ pemetaan_cpmk: { id: "c1", kode: "CPMK1", deskripsi: "Paham" } }],
         },
      ],
      evaluasi: [
         {
            id: "e1",
            bobot: "30",
            unsur_nilai: { nama: "UTS", metode_evaluasi: { nama: "Tes", jenis_evaluasi: { nama: "Kognitif" } } },
            syarat_lulus_evaluasi: { nama: "Wajib" },
         },
      ],
   });
   const { data } = (await app.inject(`/mata-kuliah/${ID}?id_periode=20252`)).json();
   const kurikulum = { id_matakuliah: ID, id_tahun_kurikulum: "tk" };
   const perProdi = { ...kurikulum, id_program_studi: "ps" };

   expect(query.cpl.where).toEqual({ ...kurikulum, is_digunakan: "IYA" });
   expect(query.cpmk.where).toEqual(perProdi);
   expect(query.rps.where).toEqual({ id_tahun_kurikulum_id_matakuliah_id_periode: { ...kurikulum, id_periode: 20252 } });
   expect(query.pembelajaran.where).toEqual({ ...perProdi, id_periode: 20252 });
   expect(query.pembelajaran.select.kriteria_penilaian).toBe(true);
   expect(query.evaluasi.where).toEqual({ ...perProdi, id_periode: 20252 });
   expect(data).toMatchObject({
      periode: "2025/2026 Genap",
      cpl: [{ id: "l1", kode: "CPL1", deskripsi: "Mampu", deskripsi_en: null }],
      cpmk: [{ id: "c1", kode: "CPMK1", deskripsi: "Paham", deskripsi_en: null }],
      rps: { tanggal_penyusunan: "2026-08-01", deskripsi: "Isi", tujuan: "Tujuan" },
      rencana_pembelajaran: [{ id: "r1", sesi: 1, materi: "Akad", jenis_pertemuan: "Kuliah", cpmk: [{ id: "c1", kode: "CPMK1" }] }],
      rencana_evaluasi: [{ id: "e1", bobot: 30, unsur_nilai: "UTS", metode: "Tes", jenis: "Kognitif", syarat_lulus: "Wajib" }],
   });
});

test("pelaporan evaluasi menjumlahkan bobot per basis dan metode", async () => {
   const evaluasi = (bobot: string, metode: string | null, basis = "Kognitif") => ({
      id: `${metode}-${bobot}`,
      bobot,
      unsur_nilai: { nama: "Unsur", metode_evaluasi: metode && { nama: metode, jenis_evaluasi: { nama: basis } } },
      syarat_lulus_evaluasi: { nama: "Wajib" },
   });
   const { app } = await siapkan({
      matakuliah: matakuliahDetail(),
      evaluasi: [
         evaluasi("0.1", "Tugas"),
         evaluasi("20", "Proyek", "Hasil Proyek"),
         evaluasi("0.2", "Tugas"),
         evaluasi("30", "UTS"),
         evaluasi("5", null),
      ],
   });
   const { data } = (await app.inject(`/mata-kuliah/${ID}`)).json();

   expect(data.pelaporan_evaluasi).toEqual([
      {
         basis: "Kognitif",
         komponen: [
            { nama: "Tugas", bobot: 0.3 },
            { nama: "UTS", bobot: 30 },
         ],
      },
      { basis: "Hasil Proyek", komponen: [{ nama: "Proyek", bobot: 20 }] },
      { basis: null, komponen: [{ nama: null, bobot: 5 }] },
   ]);
});

test.each([
   ["periode aktif", "", 20252],
   ["periode yang pernah diajar, bukan yang lain", "?id_periode=20201", 20252],
])("detail mata kuliah memakai %s", async (_, alamat, idPeriode) => {
   const { app, query } = await siapkan({ matakuliah: matakuliahDetail(), periodeAktif: { id_periode: 20252 } });
   const { data } = (await app.inject(`/mata-kuliah/${ID}${alamat}`)).json();

   expect(query.pembelajaran.where.id_periode).toBe(idPeriode);
   expect(data).toMatchObject({ rps: null, cpl: [], cpmk: [], rencana_pembelajaran: [], rencana_evaluasi: [] });
});

test("detail mata kuliah memakai periode mengajar terbaru bila tidak diajar pada periode aktif", async () => {
   const { app, query } = await siapkan({ matakuliah: matakuliahDetail(), periodeAktif: { id_periode: 20262 } });
   await app.inject(`/mata-kuliah/${ID}`);

   expect(query.pembelajaran.where.id_periode).toBe(20261);
});

test("detail mata kuliah memuat kelengkapan dan dosen penanggung jawab", async () => {
   const { app, query } = await siapkan({
      matakuliah: matakuliahDetail({
         mapping_jenis_matakuliah: { nama: "Wajib Prodi" },
         merupakan_mku: null,
         ada_sap: "ADA",
         ada_silabus: "TIDAK_ADA",
         ada_bahan_ajar: null,
         ada_diktat: "ADA",
         koordinator_matakuliah: { koordinator: "1", nama_koordinator: "Dosen B" },
         pengembang_rps: [{ pengembang: "2", nama_pengembang: "Dosen C" }],
      }),
      pengajar: [{ nip_dosen_pengajar: "3", nama_dosen_pengajar: "Dosen D" }],
   });
   const { data } = (await app.inject(`/mata-kuliah/${ID}`)).json();

   expect(query.matakuliah.where).toEqual({ id: ID, kelas_kuliah: { some: DIAJAR } });
   expect(query.matakuliah.select.kelas_kuliah.where).toEqual(DIAJAR);
   expect(query.pengajar).toMatchObject({
      where: { kelas_kuliah: { id_matakuliah: ID, id_periode: 20261 } },
      distinct: ["nip_dosen_pengajar", "nama_dosen_pengajar"],
   });
   expect(data).toMatchObject({
      jenis: "Wajib Prodi",
      kelompok: null,
      merupakan_mku: false,
      ada_sap: true,
      ada_silabus: false,
      ada_bahan_ajar: false,
      ada_diktat: true,
      koordinator: { nip: "1", nama: "Dosen B" },
      pengembang_rps: [{ nip: "2", nama: "Dosen C" }],
      pengajar: [{ nip: "3", nama: "Dosen D" }],
   });
});

test.each(["kelas-kuliah", "mata-kuliah"])("%s: periode hanya yang pernah diajar", async (modul) => {
   const { app, query } = await siapkan({ periode: [PERIODE] });

   expect((await app.inject(`/${modul}/options`)).json().data).toEqual([PERIODE]);
   expect(query.periode.where).toEqual({ kelas_kuliah: { some: DIAJAR } });
});

test.each(["kelas-kuliah", "mata-kuliah"])("%s yang tidak diajar tidak ditemukan", async (modul) => {
   const { app } = await siapkan();

   expect((await app.inject(`/${modul}/${ID}`)).statusCode).toBe(404);
});

test.each(["kelas-kuliah", "mata-kuliah"])("%s menolak id yang bukan UUID dan sesi tanpa NIP", async (modul) => {
   expect((await (await siapkan()).app.inject(`/${modul}/1`)).statusCode).toBe(400);

   const { app, query } = await siapkan({}, null);
   for (const url of [`/${modul}`, `/${modul}/options`, `/${modul}/${ID}`]) {
      expect((await app.inject(url)).statusCode).toBe(401);
   }
   expect(query).toEqual({});
});
