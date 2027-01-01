import multipart from "@fastify/multipart";
import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import Fastify, { type FastifyPluginAsync } from "fastify";
import { Readable } from "node:stream";
import { keycloakAuthPlugin, type KeycloakUser } from "../../../prisma/keycloak-auth";
import { redis } from "../helpers/redis/redis";
import { perkuliahanAdministrasiPersetujuanKrsController } from "../modules/perkuliahan/administrasi/persetujuan-krs/controller";
import { perkuliahanProposalTugasAkhirDaftarController } from "../modules/perkuliahan/proposal-tugas-akhir/daftar/controller";
import { portalMahasiswaController } from "../modules/portal/mahasiswa/controller";
import type { routes as DaftarRute } from "../routes";
import ajvCompilerPlugin from "./ajv-compiler";
import { pasangAksesAkademik } from "./akses-operator";

const PRODI_A = "11111111-1111-4111-8111-111111111111";
const PRODI_B = "22222222-2222-4222-8222-222222222222";
const ID = "33333333-3333-4333-8333-333333333333";
const ID_LAIN = "44444444-4444-4444-8444-444444444444";

let mata: { mockRestore: () => void }[];
let simpanan: Map<string, string>;

beforeEach(() => {
   simpanan = new Map();
   mata = [
      spyOn(redis, "get").mockImplementation((async (key: string) => simpanan.get(key) ?? null) as never),
      spyOn(redis, "set").mockImplementation((async (key: string, isi: string) => simpanan.set(key, isi)) as never),
      spyOn(redis, "scanStream").mockImplementation((() => []) as never),
   ];
});

afterEach(() => mata.forEach((item) => item.mockRestore()));

const PENGGUNA: Record<string, { role_akses: string; prodi: string[] }> = {
   admin: { role_akses: "super_admin", prodi: [] },
   operatorA: { role_akses: "operator", prodi: [PRODI_A] },
   operatorB: { role_akses: "operator", prodi: [PRODI_B] },
   tanpaProdi: { role_akses: "operator", prodi: [] },
   dosen: { role_akses: "dosen", prodi: [PRODI_A] },
};

const siapkan = async (controller: FastifyPluginAsync, prefix: string, model: object = {}) => {
   const app = Fastify();

   await app.register(multipart);
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", {
      pengguna: {
         findUnique: async ({ where }: { where: { username: string } }) => {
            const { role_akses, prodi } = PENGGUNA[where.username];
            return { role_akses, pengguna_program_studi: prodi.map((id_program_studi) => ({ id_program_studi })) };
         },
      },
      pengguna_module_akses: { findFirst: async () => ({ module_slug: "akademik" }) },
      ...model,
   } as never);
   await app.register(keycloakAuthPlugin);
   app.authenticate = async (request) => {
      request.user = { preferred_username: request.headers.authorization } as KeycloakUser;
   };
   pasangAksesAkademik(app);
   await app.register(controller, { prefix });

   return (pengguna: string, url: string, method: "GET" | "PUT" | "POST" | "DELETE" = "GET", payload?: object, headers: object = {}) =>
      app.inject({ method, url: prefix + url, payload, headers: { ...headers, authorization: pengguna } });
};

/** Modul Google Drive menolak dimuat tanpa konfigurasi, sedangkan tes ini tidak memakainya (CI tidak punya kuncinya). */
const muatTanpaDrive = async <T>(muat: () => Promise<T>): Promise<T> => {
   const kosong = ["GOOGLE_DRIVE_KEY_FILE", "GOOGLE_DRIVE_FOLDER_ID"].filter((nama) => !process.env[nama]);

   for (const nama of kosong) process.env[nama] = "tes";
   try {
      return await muat();
   } finally {
      for (const nama of kosong) delete process.env[nama];
   }
};

