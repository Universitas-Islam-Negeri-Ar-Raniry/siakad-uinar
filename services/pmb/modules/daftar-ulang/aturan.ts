export type StatusDaftarUlang = "BELUM" | "MENUNGGU_PEMBAYARAN" | "LUNAS";
export type FaseDaftarUlang = "BELUM_DIBUKA" | "DIBUKA" | "BERAKHIR";

export type SyaratKonfirmasi = {
   aktif: boolean;
   diumumkan: boolean;
   diterima: boolean;
   /** Pendaftar sudah finalisasi data. */
   final: boolean;
   /** Status verifikasi berkas `TERVERIFIKASI`. */
   berkasTerverifikasi: boolean;
   /** Pendaftar lain dengan akun atau NIK sama sudah daftar ulang. */
   sudahDaftarUlangLain: boolean;
   sudahKonfirmasi: boolean;
   /** Jumlah baris `program_studi_pendaftaran` untuk periode + jenis program + prodi diterima. */
   jumlahBarisProdi: number;
   hari: string;
   awal: string;
   akhir: string;
};

export type PertanyaanKuesioner = {
   id: string;
   jenis: "jawaban_tunggal" | "jawaban_ganda" | "pertanyaan_terbuka";
   wajib: boolean;
   /** Id pilihan jawaban milik pertanyaan ini. */
   pilihan: string[];
};
/** Pertanyaan kuesioner periode beserta teks dan pilihan, untuk ditampilkan. */
export type PertanyaanPeriode = PertanyaanKuesioner & { kode: string; pertanyaan: string; pilihan_detail: { id: string; kode: string; nama: string }[] };
export type JawabanAdmin = { id: string; kode: string; pertanyaan: string; jenis: string; jawaban: string[] };
export type JawabanMasuk = { id_kuesioner_pmb: string; id_pilihan?: string[]; teks?: string | null };
export type BarisJawaban = { id_kuesioner_pmb: string; id_pilihan_jawaban_kuesioner_pmb: string | null; jawaban_teks: string | null };

export const STATUS_DAFTAR_ULANG: StatusDaftarUlang[] = ["BELUM", "MENUNGGU_PEMBAYARAN", "LUNAS"];

/** Daftar halaman registrasi ulang lintas periode; ikut berubah oleh mutasi daftar ulang maupun kelulusan. */
export const POLA_CACHE_REGISTRASI_ULANG = "GET:/kelulusan/registrasi-ulang*";

/** Daftar halaman pembatalan NIM; ikut berubah saat NIM terbit. */
export const POLA_CACHE_PEMBATALAN_NIM = "GET:/kelulusan/pembatalan-nim*";

/** Mutasi daftar ulang mengubah daftar admin periode, detail pendaftar, halaman registrasi ulang, dan status di halaman generate mahasiswa. */
export const POLA_CACHE_DAFTAR_ULANG = ["GET:/pengaturan/periode-pendaftaran*", "GET:/pendaftar*", "GET:/kelulusan/generate-mahasiswa*", POLA_CACHE_REGISTRASI_ULANG, POLA_CACHE_PEMBATALAN_NIM];

const LABEL_STATUS_DAFTAR_ULANG: Record<StatusDaftarUlang, string> = { BELUM: "Belum daftar ulang", MENUNGGU_PEMBAYARAN: "Menunggu pembayaran", LUNAS: "Lunas" };

/** Label status untuk tampilan dan ekspor; NIM yang dibatalkan menimpa status lunas. */
export const labelStatusDaftarUlang = (status: StatusDaftarUlang, nimDibatalkan: boolean): string =>
   nimDibatalkan ? "NIM dibatalkan" : LABEL_STATUS_DAFTAR_ULANG[status];

export const statusDaftarUlang = (row: { lunas_pada: Date | string | null } | null): StatusDaftarUlang => {
   if (!row) return "BELUM";
   return row.lunas_pada ? "LUNAS" : "MENUNGGU_PEMBAYARAN";
};

/** Tanggal `YYYY-MM-DD` dibandingkan sebagai string; rentang inklusif. */
export const faseDaftarUlang = (d: { hari: string; awal: string; akhir: string }): FaseDaftarUlang => {
   if (d.hari < d.awal) return "BELUM_DIBUKA";
   if (d.hari > d.akhir) return "BERAKHIR";
   return "DIBUKA";
};

