import { describe, expect, test } from "bun:test";
import {
   alasanTolakKonfirmasi,
   faseDaftarUlang,
   kunciDaftarUlangOrang,
   labelStatusDaftarUlang,
   nimBerikutnya,
   perubahanProdiTerkunci,
   pilihanPindahTerkunci,
   POLA_CACHE_DAFTAR_ULANG,
   prefixBentrok,
   rentangPrefix,
   prosesLunasMassal,
   statusDaftarUlang,
   susunJawabanAdmin,
   validasiKuesioner,
   type PertanyaanKuesioner,
   type PertanyaanPeriode,
   type SyaratKonfirmasi,
} from "./aturan";

describe("statusDaftarUlang", () => {
   test("tanpa baris, menunggu, lunas", () => {
      expect(statusDaftarUlang(null)).toBe("BELUM");
      expect(statusDaftarUlang({ lunas_pada: null })).toBe("MENUNGGU_PEMBAYARAN");
      expect(statusDaftarUlang({ lunas_pada: "2026-12-20T03:00:00.000Z" })).toBe("LUNAS");
      expect(statusDaftarUlang({ lunas_pada: new Date() })).toBe("LUNAS");
   });
});

describe("faseDaftarUlang", () => {
   const r = { awal: "2027-01-05", akhir: "2027-01-15" };
   test("batas tanggal inklusif", () => {
      expect(faseDaftarUlang({ ...r, hari: "2027-01-04" })).toBe("BELUM_DIBUKA");
      expect(faseDaftarUlang({ ...r, hari: "2027-01-05" })).toBe("DIBUKA");
      expect(faseDaftarUlang({ ...r, hari: "2027-01-15" })).toBe("DIBUKA");
      expect(faseDaftarUlang({ ...r, hari: "2027-01-16" })).toBe("BERAKHIR");
   });
});

describe("alasanTolakKonfirmasi", () => {
   const sah: SyaratKonfirmasi = {
      aktif: true,
      diumumkan: true,
      diterima: true,
      final: true,
      berkasTerverifikasi: true,
      sudahDaftarUlangLain: false,
      sudahKonfirmasi: false,
      jumlahBarisProdi: 1,
      hari: "2027-01-15",
      awal: "2027-01-05",
      akhir: "2027-01-15",
   };
   test("semua sah (hari terakhir) → null", () => expect(alasanTolakKonfirmasi(sah)).toBeNull());
   test("nonaktif", () => expect(alasanTolakKonfirmasi({ ...sah, aktif: false })).toBe("Pendaftar nonaktif."));
   test("belum diumumkan / tidak diterima", () => {
      expect(alasanTolakKonfirmasi({ ...sah, diumumkan: false })).toBe("Daftar ulang hanya untuk pendaftar yang diterima.");
      expect(alasanTolakKonfirmasi({ ...sah, diterima: false })).toBe("Daftar ulang hanya untuk pendaftar yang diterima.");
   });
   test("belum final → pesan finalisasi", () => expect(alasanTolakKonfirmasi({ ...sah, final: false })).toBe("Finalisasi data pendaftaran terlebih dahulu."));
   test("berkas belum terverifikasi", () => expect(alasanTolakKonfirmasi({ ...sah, berkasTerverifikasi: false })).toBe("Berkas Anda belum selesai diverifikasi panitia."));
   test("sudah daftar ulang di pendaftaran lain", () =>
      expect(alasanTolakKonfirmasi({ ...sah, sudahDaftarUlangLain: true })).toBe("Anda sudah melakukan daftar ulang pada pendaftaran lain."));
   test("urutan: final dahulu, lalu verifikasi, lalu daftar ulang lain", () => {
      expect(alasanTolakKonfirmasi({ ...sah, final: false, berkasTerverifikasi: false, sudahDaftarUlangLain: true })).toBe("Finalisasi data pendaftaran terlebih dahulu.");
      expect(alasanTolakKonfirmasi({ ...sah, berkasTerverifikasi: false, sudahDaftarUlangLain: true })).toBe("Berkas Anda belum selesai diverifikasi panitia.");
   });
   test("sudah konfirmasi", () => expect(alasanTolakKonfirmasi({ ...sah, sudahKonfirmasi: true })).toBe("Daftar ulang sudah dikonfirmasi."));
   test("batas tanggal", () => {
      expect(alasanTolakKonfirmasi({ ...sah, hari: "2027-01-04" })).toBe("Masa daftar ulang belum dibuka.");
      expect(alasanTolakKonfirmasi({ ...sah, hari: "2027-01-16" })).toBe("Masa daftar ulang sudah berakhir. Hubungi panitia PMB.");
   });
   test("baris prodi tidak tepat satu", () => {
      const pesan = "Pengaturan NIM program studi belum lengkap. Hubungi panitia PMB.";
      expect(alasanTolakKonfirmasi({ ...sah, jumlahBarisProdi: 0 })).toBe(pesan);
      expect(alasanTolakKonfirmasi({ ...sah, jumlahBarisProdi: 2 })).toBe(pesan);
   });
});

