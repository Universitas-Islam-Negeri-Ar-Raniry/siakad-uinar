import { expect, test } from "bun:test";
import type { PrismaClient } from "../../../../../../generated/prisma/client";
import {
   getSyaratMilikTugasAkhirRepository,
   putuskanLampiranRepository,
   simpanLampiranRepository,
   ubahBimbinganRepository,
} from "./pemeriksaan";

const TA = "11111111-1111-4111-8111-111111111111";
const SYARAT = "22222222-2222-4222-8222-222222222222";
const ATURAN = "33333333-3333-4333-8333-333333333333";

type Opsi = { where: Record<string, unknown>; data?: Record<string, unknown>; update?: Record<string, unknown> };

const lampiran = (jumlah: number) => {
   const panggilan: Opsi[] = [];
   const prisma = { lampiran_syarat_ujian_ta: { updateMany: async (opsi: Opsi) => (panggilan.push(opsi), { count: jumlah }) } };
   return { panggilan, prisma: prisma as unknown as PrismaClient };
};

const kunci = { id_tugas_akhir: TA, id_syarat_tugas_akhir: SYARAT, file_name: "a.pdf" };
const menunggu = { nilai: "TIDAK", catatan: null } as const;

test("keputusan hanya mengenai berkas dan status yang dilihat pemeriksa", async () => {
   const { panggilan, prisma } = lampiran(0);

   expect(await putuskanLampiranRepository(prisma, kunci, menunggu, { nilai: "IYA", catatan: null }, false, "op")).toBe(0);
   expect(panggilan[0].where).toEqual({ ...kunci, is_valid: "TIDAK", catatan: null });
});

test("tanggal validasi diisi saat diputuskan dan dikosongkan saat dibatalkan", async () => {
   const { panggilan, prisma } = lampiran(1);

   await putuskanLampiranRepository(prisma, kunci, menunggu, { nilai: "TIDAK", catatan: "buram" }, false, "op");
   await putuskanLampiranRepository(prisma, kunci, { nilai: "TIDAK", catatan: "buram" }, { nilai: "TIDAK", catatan: null }, true, "op");

   expect(panggilan[0].data).toMatchObject({ is_valid: "TIDAK", catatan: "buram", user_modified: "op" });
   expect(panggilan[0].data?.tanggal_validasi).toBeTruthy();
   expect(panggilan[1].data).toMatchObject({ is_valid: "TIDAK", catatan: null, tanggal_validasi: null });
});

test("berkas pengganti harus diperiksa ulang", async () => {
   let opsi: Opsi | undefined;
   const prisma = { lampiran_syarat_ujian_ta: { upsert: async (isi: Opsi) => (opsi = isi) } } as unknown as PrismaClient;

   await simpanLampiranRepository(prisma, { ...kunci, view_link: "v", download_link: "d", user_modified: "op" });

   expect(opsi?.update).toMatchObject({ file_name: "a.pdf", is_valid: "TIDAK", tanggal_validasi: null, catatan: null });
});

test("syarat harus berasal dari aturan tugas akhir itu", async () => {
   let where: unknown;
   const prisma = {
      tugas_akhir: { findUnique: async () => ({ id_aturan_tugas_akhir: ATURAN }) },
      syarat_tugas_akhir: { findFirst: async (opsi: Opsi) => ((where = opsi.where), null) },
   } as unknown as PrismaClient;

   expect(await getSyaratMilikTugasAkhirRepository(prisma, TA, SYARAT)).toBeNull();
   expect(where).toEqual({ id: SYARAT, tahap_aturan_tugas_akhir: { id_aturan_tugas_akhir: ATURAN } });
});

test("syarat untuk tugas akhir yang tidak ada tidak dicari", async () => {
   const prisma = { tugas_akhir: { findUnique: async () => null } } as unknown as PrismaClient;

   expect(await getSyaratMilikTugasAkhirRepository(prisma, TA, SYARAT)).toBeNull();
});

test("keputusan bimbingan hanya mengenai status yang dilihat", async () => {
   let opsi: Opsi | undefined;
   const prisma = {
      konsultasi_bimbingan_ta: { updateMany: async (isi: Opsi) => ((opsi = isi), { count: 1 }) },
   } as unknown as PrismaClient;

   expect(
      await ubahBimbinganRepository(prisma, TA, { ...menunggu, diperbarui: null }, { disetujui: "TIDAK", catatan: "belum sesuai" }),
   ).toBe(1);
   expect(opsi?.where).toEqual({ id: TA, disetujui: "TIDAK", catatan: null, update_at: null });
   expect(opsi?.data).toMatchObject({ disetujui: "TIDAK", catatan: "belum sesuai" });
});