/** Alasan konfirmasi daftar ulang ditolak, atau `null` bila boleh. */
export const alasanTolakKonfirmasi = (s: SyaratKonfirmasi): string | null => {
   if (!s.aktif) return "Pendaftar nonaktif.";
   if (!s.diumumkan || !s.diterima) return "Daftar ulang hanya untuk pendaftar yang diterima.";
   if (!s.final) return "Finalisasi data pendaftaran terlebih dahulu.";
   if (!s.berkasTerverifikasi) return "Berkas Anda belum selesai diverifikasi panitia.";
   if (s.sudahDaftarUlangLain) return "Anda sudah melakukan daftar ulang pada pendaftaran lain.";
   if (s.sudahKonfirmasi) return "Daftar ulang sudah dikonfirmasi.";
   const fase = faseDaftarUlang(s);
   if (fase === "BELUM_DIBUKA") return "Masa daftar ulang belum dibuka.";
   if (fase === "BERAKHIR") return "Masa daftar ulang sudah berakhir. Hubungi panitia PMB.";
   if (s.jumlahBarisProdi !== 1) return "Pengaturan NIM program studi belum lengkap. Hubungi panitia PMB.";
   return null;
};

/** Kunci advisory per orang (NIK dan akun), terurut dan unik agar urutan ambil kunci seragam (tanpa deadlock). */
export const kunciDaftarUlangOrang = (o: { nik: string; id_auth_user: string | null }): string[] => {
   const nik = o.nik.trim();
   const kunci = [...(nik ? [`daftar-ulang:nik:${nik}`] : []), ...(o.id_auth_user ? [`daftar-ulang:akun:${o.id_auth_user}`] : [])];
   return [...new Set(kunci)].sort();
};

const WAJIB = "Pertanyaan ini wajib dijawab.";

/** Periksa jawaban terhadap kuesioner periode; galat per pertanyaan dengan key `kuesioner.<id>`. */
export const validasiKuesioner = (pertanyaan: PertanyaanKuesioner[], jawaban: JawabanMasuk[]): { errors: Record<string, string>; baris: BarisJawaban[] } => {
   const errors: Record<string, string> = {};
   const baris: BarisJawaban[] = [];
   const byId = new Map(jawaban.map((j) => [j.id_kuesioner_pmb, j]));
   const dikenal = new Set(pertanyaan.map((p) => p.id));

   for (const j of jawaban) {
      if (!dikenal.has(j.id_kuesioner_pmb)) errors[`kuesioner.${j.id_kuesioner_pmb}`] = "Pertanyaan tidak termasuk kuesioner periode ini.";
   }

   for (const p of pertanyaan) {
      const key = `kuesioner.${p.id}`;
      const j = byId.get(p.id);
      if (p.jenis === "pertanyaan_terbuka") {
         const teks = (j?.teks ?? "").trim();
         if (!teks) {
            if (p.wajib) errors[key] = WAJIB;
            continue;
         }
         baris.push({ id_kuesioner_pmb: p.id, id_pilihan_jawaban_kuesioner_pmb: null, jawaban_teks: teks });
         continue;
      }

      const pilihan = [...new Set(j?.id_pilihan ?? [])];
      if (pilihan.length === 0) {
         if (p.wajib) errors[key] = WAJIB;
         continue;
      }
      const milik = new Set(p.pilihan);
      if (pilihan.some((id) => !milik.has(id))) {
         errors[key] = "Pilihan jawaban tidak sah.";
         continue;
      }
      if (p.jenis === "jawaban_tunggal" && pilihan.length !== 1) {
         errors[key] = "Pilih tepat satu jawaban.";
         continue;
      }
      for (const id of pilihan) baris.push({ id_kuesioner_pmb: p.id, id_pilihan_jawaban_kuesioner_pmb: id, jawaban_teks: null });
   }

   return { errors, baris };
};

/**
 * NIM berikutnya untuk prefix: 1 + nomor urut terbesar di antara NIM berprefix itu dengan panjang
 * `prefix + panjangUrut` dan sisa berupa angka. `null` bila nomor urut sudah habis.
 */