const kumpulkanRute = async () => {
   const { routes } = await muatTanpaDrive(() => import("../routes"));
   const app = Fastify();
   const terbuka: string[] = [];
   const tertutup: string[] = [];

   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", {} as never);
   app.addHook("onRoute", ({ method, url, config }) => {
      if (method === "HEAD") return;
      (config?.aksesOperator ? terbuka : tertutup).push(`${method} ${url}`);
   });

   const daftar = async (grup: typeof DaftarRute, awal = "") => {
      for (const rute of grup) {
         await daftar(rute.children ?? [], awal + rute.prefix);
         for (const controller of rute.controller ?? []) await app.register(controller, { prefix: awal + rute.prefix });
      }
   };
   await daftar(routes);

   return { terbuka, tertutup };
};

test("hanya rute yang disepakati yang terbuka untuk operator", async () => {
   const { terbuka, tertutup } = await kumpulkanRute();
   const KRS = "/perkuliahan/administrasi/persetujuan-krs";
   const MHS = "/portal/mahasiswa";
   const PROPOSAL = "/perkuliahan/proposal-tugas-akhir/daftar";
   const TA = "/perkuliahan/data-tugas-akhir/daftar";

   expect(terbuka.sort()).toEqual(
      [
         "GET /auth/login/:username",
         `GET ${KRS}`,
         `GET ${KRS}/options`,
         `GET ${KRS}/:id_krs`,
         `PUT ${KRS}/setujui`,
         `PUT ${KRS}/kembalikan/:id_krs`,
         `GET ${MHS}`,
         `GET ${MHS}/options-sidebar-filter`,
         `GET ${MHS}/:id_riwayat_pendidikan`,
         `GET ${MHS}/status-semester`,
         `GET ${MHS}/kurikulum-mahasiswa`,
         `GET ${MHS}/kartu-rencana-studi`,
         `GET ${MHS}/kemajuan-belajar`,
         `GET ${MHS}/kartu-hasil-studi`,
         `GET ${MHS}/transkrip`,
         `GET ${MHS}/transkrip-obe`,
         `GET ${MHS}/nilai-kuliah`,
         `GET ${MHS}/nilai-konversi`,
         `GET ${MHS}/mk-mengulang`,
         `GET ${MHS}/berhenti-studi`,
         `GET ${MHS}/wisuda`,
         `GET ${MHS}/pengisian-kartu-rencana-studi/daftar-kelas`,
         `GET ${MHS}/pengisian-kartu-rencana-studi/krs-tersimpan`,
         `POST ${MHS}/pengisian-kartu-rencana-studi`,
         `DELETE ${MHS}/pengisian-kartu-rencana-studi/:id_krs_detail`,
         `PUT ${MHS}/pengisian-krs/:id_krs`,
         `GET ${PROPOSAL}`,
         `GET ${PROPOSAL}/cari-mahasiswa`,
         `GET ${PROPOSAL}/:id_proposal_tugas_akhir`,
         `GET ${PROPOSAL}/bimbingan-proposal`,
         `GET ${PROPOSAL}/syarat-ujian`,
         `POST ${PROPOSAL}`,
         `POST ${PROPOSAL}/bimbingan-proposal`,
         `PUT ${PROPOSAL}/:id_proposal_tugas_akhir`,
         `PUT ${PROPOSAL}/status/:id_proposal_tugas_akhir`,
         `GET ${TA}`,
         `GET ${TA}/:id_tugas_akhir`,
         `GET ${TA}/pembimbing`,
         `GET ${TA}/bimbingan`,
         `GET ${TA}/bimbingan/:id_konsultasi_bimbingan_ta`,
         `GET ${TA}/bimbingan/berkas/:id_konsultasi_bimbingan_ta`,
         `PUT ${TA}/bimbingan/keputusan/:id_konsultasi_bimbingan_ta`,
         `GET ${TA}/syarat-ujian/syarat-tugas-akhir`,
         `GET ${TA}/syarat-ujian/lampiran`,
         `GET ${TA}/syarat-ujian/berkas`,
         `PUT ${TA}/syarat-ujian/lampiran`,
      ].sort(),
   );
   expect(tertutup.length).toBeGreaterThan(100);
});

