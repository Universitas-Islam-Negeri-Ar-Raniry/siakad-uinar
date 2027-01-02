import { expect, test } from "bun:test";
import Fastify from "fastify";
import type { KeycloakUser } from "../../../../prisma/keycloak-auth";
import { jadwalJadwalMingguanController } from "./jadwal-mingguan/controller";
import { jadwalJadwalSemesterController } from "./jadwal-semester/controller";
import { jadwalKalenderAkademikController } from "./kalender-akademik/controller";

const NIP = "198001012005011001";

// Di aplikasi, Date hasil query sudah menjadi teks ISO dan Decimal menjadi number (prisma/prisma.ts).
const tanggalDb = (tanggal: string) => `${tanggal}T00:00:00.000Z`;
const jamDb = (jam: string) => ({ waktu: `1970-01-01T${jam}:00.000Z` });

const siapkan = async (hasil: Record<string, unknown> = {}, nip: string | null = NIP) => {
   const app = Fastify();
   const query: Record<string, any> = {};
   const tiruan = (nama: string, bawaan: unknown) => async (args: unknown) => {
      query[nama] = args;
      return hasil[nama] ?? bawaan;
   };

   app.decorate("prisma", {
      periode: { findFirst: tiruan("periodeAktif", null), findMany: tiruan("periode", []) },
      kalender_akademik: { findMany: tiruan("kalender", []) },
      kelas_kuliah_jadwal: { findMany: tiruan("jadwal", []) },
      kelas_kuliah: { findMany: tiruan("kelas", []) },
   } as never);
   app.addHook("onRequest", async (request) => {
      if (nip) request.user = { preferred_username: nip } as KeycloakUser;
   });

   await app.register(jadwalKalenderAkademikController, { prefix: "/kalender-akademik" });
   await app.register(jadwalJadwalMingguanController, { prefix: "/jadwal-mingguan" });
   await app.register(jadwalJadwalSemesterController, { prefix: "/jadwal-semester" });

   return { app, query };
};

const pertemuan = (sesi: number, tanggal: string, lain: Record<string, unknown> = {}) => ({
   id: `p${sesi}`,
   sesi,
   tanggal: tanggalDb(tanggal),
   status_jadwal: "TERJADWAL",
   jenis_pertemuan: { nama: "Kuliah", termasuk_ujian: "TIDAK" },
   jam_mulai: jamDb("08:00"),
   jam_selesai: jamDb("09:40"),
   ruang_kuliah: { kode: "A1", nama: null },
   kelas_kuliah_dosen_pengajar: { nama_dosen_pengajar: "Dosen A" },
   ...lain,
});

const kelas = (nama: string, jadwal: unknown[]) => ({
   id: nama,
   nama: "A",
   jumlah_pertemuan: 16,
   matakuliah: { kode: nama, nama, sks: 3 },
   kelas_kuliah_dosen_pengajar: [{ nama_dosen_pengajar: "Dosen A", status: "UTAMA" }],
   kelas_kuliah_jadwal: jadwal,
});

test("kalender akademik memakai periode aktif bila periode tidak dipilih", async () => {
   const { app, query } = await siapkan({
      periodeAktif: { id_periode: 20261 },
      kalender: [
         {
            id: "k1",
            tanggal_mulai: tanggalDb("2026-09-01"),
            tanggal_selesai: tanggalDb("2026-09-05"),
            keterangan: null,
            kegiatan_akademik: { nama: "Pengisian KRS" },
            libur_akademik: null,
         },
      ],
   });
   const respons = await app.inject("/kalender-akademik");

   expect(query.kalender.where).toEqual({ id_periode: 20261 });
   expect(respons.json().data[0]).toMatchObject({ tanggal_mulai: "2026-09-01", tanggal_selesai: "2026-09-05" });
});

test("kalender akademik kosong bila tidak ada periode aktif", async () => {
   const { app, query } = await siapkan();

   expect((await app.inject("/kalender-akademik")).json()).toEqual({ success: true, data: [] });
   expect(query.kalender).toBeUndefined();
});