describe("validasiKuesioner", () => {
   const q: PertanyaanKuesioner[] = [
      { id: "t", jenis: "jawaban_tunggal", wajib: true, pilihan: ["t1", "t2"] },
      { id: "g", jenis: "jawaban_ganda", wajib: true, pilihan: ["g1", "g2"] },
      { id: "o", jenis: "pertanyaan_terbuka", wajib: true, pilihan: [] },
      { id: "n", jenis: "jawaban_tunggal", wajib: false, pilihan: ["n1"] },
   ];
   const sah = [
      { id_kuesioner_pmb: "t", id_pilihan: ["t1"] },
      { id_kuesioner_pmb: "g", id_pilihan: ["g1", "g2", "g1"] },
      { id_kuesioner_pmb: "o", teks: " ok " },
   ];
   test("jawaban sah → baris tanpa galat; ganda tanpa duplikat; teks di-trim; tidak wajib dilewati", () => {
      const h = validasiKuesioner(q, sah);
      expect(h.errors).toEqual({});
      expect(h.baris).toEqual([
         { id_kuesioner_pmb: "t", id_pilihan_jawaban_kuesioner_pmb: "t1", jawaban_teks: null },
         { id_kuesioner_pmb: "g", id_pilihan_jawaban_kuesioner_pmb: "g1", jawaban_teks: null },
         { id_kuesioner_pmb: "g", id_pilihan_jawaban_kuesioner_pmb: "g2", jawaban_teks: null },
         { id_kuesioner_pmb: "o", id_pilihan_jawaban_kuesioner_pmb: null, jawaban_teks: "ok" },
      ]);
   });
   test("wajib kosong", () => {
      const h = validasiKuesioner(q, [{ id_kuesioner_pmb: "g", id_pilihan: [] }, { id_kuesioner_pmb: "o", teks: "   " }]);
      expect(h.errors).toEqual({
         "kuesioner.t": "Pertanyaan ini wajib dijawab.",
         "kuesioner.g": "Pertanyaan ini wajib dijawab.",
         "kuesioner.o": "Pertanyaan ini wajib dijawab.",
      });
   });
   test("tunggal dua pilihan", () => {
      const h = validasiKuesioner(q, [{ id_kuesioner_pmb: "t", id_pilihan: ["t1", "t2"] }, ...sah.slice(1)]);
      expect(h.errors).toEqual({ "kuesioner.t": "Pilih tepat satu jawaban." });
   });
   test("pilihan milik pertanyaan lain", () => {
      const h = validasiKuesioner(q, [sah[0], { id_kuesioner_pmb: "g", id_pilihan: ["t1"] }, sah[2]]);
      expect(h.errors).toEqual({ "kuesioner.g": "Pilihan jawaban tidak sah." });
   });
   test("pertanyaan di luar periode", () => {
      const h = validasiKuesioner(q, [...sah, { id_kuesioner_pmb: "x", id_pilihan: ["x1"] }]);
      expect(h.errors).toEqual({ "kuesioner.x": "Pertanyaan tidak termasuk kuesioner periode ini." });
   });
});

describe("nimBerikutnya", () => {
   test("nomor pertama", () => expect(nimBerikutnya("261008", 3, [])).toBe("261008001"));
   test("lanjut dari terbesar", () => expect(nimBerikutnya("261008", 3, ["261008001", "261008007"])).toBe("261008008"));
   test("lanjut dari NIM akademik", () => expect(nimBerikutnya("261008", 3, ["261008041"])).toBe("261008042"));
   test("abaikan panjang/format lain", () => expect(nimBerikutnya("261008", 3, ["26100812", "261008A01", "2610080001"])).toBe("261008001"));
   test("habis → null", () => expect(nimBerikutnya("261008", 3, ["261008999"])).toBeNull());
});