test("rute tanpa tanda, operator tanpa prodi, dan peran lain ditolak", async () => {
   const minta = await siapkan(portalMahasiswaController, "/portal/mahasiswa", {
      riwayat_pendidikan: { count: async () => 1 },
   });

   for (const [pengguna, url, method] of [
      ["operatorA", "/options", "GET"],
      ["operatorA", `/hitung-ulang/${ID}`, "PUT"],
      ["operatorA", "/sunting-krs", "POST"],
      ["operatorA", `/${ID}`, "PUT"],
      ["tanpaProdi", `/${ID}`, "GET"],
      ["dosen", `/${ID}`, "GET"],
   ] as const) {
      expect((await minta(pengguna, url, method, method === "GET" ? undefined : {})).statusCode).toBe(403);
   }
});

test("data prodi lain dijawab 404, termasuk saat isinya sudah ada di cache", async () => {
   const hitung: unknown[] = [];
   const minta = await siapkan(portalMahasiswaController, "/portal/mahasiswa", {
      riwayat_pendidikan: {
         count: async ({ where }: { where: { id_prodi: { in: string[] } } }) => (
            hitung.push(where),
            where.id_prodi.in.includes(PRODI_A) ? 1 : 0
         ),
      },
      status_semester: { findMany: async () => [{ id: "rahasia" }] },
   });
   const url = `/status-semester?id_riwayat_pendidikan=${ID}`;

   expect((await minta("operatorA", url)).json().data).toEqual([{ id: "rahasia" }]);
   const ditolak = await minta("operatorB", url);
   expect(ditolak.statusCode).toBe(404);
   expect(ditolak.body).not.toContain("rahasia");
   expect((await minta("admin", url)).statusCode).toBe(200);
   expect(hitung).toEqual([
      { id: { in: [ID] }, id_prodi: { in: [PRODI_A] } },
      { id: { in: [ID] }, id_prodi: { in: [PRODI_B] } },
   ]);
});

test("id_program_studi di luar cakupan ditolak walau mahasiswanya sesuai", async () => {
   const minta = await siapkan(portalMahasiswaController, "/portal/mahasiswa", { riwayat_pendidikan: { count: async () => 1 } });
   const url = `/transkrip-obe?id_riwayat_pendidikan=${ID}&id_tahun_kurikulum=${ID}&id_program_studi=${PRODI_B}`;

   expect((await minta("operatorA", url)).statusCode).toBe(404);
});

test("daftar proposal disaring per prodi dan cache-nya tidak dipakai bersama", async () => {
   const where: Record<string, unknown>[] = [];
   const minta = await siapkan(perkuliahanProposalTugasAkhirDaftarController, "/proposal", {
      proposal_tugas_akhir: {
         findMany: async (opsi: { where: Record<string, unknown> }) => (where.push(opsi.where), []),
         count: async () => where.length,
      },
   });
   const url = "?page=0&limit=10";

   for (const pengguna of ["operatorA", "operatorB", "admin", "operatorA"]) expect((await minta(pengguna, url)).statusCode).toBe(200);

   expect(where).toEqual([
      { riwayat_pendidikan: { id_prodi: { in: [PRODI_A] } } },
      { riwayat_pendidikan: { id_prodi: { in: [PRODI_B] } } },
      {},
   ]);
   expect(simpanan.size).toBe(3);
});

test("menyetujui banyak KRS ditolak seluruhnya bila ada satu dari prodi lain", async () => {
   let diubah = 0;
   const minta = await siapkan(perkuliahanAdministrasiPersetujuanKrsController, "/krs", {
      krs: { count: async () => 1 },
      $transaction: async () => diubah++,
   });
   const hasil = await minta("operatorA", "/setujui", "PUT", { id_krs: [ID, ID_LAIN] });

   expect(hasil.statusCode).toBe(404);
   expect(diubah).toBe(0);
});

