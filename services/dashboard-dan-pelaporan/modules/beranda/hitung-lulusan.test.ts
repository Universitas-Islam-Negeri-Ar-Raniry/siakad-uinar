import { expect, test } from "bun:test";
import { ringkasLulusanProdi } from "./hitung-lulusan";

const lulusan = (id: string, keluar: number, ipk: number | null, masuk = 20211) => ({
   ipk,
   id_periode_keluar: keluar,
   riwayat_pendidikan: {
      id_periode_masuk: masuk,
      program_studi: { id, nama: `Prodi ${id}`, tingkat_pend: { jenjang: "S1", masa_studi: 8 } },
   },
});

test("ringkasLulusanProdi menggabungkan semester dalam satu tahun akademik", () => {
   const hasil = ringkasLulusanProdi(
      [lulusan("A", 20251, 3), lulusan("B", 20251, 3.5), lulusan("B", 20252, 0), lulusan("A", 20242, 4), lulusan("C", 20232, 4)],
      20252,
   );
   expect(hasil).toMatchObject({ tahun: "2025/2026", jumlah: 3, jumlah_lalu: 1 });
   expect(hasil.per_prodi).toEqual([
      { id: "B", nama: "S1 Prodi B", jumlah: 2, rerata_ipk: 3.5, terhitung_ipk: 1, rerata_masa_studi: 9.5, terhitung: 2 },
      { id: "A", nama: "S1 Prodi A", jumlah: 1, rerata_ipk: 3, terhitung_ipk: 1, rerata_masa_studi: 9, terhitung: 1 },
   ]);
});

test("ringkasLulusanProdi tanpa lulusan", () => {
   expect(ringkasLulusanProdi([], 20252)).toEqual({ tahun: "2025/2026", jumlah: 0, jumlah_lalu: 0, per_prodi: [] });
});