describe("perubahanProdiTerkunci (I1)", () => {
   const lama = { id_periode_pendaftaran: "p", id_jenis_program_periode_pendaftaran: "j", id_program_studi: "00000000-0000-0000-0000-000000000093", prefix_nim: 261008, jumlah_urut_nim: 3 };
   test("tanpa perubahan kunci → false (kuota boleh)", () => expect(perubahanProdiTerkunci(lama, { ...lama })).toBe(false));
   test("ubah prefix / jumlah urut → true", () => {
      expect(perubahanProdiTerkunci(lama, { ...lama, prefix_nim: 261009 })).toBe(true);
      expect(perubahanProdiTerkunci(lama, { ...lama, jumlah_urut_nim: 4 })).toBe(true);
   });
   test("ubah prodi / jenis program / periode → true", () => {
      expect(perubahanProdiTerkunci(lama, { ...lama, id_program_studi: "00000000-0000-0000-0000-000000000023" })).toBe(true);
      expect(perubahanProdiTerkunci(lama, { ...lama, id_jenis_program_periode_pendaftaran: "k" })).toBe(true);
      expect(perubahanProdiTerkunci(lama, { ...lama, id_periode_pendaftaran: "q" })).toBe(true);
   });
});

describe("pilihanPindahTerkunci (I2)", () => {
   test("pilihan terjawab pindah pertanyaan → true", () => expect(pilihanPindahTerkunci({ dijawab: true, lama: "a", baru: "b" })).toBe(true));
   test("pilihan terjawab tetap di pertanyaan → false", () => expect(pilihanPindahTerkunci({ dijawab: true, lama: "a", baru: "a" })).toBe(false));
   test("pilihan belum dijawab boleh pindah → false", () => expect(pilihanPindahTerkunci({ dijawab: false, lama: "a", baru: "b" })).toBe(false));
});

describe("prosesLunasMassal (I3)", () => {
   test("galat satu pendaftar tidak menggagalkan yang lain", async () => {
      const h = await prosesLunasMassal(
         [
            { id: "1", kode: "A" },
            { id: "2", kode: "B" },
            { id: "3", kode: "C" },
            { id: "4", kode: "D" },
         ],
         async (id) => {
            if (id === "2") throw Object.assign(new Error("dup"), { code: "P2002" });
            if (id === "3") throw new Error("Transaction already closed");
            if (id === "4") return { status: "SUDAH" };
            return { status: "LUNAS", nim: "999990001" };
         },
      );
      expect(h.lunas).toEqual([{ kode: "A", nim: "999990001" }]);
      expect(h.sudah).toBe(1);
      expect(h.gagal).toEqual([
         { kode: "B", pesan: "NIM bentrok dengan proses lain. Coba tandai lunas lagi." },
         { kode: "C", pesan: "Gagal diproses. Coba tandai lunas lagi." },
      ]);
   });
});

describe("prefixBentrok (DU M1)", () => {
   test("prefix tumpang tindih dengan panjang NIM sama", () => {
      expect(prefixBentrok({ prefix: 26100, jumlah: 4 }, { prefix: 261008, jumlah: 3 })).toBe(true);
      expect(prefixBentrok({ prefix: 261008, jumlah: 3 }, { prefix: 26100, jumlah: 4 })).toBe(true);
   });
   test("prefix sama boleh (satu kunci)", () => {
      expect(prefixBentrok({ prefix: 26100, jumlah: 4 }, { prefix: 26100, jumlah: 4 })).toBe(false);
   });
   test("panjang NIM beda tidak bentrok", () => {
      expect(prefixBentrok({ prefix: 26100, jumlah: 4 }, { prefix: 261008, jumlah: 4 })).toBe(false);
   });
   test("prefix tidak berawalan sama tidak bentrok", () => {
      expect(prefixBentrok({ prefix: 26100, jumlah: 4 }, { prefix: 26200, jumlah: 4 })).toBe(false);
   });
});