test("pembimbing tidak bisa ditambahkan ke proposal prodi lain yang diselipkan", async () => {
   const minta = await siapkan(perkuliahanProposalTugasAkhirDaftarController, "/proposal", {
      proposal_tugas_akhir: {
         count: async ({ where }: { where: { id: { in: string[] } } }) => where.id.in.filter((id) => id === ID).length,
      },
      pembimbing_proposal: { createMany: async () => ({}) },
   });
   const baris = (id_proposal_tugas_akhir: string) => ({ id_proposal_tugas_akhir, nip_dosen: "1", nama_dosen: "Contoh", pembiming_ke: 1 });

   expect((await minta("operatorA", "/bimbingan-proposal", "POST", { pembimbing_proposal: [baris(ID), baris(ID_LAIN)] })).statusCode).toBe(
      404,
   );
   expect((await minta("operatorA", "/bimbingan-proposal", "POST", { pembimbing_proposal: [baris(ID)] })).statusCode).toBe(200);
});

test("daftar mahasiswa dan jumlah totalnya disaring dengan syarat yang sama", async () => {
   const where: unknown[] = [];
   const minta = await siapkan(portalMahasiswaController, "/portal/mahasiswa", {
      status_mahasiswa: { findMany: async () => [] },
      jenis_keluar: { findMany: async () => [] },
      riwayat_pendidikan: {
         findMany: async (opsi: { where: unknown }) => (where.push(opsi.where), []),
         count: async (opsi: { where: unknown }) => (where.push(opsi.where), 0),
      },
   });

   expect((await minta("operatorA", `?page=0&limit=10&id_program_studi=${PRODI_B}`)).statusCode).toBe(200);
   expect(where).toHaveLength(2);
   for (const syarat of where) expect(syarat).toMatchObject({ AND: [{ id_prodi: { in: [PRODI_A] } }], id_prodi: PRODI_B });
});

test("pencarian mahasiswa untuk proposal memakai parameter search dan disaring per prodi", async () => {
   const where: Record<string, unknown>[] = [];
   const minta = await siapkan(perkuliahanProposalTugasAkhirDaftarController, "/proposal", {
      riwayat_pendidikan: { findMany: async (opsi: { where: Record<string, unknown> }) => (where.push(opsi.where), []) },
   });

   expect((await minta("operatorA", "/cari-mahasiswa?search=budi")).statusCode).toBe(200);
   expect(where[0]).toMatchObject({ id_prodi: { in: [PRODI_A] } });
   expect(JSON.stringify(where[0])).toContain("budi");
});

const siapkanTugasAkhir = async (model: object) => {
   const { perkuliahanDataTugasAkhirDaftarController } = await muatTanpaDrive(
      () => import("../modules/perkuliahan/data-tugas-akhir/daftar/controller"),
   );
   return await siapkan(perkuliahanDataTugasAkhirDaftarController, "/ta", model);
};

type SyaratProdi = { riwayat_pendidikan: { id_prodi: { in: string[] } } };
const punyaProdiA = (syarat: SyaratProdi) => (syarat.riwayat_pendidikan.id_prodi.in.includes(PRODI_A) ? 1 : 0);

test("daftar tugas akhir dan jumlahnya disaring dengan syarat yang sama", async () => {
   const where: unknown[] = [];
   const minta = await siapkanTugasAkhir({
      tugas_akhir: {
         findMany: async (opsi: { where: unknown }) => (where.push(opsi.where), []),
         count: async (opsi: { where: unknown }) => (where.push(opsi.where), 0),
      },
   });

   expect((await minta("operatorA", "?page=0&limit=10")).statusCode).toBe(200);
   expect(where).toEqual(Array(2).fill({ riwayat_pendidikan: { id_prodi: { in: [PRODI_A] } } }));
});

