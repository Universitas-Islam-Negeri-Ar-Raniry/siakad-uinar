import { expect, test } from "bun:test";
import { statusPeriksa, syaratBelumValid } from "./syarat";

const syarat = (id: string, upload_berkas: "IYA" | "TIDAK" = "IYA") => ({
   id,
   upload_berkas,
   referensi_tugas_akhir: { nama: `Syarat ${id}` },
});
const tahap = [
   { urutan: 1, syarat_tugas_akhir: [syarat("a")] },
   { urutan: 2, syarat_tugas_akhir: [syarat("b"), syarat("c", "TIDAK")] },
   { urutan: 3, syarat_tugas_akhir: [syarat("d")] },
];

test("TIDAK berarti ditolak hanya bila ada catatan", () => {
   expect(statusPeriksa("IYA")).toBe("SETUJU");
   expect(statusPeriksa("TIDAK", "buram")).toBe("TOLAK");
   expect(statusPeriksa("TIDAK")).toBe("MENUNGGU");
   expect(statusPeriksa(undefined, "")).toBe("MENUNGGU");
});

test("syarat unggahan sampai tahap ujian yang belum valid, termasuk yang belum diunggah", () => {
   const lampiran = [{ id_syarat_tugas_akhir: "a", is_valid: "TIDAK" as const }];

   expect(syaratBelumValid(tahap, lampiran, 2)).toEqual(["Syarat a", "Syarat b"]);
});

test("kosong bila semua syarat unggahan sudah valid", () => {
   const lampiran = ["a", "b"].map((id_syarat_tugas_akhir) => ({ id_syarat_tugas_akhir, is_valid: "IYA" as const }));

   expect(syaratBelumValid(tahap, lampiran, 2)).toEqual([]);
});