describe("rentangPrefix (DU M4)", () => {
   test("batas atas = prefix + 1 dengan panjang sama", () => {
      expect(rentangPrefix(26100)).toEqual({ bawah: "26100", atas: "26101" });
      expect(rentangPrefix(26109)).toEqual({ bawah: "26109", atas: "26110" });
   });
   test("prefix semua 9 tanpa batas atas", () => {
      expect(rentangPrefix(999)).toEqual({ bawah: "999", atas: null });
   });
});

describe("kunciDaftarUlangOrang", () => {
   test("terurut dan unik", () => {
      const k = kunciDaftarUlangOrang({ nik: "123", id_auth_user: "u1" });
      expect(k).toEqual(["daftar-ulang:akun:u1", "daftar-ulang:nik:123"]);
      expect(k).toEqual([...k].sort());
   });
   test("kunci akun dihilangkan bila id_auth_user null", () => expect(kunciDaftarUlangOrang({ nik: "123", id_auth_user: null })).toEqual(["daftar-ulang:nik:123"]));
   test("kunci nik dihilangkan bila nik kosong", () => expect(kunciDaftarUlangOrang({ nik: "  ", id_auth_user: "u1" })).toEqual(["daftar-ulang:akun:u1"]));
});

describe("susunJawabanAdmin", () => {
   const terbuka: PertanyaanPeriode = { id: "q1", kode: "01", pertanyaan: "Rencana?", jenis: "pertanyaan_terbuka", wajib: true, pilihan: [], pilihan_detail: [] };
   const ganda: PertanyaanPeriode = {
      id: "q2",
      kode: "02",
      pertanyaan: "Info dari?",
      jenis: "jawaban_ganda",
      wajib: false,
      pilihan: ["p1", "p2", "p3"],
      pilihan_detail: [
         { id: "p1", kode: "A", nama: "Teman" },
         { id: "p2", kode: "B", nama: "Sekolah" },
         { id: "p3", kode: "C", nama: "Iklan" },
      ],
   };

   test("pertanyaan terbuka memakai teks; tanpa baris kosong", () => {
      expect(susunJawabanAdmin([terbuka], [{ id_kuesioner_pmb: "q1", id_pilihan_jawaban_kuesioner_pmb: null, jawaban_teks: "Kerja" }])[0]?.jawaban).toEqual(["Kerja"]);
      expect(susunJawabanAdmin([terbuka], [])[0]?.jawaban).toEqual([]);
   });

   test("pilihan ganda mengikuti urutan pilihan_detail", () => {
      const hasil = susunJawabanAdmin(
         [ganda],
         [
            { id_kuesioner_pmb: "q2", id_pilihan_jawaban_kuesioner_pmb: "p2", jawaban_teks: null },
            { id_kuesioner_pmb: "q2", id_pilihan_jawaban_kuesioner_pmb: "p1", jawaban_teks: null },
         ],
      );
      expect(hasil).toEqual([{ id: "q2", kode: "02", pertanyaan: "Info dari?", jenis: "jawaban_ganda", jawaban: ["Teman", "Sekolah"] }]);
   });

   test("jawaban pertanyaan lain diabaikan; urutan mengikuti pertanyaan", () => {
      const hasil = susunJawabanAdmin(
         [ganda, terbuka],
         [
            { id_kuesioner_pmb: "q9", id_pilihan_jawaban_kuesioner_pmb: "p3", jawaban_teks: null },
            { id_kuesioner_pmb: "q1", id_pilihan_jawaban_kuesioner_pmb: null, jawaban_teks: "Kuliah" },
         ],
      );
      expect(hasil.map((h) => [h.id, h.jawaban])).toEqual([
         ["q2", []],
         ["q1", ["Kuliah"]],
      ]);
   });
});

describe("pembatalan NIM", () => {
   test("mutasi daftar ulang menghapus cache halaman pembatalan NIM", () => expect(POLA_CACHE_DAFTAR_ULANG).toContain("GET:/kelulusan/pembatalan-nim*"));
   test("label status NIM batal", () => {
      expect(labelStatusDaftarUlang("LUNAS", true)).toBe("NIM dibatalkan");
      expect(labelStatusDaftarUlang("LUNAS", false)).toBe("Lunas");
      expect(labelStatusDaftarUlang("BELUM", false)).toBe("Belum daftar ulang");
   });
});