test.each([
   ["detail tugas akhir", `/${ID}`, "tugas_akhir", "findUnique"],
   ["pembimbing", `/pembimbing?id_tugas_akhir=${ID}`, "dosen_pembimbing_ta", "findMany"],
   ["daftar bimbingan", `/bimbingan?id_tugas_akhir=${ID}`, "konsultasi_bimbingan_ta", "findMany"],
   ["detail bimbingan", `/bimbingan/${ID}`, "konsultasi_bimbingan_ta", "findUnique"],
   ["syarat tugas akhir", `/syarat-ujian/syarat-tugas-akhir?id_tugas_akhir=${ID}`, "tugas_akhir", "findUnique"],
   ["lampiran syarat ujian", `/syarat-ujian/lampiran?id_tugas_akhir=${ID}`, "lampiran_syarat_ujian_ta", "findMany"],
])("%s prodi lain dijawab 404, sebelum maupun sesudah ada di cache", async (_, url, tabel, metode) => {
   let dibaca = 0;
   const isi = { id: "rahasia", aturan_tugas_akhir: { id: "rahasia" } };
   const model: Record<string, Record<string, unknown>> = {
      tugas_akhir: { count: async ({ where }: { where: SyaratProdi }) => punyaProdiA(where) },
      konsultasi_bimbingan_ta: { count: async ({ where }: { where: { tugas_akhir: SyaratProdi } }) => punyaProdiA(where.tugas_akhir) },
   };
   model[tabel] = { ...model[tabel], [metode]: async () => (dibaca++, metode === "findMany" ? [isi] : isi) };
   const minta = await siapkanTugasAkhir(model);

   expect((await minta("operatorB", url)).statusCode).toBe(404);
   expect(dibaca).toBe(0);

   const sah = await minta("operatorA", url);
   expect(sah.statusCode).toBe(200);
   expect(sah.body).toContain("rahasia");
   expect(simpanan.size).toBe(1);

   const ditolak = await minta("operatorB", url);
   expect(ditolak.statusCode).toBe(404);
   expect(ditolak.body).not.toContain("rahasia");
   expect(dibaca).toBe(1);
});

test("syarat dari aturan lain dijawab 404 tanpa mengunggah berkas", async () => {
   const penyimpanan = await muatTanpaDrive(() => import("../lib/google-drive"));
   const diunggah = spyOn(penyimpanan.drive.files, "create").mockImplementation((async () => ({
      data: { id: "baru", name: "baru.pdf", webViewLink: "v", webContentLink: "d" },
   })) as never);
   mata.push(diunggah);
   const ATURAN = "55555555-5555-4555-8555-555555555555";
   const tersimpan: unknown[] = [];
   const minta = await siapkanTugasAkhir({
      tugas_akhir: { findUnique: async () => ({ id_aturan_tugas_akhir: ATURAN }) },
      syarat_tugas_akhir: {
         findFirst: async ({ where }: { where: { id: string; tahap_aturan_tugas_akhir?: { id_aturan_tugas_akhir: string } } }) =>
            where.id === ID || where.tahap_aturan_tugas_akhir?.id_aturan_tugas_akhir !== ATURAN ? { id: where.id } : null,
      },
      lampiran_syarat_ujian_ta: { findFirst: async () => null, upsert: async (opsi: unknown) => tersimpan.push(opsi) },
   });
   const unggah = async (id_syarat_tugas_akhir: string) => {
      const form = new FormData();
      form.append("id_tugas_akhir", ID);
      form.append("id_syarat_tugas_akhir", id_syarat_tugas_akhir);
      form.append("file_lampiran", new Blob(["%PDF-1.7\n%isi berkas"]), "ktp.pdf");
      const badan = new Response(form);
      const tipe = badan.headers.get("content-type");

      return await minta("admin", "/syarat-ujian/upload-file-lampiran", "POST", Buffer.from(await badan.arrayBuffer()), {
         "content-type": tipe,
      });
   };

   expect((await unggah(ID_LAIN)).statusCode).toBe(404);
   expect(diunggah).not.toHaveBeenCalled();
   expect(tersimpan).toEqual([]);

   expect((await unggah(ID)).statusCode).toBe(200);
   expect(diunggah).toHaveBeenCalledTimes(1);
   expect(tersimpan).toHaveLength(1);
});

