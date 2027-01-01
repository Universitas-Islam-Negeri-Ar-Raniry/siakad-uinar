import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import Fastify, { type FastifyPluginAsync } from "fastify";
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

   return (pengguna: string, url: string, method: "GET" | "PUT" | "POST" | "DELETE" = "GET", payload?: object) =>
      app.inject({ method, url: prefix + url, payload, headers: { authorization: pengguna } });
};

/** Modul Google Drive menolak dimuat tanpa konfigurasi, sedangkan tes ini hanya membaca daftar rute (CI tidak punya kuncinya). */
const muatRoutes = async () => {
   const kosong = ["GOOGLE_DRIVE_KEY_FILE", "GOOGLE_DRIVE_FOLDER_ID"].filter((nama) => !process.env[nama]);

   for (const nama of kosong) process.env[nama] = "tes";
   try {
      return (await import("../routes")).routes;
   } finally {
      for (const nama of kosong) delete process.env[nama];
   }
};

const kumpulkanRute = async () => {
   const routes = await muatRoutes();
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
