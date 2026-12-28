import { expect, test } from "bun:test";
import { DAFTAR_REFERENSI, petakanReferensi, petakanWilayah } from "./referensi";
import { simpanReferensiRepository, simpanWilayahRepository } from "./referensi.repository";

const cari = (tabel: string) => DAFTAR_REFERENSI.find((item) => item.tabel === tabel) as (typeof DAFTAR_REFERENSI)[number];

const siapkan = (tabel: string, tersimpan: unknown[]) => {
   const ditulis: unknown[] = [];
   const prisma = {
      $transaction: (operasi: Promise<unknown>[]) => Promise.all(operasi),
      $queryRaw: async () => ditulis.push("sequence"),
      [tabel]: {
         findMany: async () => tersimpan,
         createMany: async ({ data }: { data: unknown[] }) => ditulis.push(...data.map((item) => ({ tambah: item }))),
         update: async ({ where, data }: { where: { id: unknown }; data: object }) => ditulis.push({ ubah: where.id, ...data }),
      },
   };

   return { prisma: prisma as never, ditulis };
};

test("ID angka dan ID teks dibaca sesuai tabelnya", () => {
   expect(petakanReferensi([{ id_agama: "99", nama_agama: "Lainnya" }], cari("agama"))).toEqual([{ id: 99, nama: "Lainnya" }]);
   expect(petakanReferensi([{ id_status_mahasiswa: "N ", nama_status_mahasiswa: "Non-Aktif   " }], cari("status_mahasiswa"))).toEqual([
      { id: "N", nama: "Non-Aktif" },
   ]);
});

test("ID kosong ditolak, nama kosong pada ID 0 diterima", () => {
   expect(() => petakanReferensi([{ id_agama: null, nama_agama: "Islam" }], cari("agama"))).toThrow("agama");
   expect(petakanReferensi([{ id_penghasilan: 0, nama_penghasilan: "" }], cari("penghasilan"))).toEqual([{ id: 0, nama: "" }]);
});

test("tanda Kampus Merdeka hanya dibawa jenis aktivitas", () => {
   const data = [{ id_jenis_aktivitas_mahasiswa: "25", nama_jenis_aktivitas_mahasiswa: "Micro Credential", untuk_kampus_merdeka: "1" }];

   expect(petakanReferensi(data, cari("jenis_aktivitas_mahasiswa"))).toEqual([
      { id: 25, nama: "Micro Credential", untuk_kampus_merdeka: true },
   ]);
});

test("yang baru ditambah, nama yang berbeda ditimpa, sisanya tidak ditulis", async () => {
   const { prisma, ditulis } = siapkan("agama", [
      { id: 1, nama: "Islam" },
      { id: 2, nama: "Kresten" },
      { id: 77, nama: "Hanya di SIAKAD" },
   ]);
   const feeder = [
      { id: 1, nama: "Islam" },
      { id: 2, nama: "Kristen" },
      { id: 3, nama: "Katolik" },
   ];

   expect(await simpanReferensiRepository(prisma, "agama", feeder)).toBe(2);
   expect(ditulis).toEqual([{ tambah: feeder[2] }, { ubah: 2, nama: "Kristen" }]);
});

test("nama kosong dari Feeder tidak menghapus nama tersimpan", async () => {
   const { prisma, ditulis } = siapkan("penghasilan", [{ id: 0, nama: "Tidak diisi" }]);

   expect(await simpanReferensiRepository(prisma, "penghasilan", [{ id: 0, nama: "" }])).toBe(0);
   expect(ditulis).toEqual([]);
});

test("isian manual jenis aktivitas tidak ikut ditimpa", async () => {
   const { prisma, ditulis } = siapkan("jenis_aktivitas_mahasiswa", [{ id: 13, nama: "Magang" }]);
   await simpanReferensiRepository(prisma, "jenis_aktivitas_mahasiswa", [
      { id: 13, nama: "Magang/Praktik Kerja", untuk_kampus_merdeka: false },
   ]);

   expect(ditulis).toEqual([{ ubah: 13, nama: "Magang/Praktik Kerja" }]);
});

test("jenis pendaftaran baru menyesuaikan nomor otomatis", async () => {
   const { prisma, ditulis } = siapkan("jenis_pendaftaran", []);
   await simpanReferensiRepository(prisma, "jenis_pendaftaran", [{ id: 21, nama: "RPL Retaker" }]);

   expect(ditulis).toContain("sequence");
});

const wilayah = (id: string, level: number, induk: string | null) => ({
   id_wilayah: id,
   nama_wilayah: `Wilayah  ${id.trim()}`,
   id_level_wilayah: level,
   id_negara: "ID",
   id_induk_wilayah: induk,
});

test("wilayah dirapikan dan induk mendahului anaknya", () => {
   const hasil = petakanWilayah([wilayah("010100  ", 2, "010000  "), wilayah("ID000000", 0, null), wilayah("010000  ", 1, "ID000000")]);

   expect(hasil.map((level) => level.map((item) => item.id))).toEqual([["ID000000"], ["010000"], ["010100"]]);
   expect(hasil[2][0]).toEqual({ id: "010100", nama: "Wilayah 010100", id_level_wilayah: 2, id_negara: "ID", id_induk_wilayah: "010000" });
});

test("wilayah dengan induk yang tidak ada ditolak", () => {
   expect(() => petakanWilayah([wilayah("010100", 2, "999999")])).toThrow("Induk wilayah 010100");
});

test("wilayah: hanya yang baru atau berbeda yang ditulis", async () => {
   const level = petakanWilayah([wilayah("ID", 0, null), wilayah("01", 1, "ID"), wilayah("02", 1, "ID")]);
   const { prisma, ditulis } = siapkan("wilayah", [{ ...level[0][0] }, { ...level[1][0], nama: "Lama" }]);

   expect(await simpanWilayahRepository(prisma, level)).toBe(2);
   expect(ditulis).toEqual([
      { tambah: level[1][1] },
      { ubah: "01", nama: "Wilayah 01", id_level_wilayah: 1, id_negara: "ID", id_induk_wilayah: "ID" },
   ]);
});