export const nimBerikutnya = (prefix: string, panjangUrut: number, nimAda: string[]): string | null => {
   const pola = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\d{${panjangUrut}})$`);
   let terbesar = 0;
   for (const nim of nimAda) {
      const m = pola.exec(nim);
      if (m) terbesar = Math.max(terbesar, Number(m[1]));
   }
   const berikut = terbesar + 1;
   if (berikut > 10 ** panjangUrut - 1) return null;
   return `${prefix}${String(berikut).padStart(panjangUrut, "0")}`;
};

type IdentitasProdi = { id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string; id_program_studi: string; prefix_nim: number; jumlah_urut_nim: number };

/**
 * Perubahan baris prodi pendaftaran yang dilarang setelah dirujuk daftar ulang: prefix/jumlah urut NIM dan
 * identitas baris (periode, jenis program, prodi). Kolom lain (kuota) tetap boleh.
 */
export const perubahanProdiTerkunci = (lama: IdentitasProdi, baru: IdentitasProdi): boolean =>
   lama.id_periode_pendaftaran !== baru.id_periode_pendaftaran ||
   lama.id_jenis_program_periode_pendaftaran !== baru.id_jenis_program_periode_pendaftaran ||
   lama.id_program_studi !== baru.id_program_studi ||
   Number(lama.prefix_nim) !== Number(baru.prefix_nim) ||
   Number(lama.jumlah_urut_nim) !== Number(baru.jumlah_urut_nim);

/** Pilihan jawaban yang sudah dijawab tidak boleh dipindah ke pertanyaan lain. */
export const pilihanPindahTerkunci = (p: { dijawab: boolean; lama: string; baru: string }): boolean => p.dijawab && p.lama !== p.baru;

export type HasilTerbit = { status: "LUNAS"; nim: string } | { status: "SUDAH" } | { status: "GAGAL"; pesan: string };

/**
 * Proses tandai lunas berurutan; galat satu pendaftar (mis. NIM bentrok P2002, timeout transaksi) dicatat sebagai
 * gagal tanpa menghentikan yang lain, sehingga NIM yang sudah terbit tetap dilaporkan.
 */
export const prosesLunasMassal = async (
   daftar: { id: string; kode: string }[],
   proses: (id: string) => Promise<HasilTerbit>,
): Promise<{ lunas: { kode: string; nim: string }[]; sudah: number; gagal: { kode: string; pesan: string }[] }> => {
   const lunas: { kode: string; nim: string }[] = [];
   const gagal: { kode: string; pesan: string }[] = [];
   let sudah = 0;
   for (const { id, kode } of daftar) {
      try {
         const h = await proses(id);
         if (h.status === "LUNAS") lunas.push({ kode, nim: h.nim });
         else if (h.status === "SUDAH") sudah++;
         else gagal.push({ kode, pesan: h.pesan });
      } catch (error) {
         const bentrok = (error as { code?: string } | null)?.code === "P2002";
         gagal.push({ kode, pesan: bentrok ? "NIM bentrok dengan proses lain. Coba tandai lunas lagi." : "Gagal diproses. Coba tandai lunas lagi." });
      }
   }
   return { lunas, sudah, gagal };
};

/**
 * Dua pengaturan NIM bentrok bila panjang NIM-nya sama dan prefix yang satu diawali prefix yang lain
 * (mis. 26100 + 4 digit vs 261008 + 3 digit): keduanya bisa menerbitkan NIM yang sama di bawah kunci berbeda.
 */
export const prefixBentrok = (a: { prefix: number; jumlah: number }, b: { prefix: number; jumlah: number }): boolean => {
   const pa = String(a.prefix);
   const pb = String(b.prefix);
   if (pa === pb || pa.length + Number(a.jumlah) !== pb.length + Number(b.jumlah)) return false;
   return pa.startsWith(pb) || pb.startsWith(pa);
};

/**
 * Rentang string NIM berawalan `prefix`: `bawah <= nim < atas`. Dipakai bersama LIKE agar indeks unik `nim` dipakai
 * sebagai Index Cond (LIKE saja tidak memakai indeks pada collation non-C). `atas` null bila prefix semua angka 9.
 */
export const rentangPrefix = (prefix: number): { bawah: string; atas: string | null } => {
   const bawah = String(prefix);
   const atas = String(prefix + 1);
   return { bawah, atas: atas.length === bawah.length ? atas : null };
};

/** Jawaban seorang pendaftar per pertanyaan periode: teks untuk pertanyaan terbuka, nama pilihan (urut pilihan) untuk lainnya. */
export const susunJawabanAdmin = (pertanyaan: PertanyaanPeriode[], jawaban: BarisJawaban[]): JawabanAdmin[] =>
   pertanyaan.map((q) => {
      const jawab = jawaban.filter((j) => j.id_kuesioner_pmb === q.id);
      const dipilih = new Set(jawab.map((j) => j.id_pilihan_jawaban_kuesioner_pmb));
      return {
         id: q.id,
         kode: q.kode,
         pertanyaan: q.pertanyaan,
         jenis: q.jenis,
         jawaban: q.jenis === "pertanyaan_terbuka" ? (jawab[0]?.jawaban_teks ? [jawab[0].jawaban_teks] : []) : q.pilihan_detail.filter((x) => dipilih.has(x.id)).map((x) => x.nama),
      };
   });