test("keputusan syarat ujian: prodi lain 404, catatan wajib saat menolak, berkas yang berubah 409", async () => {
   let berkas = "a.pdf";
   let ada = true;
   const sebelumnya = { nilai: "TIDAK", catatan: null };
   const diubah: unknown[] = [];
   const minta = await siapkanTugasAkhir({
      tugas_akhir: { count: async ({ where }: { where: SyaratProdi }) => punyaProdiA(where) },
      lampiran_syarat_ujian_ta: {
         updateMany: async ({ where, data }: { where: { file_name: string }; data: unknown }) => {
            const count = ada && where.file_name === berkas ? 1 : 0;
            if (count) diubah.push(data);
            return { count };
         },
         findFirst: async () => (ada ? { file_name: berkas } : null),
      },
   });
   const putuskan = (pengguna: string, isi: object) =>
      minta(pengguna, "/syarat-ujian/lampiran", "PUT", {
         id_tugas_akhir: ID,
         id_syarat_tugas_akhir: ID_LAIN,
         file_name: "a.pdf",
         sebelumnya,
         ...isi,
      });

   expect((await putuskan("operatorB", { keputusan: "SETUJU" })).statusCode).toBe(404);
   expect(diubah).toHaveLength(0);

   const tanpaCatatan = await putuskan("operatorA", { keputusan: "TOLAK", catatan: "  " });
   expect(tanpaCatatan.statusCode).toBe(400);
   expect(tanpaCatatan.json().errors).toEqual({ catatan: "Catatan wajib diisi." });

   expect((await putuskan("operatorA", { keputusan: "TOLAK", catatan: "buram" })).statusCode).toBe(200);
   expect(diubah[0]).toMatchObject({ is_valid: "TIDAK", catatan: "buram" });

   berkas = "b.pdf";
   expect((await putuskan("operatorA", { keputusan: "SETUJU" })).statusCode).toBe(409);
   ada = false;
   expect((await putuskan("operatorA", { keputusan: "SETUJU" })).statusCode).toBe(404);
});

test("keputusan bimbingan prodi lain dijawab 404 tanpa mengubah data", async () => {
   let diubah = 0;
   const minta = await siapkanTugasAkhir({
      konsultasi_bimbingan_ta: {
         count: async ({ where }: { where: { tugas_akhir: SyaratProdi } }) => punyaProdiA(where.tugas_akhir),
         updateMany: async () => (diubah++, { count: 1 }),
      },
   });
   const url = `/bimbingan/keputusan/${ID}`;
   const sebelumnya = { nilai: "TIDAK", catatan: null, diperbarui: null };

   expect((await minta("operatorB", url, "PUT", { keputusan: "SETUJU", sebelumnya })).statusCode).toBe(404);
   expect(diubah).toBe(0);
   expect((await minta("operatorA", url, "PUT", { keputusan: "TOLAK", sebelumnya })).statusCode).toBe(400);
   expect((await minta("operatorA", url, "PUT", { keputusan: "SETUJU", sebelumnya })).statusCode).toBe(200);
   expect(diubah).toBe(1);
});

test("menyunting bimbingan menjadi disetujui menghapus catatan penolakan", async () => {
   const data: Record<string, unknown>[] = [];
   const minta = await siapkanTugasAkhir({
      konsultasi_bimbingan_ta: { updateMany: async (opsi: { data: Record<string, unknown> }) => (data.push(opsi.data), { count: 1 }) },
   });
   const isi = {
      id_tugas_akhir: ID,
      id_dosen_pembimbing_ta: ID,
      topik: "Bab 1",
      tanggal_bimbingan: "2026-12-01",
      sebelumnya: { nilai: "TIDAK", catatan: "buram", diperbarui: null },
   };

   await minta("admin", `/bimbingan/${ID}`, "PUT", { ...isi, disetujui: "IYA" });
   await minta("admin", `/bimbingan/${ID}`, "PUT", { ...isi, disetujui: "TIDAK" });

   expect(data[0].catatan).toBeNull();
   expect(data[1].catatan).toBeUndefined();
});

