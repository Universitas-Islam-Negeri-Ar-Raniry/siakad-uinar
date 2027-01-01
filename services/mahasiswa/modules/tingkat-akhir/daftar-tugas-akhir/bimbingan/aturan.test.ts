import { expect, test } from "bun:test";
import { bacaIsian, susunBimbingan } from "./aturan";
import type { BimbinganTugasAkhir } from "./repository";

const DOSEN = "11111111-1111-4111-8111-111111111111";
const HARI_INI = "2027-01-01";
const isian = { tanggal_bimbingan: HARI_INI, id_dosen_pembimbing_ta: DOSEN, topik: "  Bab   1 & 2 " };

test("isian dirapikan dan isian opsional boleh kosong", () => {
   expect(bacaIsian(isian, [DOSEN], HARI_INI)).toEqual({
      data: {
         tanggal_bimbingan: new Date("2027-01-01T00:00:00.000Z"),
         id_dosen_pembimbing_ta: DOSEN,
         topik: "Bab 1 &amp; 2",
         deskripsi: null,
         link_pendukung: null,
      },
   });
});

test("baris baru pada deskripsi dipertahankan", () => {
   const hasil = bacaIsian({ ...isian, deskripsi: " satu\ndua ", link_pendukung: "https://contoh.id/a?b=1&c=2" }, [DOSEN], HARI_INI);

   expect(hasil.data).toMatchObject({ deskripsi: "satu\ndua", link_pendukung: "https://contoh.id/a?b=1&amp;c=2" });
});

test.each([
   ["tanggal_bimbingan", { tanggal_bimbingan: "2027-01-02" }],
   ["tanggal_bimbingan", { tanggal_bimbingan: "2026-02-30" }],
   ["tanggal_bimbingan", { tanggal_bimbingan: undefined }],
   ["id_dosen_pembimbing_ta", { id_dosen_pembimbing_ta: "22222222-2222-4222-8222-222222222222" }],
   ["topik", { topik: "   " }],
   ["topik", { topik: "a".repeat(256) }],
   ["deskripsi", { deskripsi: "a".repeat(5001) }],
   ["link_pendukung", { link_pendukung: "javascript:alert(1)" }],
   ["link_pendukung", { link_pendukung: "contoh" }],
])("%s ditolak bila tidak sah: %o", (kolom, ubahan) => {
   expect(Object.keys(bacaIsian({ ...isian, ...ubahan }, [DOSEN], HARI_INI).errors ?? {})).toEqual([kolom]);
});

const baris = (ubahan: object) => ({
   id: "a",
   topik: "A &amp; B",
   deskripsi: null,
   link_pendukung: null,
   tanggal_bimbingan: "2026-12-01T00:00:00.000Z",
   disetujui: "TIDAK",
   catatan: null,
   dosen_pembimbing_ta: { id: DOSEN, nip: "1", nama: "Dosen" },
   lampiran_konsultasi_ta: null,
   ...ubahan,
});
const susun = (ubahan: object, status = "AKTIF") =>
   susunBimbingan({ status, dosen_pembimbing_ta: [], konsultasi_bimbingan_ta: [baris(ubahan)] } as unknown as BimbinganTugasAkhir);

test("status, catatan, dan boleh ubah mengikuti keputusan pemeriksa", () => {
   expect(susun({}).bimbingan[0]).toMatchObject({
      status: "MENUNGGU",
      catatan: null,
      boleh_ubah: true,
      topik: "A & B",
      tanggal: "2026-12-01",
   });
   expect(susun({ disetujui: null, catatan: "kurang" }).bimbingan[0]).toMatchObject({
      status: "TOLAK",
      catatan: "kurang",
      boleh_ubah: true,
   });
   expect(susun({ disetujui: "IYA" }).bimbingan[0]).toMatchObject({ status: "SETUJU", boleh_ubah: false });
});

test("tugas akhir tidak aktif mengunci semua catatan", () => {
   expect(susun({}, "SELESAI")).toMatchObject({ aktif: false, bimbingan: [{ boleh_ubah: false }] });
});