test("jadwal mingguan dibatasi ke NIP yang login, Senin sampai Minggu", async () => {
   const { app, query } = await siapkan({
      jadwal: [
         {
            ...pertemuan(3, "2026-12-31"),
            rencana_materi: "Materi",
            kelas_kuliah: { nama: "A", matakuliah: { kode: "MK1", nama: "Fikih", sks: 2 } },
         },
      ],
   });
   // 1 Januari 2027 adalah hari Jumat.
   const respons = await app.inject("/jadwal-mingguan?tanggal=2027-01-01&nip=lain");

   expect(query.jadwal.where).toEqual({
      tanggal: { gte: new Date("2026-12-28"), lte: new Date("2027-01-03") },
      kelas_kuliah_dosen_pengajar: { nip_dosen_pengajar: NIP },
   });
   expect(respons.json().data.minggu).toEqual({ mulai: "2026-12-28", selesai: "2027-01-03" });
   expect(respons.json().data.jadwal).toEqual([
      {
         id: "p3",
         sesi: 3,
         tanggal: "2026-12-31",
         status_jadwal: "TERJADWAL",
         rencana_materi: "Materi",
         jenis_pertemuan: "Kuliah",
         jam_mulai: "08:00",
         jam_selesai: "09:40",
         ruang: { kode: "A1", nama: null },
         matakuliah: { kode: "MK1", nama: "Fikih", sks: 2 },
         kelas: "A",
      },
   ]);
});

test.each([
   ["2026-12-28", "2026-12-28"],
   ["2027-01-03", "2026-12-28"],
   ["2027-01-04", "2027-01-04"],
])("tanggal %s masuk ke minggu yang dimulai %s", async (tanggal, mulai) => {
   const { app } = await siapkan();

   expect((await app.inject(`/jadwal-mingguan?tanggal=${tanggal}`)).json().data.minggu.mulai).toBe(mulai);
});

test.each(["2026-02-30", "2026-13-01", "kemarin"])("jadwal mingguan menolak tanggal %s", async (tanggal) => {
   const { app } = await siapkan();

   expect((await app.inject(`/jadwal-mingguan?tanggal=${tanggal}`)).statusCode).toBe(400);
});

test("jadwal semester dibatasi ke kelas yang diajar NIP yang login", async () => {
   const { app, query } = await siapkan();
   await app.inject("/jadwal-semester?id_periode=20261");
   await app.inject("/jadwal-semester/options");

   const diajar = { kelas_kuliah_dosen_pengajar: { some: { nip_dosen_pengajar: NIP } } };
   expect(query.kelas.where).toEqual({ id_periode: 20261, ...diajar });
   expect(query.periode.where).toEqual({ kelas_kuliah: { some: diajar } });
});

test("jadwal rutin diambil dari hari tersering tanpa ujian, kelas tanpa jadwal di akhir", async () => {
   const ujian = { jenis_pertemuan: { nama: "UTS", termasuk_ujian: "IYA" } };
   const { app } = await siapkan({
      periodeAktif: { id_periode: 20261 },
      kelas: [
         kelas("Tanpa jadwal", []),
         kelas("Selasa", [pertemuan(1, "2026-09-08")]),
         kelas("Senin", [
            pertemuan(1, "2026-09-09", ujian),
            pertemuan(2, "2026-09-16", ujian),
            pertemuan(3, "2026-09-07", { status_jadwal: "SELESAI" }),
         ]),
      ],
   });
   const { data } = (await app.inject("/jadwal-semester")).json();

   expect(data.map((item: { id: string }) => item.id)).toEqual(["Senin", "Selasa", "Tanpa jadwal"]);
   expect(data[0].jadwal_rutin).toEqual({
      hari: 1,
      nama_hari: "Senin",
      jam_mulai: "08:00",
      jam_selesai: "09:40",
      ruang: { kode: "A1", nama: null },
      jenis_pertemuan: "Kuliah",
      jumlah_pertemuan: 1,
   });
   expect(data[0].progres).toEqual({ selesai: 1, total: 16 });
   expect(data[0].pertemuan[0]).toMatchObject({ tanggal: "2026-09-09", nama_hari: "Rabu", termasuk_ujian: true });
   expect(data[2].jadwal_rutin).toBeNull();
});

test.each(["/jadwal-mingguan", "/jadwal-semester", "/jadwal-semester/options"])("%s menolak sesi tanpa NIP", async (url) => {
   const { app, query } = await siapkan({}, null);

   expect((await app.inject(url)).statusCode).toBe(401);
   expect(query).toEqual({});
});
