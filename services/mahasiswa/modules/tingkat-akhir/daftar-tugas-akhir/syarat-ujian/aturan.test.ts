import { expect, test } from "bun:test";
import { susunSyaratUjian } from "./aturan";
import type { SyaratUjianTugasAkhir } from "./repository";

const tahap = (nomor: number) => ({
   id: `t${nomor}`,
   tahap_tugas_akhir: { nama: `Tahap ${nomor}` },
   syarat_tugas_akhir: [{ id: `s${nomor}`, keterangan: null, referensi_tugas_akhir: { nama: `Syarat ${nomor}` } }],
});

const susun = (isi: object = {}) =>
   susunSyaratUjian({
      status: "AKTIF",
      id_tahap_aturan_tugas_akhir: "t2",
      aturan_tugas_akhir: { tahap_aturan_tugas_akhir: [tahap(1), tahap(2), tahap(3), tahap(4)] },
      lampiran_syarat_ujian_ta: [],
      ...isi,
   } as unknown as SyaratUjianTugasAkhir);

const lampiran = (isi: object) => ({
   lampiran_syarat_ujian_ta: [
      { id_syarat_tugas_akhir: "s1", is_valid: "TIDAK", catatan: null, file_name: "a.pdf", view_link: "v", download_link: "d", ...isi },
   ],
});

const syaratPertama = (isi: object) => susun(isi).tahap[0].syarat[0];

test("unggahan terbuka sampai satu tahap setelah tahap saat ini", () => {
   expect(susun().tahap.map((item) => item.syarat[0].boleh_unggah)).toEqual([true, true, true, false]);
});

test("tahap terkunci menyebut tahap yang membukanya", () => {
   const { tahap } = susun();

   expect(tahap[2].alasan_terkunci).toBeNull();
   expect(tahap[3].alasan_terkunci).toContain("Tahap 3");
});

test("tahap saat ini yang bukan milik aturan hanya membuka tahap pertama", () => {
   expect(susun({ id_tahap_aturan_tugas_akhir: "lain" }).tahap.map((item) => item.syarat[0].boleh_unggah)).toEqual([
      true,
      false,
      false,
      false,
   ]);
});

test("tahap tanpa syarat unggahan tidak ditampilkan tetapi tetap dihitung urutannya", () => {
   const { tahap: hasil } = susun({
      aturan_tugas_akhir: { tahap_aturan_tugas_akhir: [tahap(1), tahap(2), { ...tahap(3), syarat_tugas_akhir: [] }, tahap(4)] },
   });

   expect(hasil.map((item) => [item.id, item.syarat[0].boleh_unggah])).toEqual([
      ["t1", true],
      ["t2", true],
      ["t4", false],
   ]);
});

test("tugas akhir yang tidak aktif tidak menerima unggahan", () => {
   const hasil = susun({ status: "SELESAI" });

   expect(hasil.aktif).toBe(false);
   expect(hasil.tahap.some((item) => item.syarat[0].boleh_unggah)).toBe(false);
});

test("status mengikuti hasil pemeriksaan", () => {
   expect(syaratPertama({}).status).toBe("BELUM");
   expect(syaratPertama(lampiran({})).status).toBe("MENUNGGU");
   expect(syaratPertama(lampiran({ is_valid: null })).status).toBe("MENUNGGU");
   expect(syaratPertama(lampiran({ catatan: "buram" }))).toMatchObject({ status: "TOLAK", catatan: "buram", boleh_unggah: true });
   expect(syaratPertama(lampiran({ is_valid: "IYA" }))).toMatchObject({ status: "SETUJU", boleh_unggah: false });
});

test("tautan Google Drive tidak dikirim ke portal", () => {
   const syarat = syaratPertama(lampiran({}));

   expect(syarat.ada_berkas).toBe(true);
   expect(syarat).not.toHaveProperty("view_link");
});