/** Dua pemeriksa membuka halaman saat statusnya masih menunggu; yang kedua memutuskan setelah yang pertama. */
for (const { nama, url, kolom, model, isi } of [
   {
      nama: "syarat ujian",
      url: "/syarat-ujian/lampiran",
      kolom: "is_valid",
      model: "lampiran_syarat_ujian_ta",
      isi: { id_tugas_akhir: ID, id_syarat_tugas_akhir: ID_LAIN, file_name: "a.pdf", keputusan: "TOLAK", catatan: "terlambat" },
   },
   {
      nama: "bimbingan",
      url: `/bimbingan/keputusan/${ID}`,
      kolom: "disetujui",
      model: "konsultasi_bimbingan_ta",
      isi: { keputusan: "TOLAK", catatan: "terlambat" },
   },
   {
      nama: "form ubah bimbingan",
      url: `/bimbingan/${ID}`,
      kolom: "disetujui",
      model: "konsultasi_bimbingan_ta",
      isi: { id_tugas_akhir: ID, id_dosen_pembimbing_ta: ID, topik: "Bab 1", tanggal_bimbingan: "2026-12-01", disetujui: "TIDAK" },
   },
]) {
   test(`keputusan ${nama} dari halaman lama ditolak 409 tanpa menimpa keputusan lain`, async () => {
      let baris: Record<string, unknown> | null = { [kolom]: "IYA", catatan: null, file_name: "a.pdf" };
      const minta = await siapkanTugasAkhir({
         [model]: {
            updateMany: async ({ where, data }: { where: Record<string, unknown>; data: Record<string, unknown> }) => {
               const cocok = baris && [kolom, "catatan"].every((kunci) => !(kunci in where) || where[kunci] === baris?.[kunci]);
               if (cocok) baris = { ...baris, ...data };
               return { count: cocok ? 1 : 0 };
            },
            findFirst: async () => baris,
            findUnique: async () => baris,
         },
      });
      const putuskan = (sebelumnya?: object) =>
         minta("admin", url, "PUT", { ...isi, sebelumnya: sebelumnya && { diperbarui: null, ...sebelumnya } });

      const usang = await putuskan({ nilai: "TIDAK", catatan: null });
      expect(usang.statusCode).toBe(409);
      expect(usang.json().message).toContain("sudah diubah pemeriksa lain");
      expect(baris).toMatchObject({ [kolom]: "IYA", catatan: null });

      expect((await putuskan()).statusCode).toBe(400);
      expect((await putuskan({ nilai: "IYA", catatan: null })).statusCode).toBe(200);
      expect(baris).toMatchObject({ [kolom]: "TIDAK" });

      baris = { [kolom]: null, catatan: null, file_name: "a.pdf" };
      expect((await putuskan({ nilai: null, catatan: null })).statusCode).toBe(200);

      baris = null;
      expect((await putuskan({ nilai: "TIDAK", catatan: null })).statusCode).toBe(404);
   });
}

test("keputusan atas catatan bimbingan yang baru diubah mahasiswa ditolak 409", async () => {
   const DILIHAT = "2027-01-01T01:00:00.000Z";
   const where: { update_at: Date | null }[] = [];
   const minta = await siapkanTugasAkhir({
      konsultasi_bimbingan_ta: {
         updateMany: async (opsi: { where: { update_at: Date | null } }) => {
            where.push(opsi.where);
            return { count: opsi.where.update_at?.toISOString() === "2027-01-01T02:00:00.000Z" ? 1 : 0 };
         },
         findUnique: async () => ({ disetujui: "TIDAK", catatan: null }),
      },
   });
   const putuskan = (diperbarui: string | null) =>
      minta("admin", `/bimbingan/keputusan/${ID}`, "PUT", {
         keputusan: "SETUJU",
         sebelumnya: { nilai: "TIDAK", catatan: null, diperbarui },
      });

   const usang = await putuskan(DILIHAT);
   expect(usang.statusCode).toBe(409);
   expect(usang.json().message).toContain("baru saja diubah");
   expect(where[0].update_at).toEqual(new Date(DILIHAT));
   expect((await putuskan("2027-01-01T02:00:00.000Z")).statusCode).toBe(200);
   expect((await putuskan(null)).statusCode).toBe(409);
   expect(where[2].update_at).toBeNull();
});

const TAUTAN = "https://drive.google.com/file/d/berkas-contoh-1/view";

for (const { nama, url, model } of [
   {
      nama: "syarat ujian",
      url: `/syarat-ujian/berkas?id_tugas_akhir=${ID}&id_syarat_tugas_akhir=${ID_LAIN}`,
      model: (lampiran: object | null) => ({
         tugas_akhir: { count: async ({ where }: { where: SyaratProdi }) => punyaProdiA(where) },
         lampiran_syarat_ujian_ta: {
            findFirst: async ({ where }: { where: object }) =>
               Bun.deepEquals(where, { id_tugas_akhir: ID, id_syarat_tugas_akhir: ID_LAIN }) ? lampiran : null,
         },
      }),
   },
   {
      nama: "lampiran bimbingan",
      url: `/bimbingan/berkas/${ID}`,
      model: (lampiran: object | null) => ({
         konsultasi_bimbingan_ta: {
            count: async ({ where }: { where: { tugas_akhir: SyaratProdi } }) => punyaProdiA(where.tugas_akhir),
         },
         lampiran_konsultasi_ta: {
            findUnique: async ({ where }: { where: object }) =>
               Bun.deepEquals(where, { id_konsultasi_bimbingan_ta: ID }) ? lampiran : null,
         },
      }),
   },
]) {
   test(`berkas ${nama} dibuka lewat server hanya untuk prodi sendiri`, async () => {
      const penyimpanan = await muatTanpaDrive(() => import("../lib/google-drive"));
      const dibaca: unknown[] = [];
      let adaDiDrive = true;
      mata.push(
         spyOn(penyimpanan.drive.files, "get").mockImplementation((async ({ fileId }: { fileId: string }) => {
            dibaca.push(fileId);
            if (!adaDiDrive) throw Object.assign(new Error("hilang"), { response: { status: 404 } });
            return { data: Readable.from(Buffer.from("isi berkas")) };
         }) as never),
      );
      const minta = await siapkanTugasAkhir(model({ file_name: "ktp.PDF", view_link: null, download_link: TAUTAN }));

      expect((await minta("operatorB", url)).statusCode).toBe(404);
      expect(dibaca).toEqual([]);

      const hasil = await minta("operatorA", url);
      expect(hasil.statusCode).toBe(200);
      expect(hasil.body).toBe("isi berkas");
      expect(hasil.headers).toMatchObject({
         "content-type": "application/pdf",
         "cache-control": "private, no-store",
         "x-content-type-options": "nosniff",
      });
      expect(dibaca).toEqual(["berkas-contoh-1"]);

      adaDiDrive = false;
      const hilang = await minta("admin", url);
      expect([hilang.statusCode, hilang.json().message]).toEqual([404, "Berkas tidak ditemukan."]);

      const tanpaLampiran = await siapkanTugasAkhir(model(null));
      expect((await tanpaLampiran("admin", url)).json().message).toBe("Berkas tidak ditemukan.");
   });
}

test("berkas dengan jenis tak dikenal diunduh, bukan dijalankan browser", async () => {
   const penyimpanan = await muatTanpaDrive(() => import("../lib/google-drive"));
   mata.push(spyOn(penyimpanan.drive.files, "get").mockImplementation((async () => ({ data: Readable.from("<script>") })) as never));
   const minta = await siapkanTugasAkhir({
      lampiran_konsultasi_ta: { findUnique: async () => ({ file_name: "a.html", view_link: TAUTAN, download_link: null }) },
   });

   expect((await minta("admin", `/bimbingan/berkas/${ID}`)).headers["content-type"]).toBe("application/octet-stream");
});
