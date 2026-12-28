import type { Prisma } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import type { StatusVerifikasiPendaftar } from "../../../pendaftar/verifikasi-berkas";
import { alamatLaporan, tanggalLaporan } from "./aturan";

const nama = { select: { nama: true } } as const;
const selectProdi = { select: { nama: true, tingkat_pend: { select: { jenjang: true } } } } as const;
export const namaProdi = (p: { nama: string; tingkat_pend: { jenjang: string } }) => `${p.tingkat_pend.jenjang} - ${p.nama}`;

/** Kecamatan, kabupaten/kota, lalu provinsi. */
const selectWilayah = { select: { nama: true, wilayah: { select: { nama: true, wilayah: nama } } } } as const;

const selectOrangTua = {
   select: {
      nik: true,
      nama: true,
      tanggal_lahir: true,
      jenjang_pend: nama,
      pekerjaan: nama,
      penghasilan: nama,
      kebutuhan_khusus: nama,
   },
} as const;

export const selectWali = { nama: true, tanggal_lahir: true, jenjang_pend: nama, pekerjaan: nama, penghasilan: nama } as const satisfies Prisma.wali_pendaftarSelect;

const selectJadwal = { select: { seleksi_pendaftaran: { select: { jenis_seleksi: nama } } } } as const;

/** Semua kolom dan relasi `pendaftar` yang bisa diekspor; yang diambil hanya yang dibutuhkan kolom terpilih. */
export const selectLaporan = {
   kode_pendaftar: true,
   nama_mahasiswa: true,
   jenis_kelamin: true,
   tempat_lahir: true,
   tanggal_lahir: true,
   agama: nama,
   nik: true,
   nisn: true,
   npwp: true,
   nomor_kk: true,
   negara: nama,
   suku: nama,
   golongan_darah: true,
   tinggi_badan: true,
   berat_badan: true,
   jas_almamater: nama,
   kebutuhan_khusus_pendaftar: { select: { kebutuhan_khusus: nama } },
   penerima_kps: true,
   nomor_kps: true,
   jalan: true,
   dusun: true,
   rt: true,
   rw: true,
   kelurahan: true,
   kode_pos: true,
   wilayah: selectWilayah,
   jenis_tinggal: nama,
   alat_transportasi: nama,
   telepon: true,
   handphone: true,
   email: true,
   tanggal_daftar: true,
   sumber: true,
   aktif: true,
   finalisasi_data: true,
   status_bayar_formulir: true,
   sudah_dihubungi: true,
   periode_pendaftaran: {
      select: { periode: nama, gelombang: nama, sistem_kuliah: nama, jalur_pendaftaran: { select: { nama: true, jenis_pendaftaran: nama } } },
   },
   jenis_program_periode_pendaftaran: { select: { jenis_program: nama } },
   pilihan_prodi_pendaftar: { select: { pilihan_ke: true, status_lulus: true, program_studi: selectProdi }, orderBy: { pilihan_ke: "asc" } },
   daftar_ulang_pendaftar: { select: { dikonfirmasi_pada: true, lunas_pada: true, nim: true, catatan_pembayaran: true } },
   pembatalan_nim_pendaftar: { select: { nim: true, alasan: true, dibatalkan_pada: true } },
   peserta_lulus_nasional: { select: { nomor_ujian: true } },
   pendidikan_pendaftar: {
      select: {
         nisn: true,
         nama_jurusan: true,
         tahun_lulus: true,
         nilai_un: true,
         nim: true,
         ipk: true,
         sks: true,
         jenjang_pend: nama,
         jenis_institusi: nama,
         wilayah: selectWilayah,
         sekolah: nama,
         all_pt: nama,
         all_prodi: { select: { nama_program_studi: true } },
      },
   },
   ayah_pendaftar: selectOrangTua,
   ibu_pendaftar: selectOrangTua,
   nilai_seleksi_pendaftar: { select: { hadir: true, nilai: true, jadwal_seleksi_pendaftaran: selectJadwal } },
   peserta_ruang_seleksi: {
      select: { ruang_jadwal_seleksi: { select: { ruang_kuliah: { select: { kode: true, nama: true } }, jadwal_seleksi_pendaftaran: selectJadwal } } },
   },
   berkas_pendaftar: { select: { status_verifikasi: true, syarat_pendaftaran: { select: { syarat_seleksi: nama } } } },
   status_verifikasi_foto: true,
   tagihan_pendaftar: { select: { jenis: true, nominal: true, nomor_tagihan: true, batas_bayar: true, lunas_pada: true } },
} as const satisfies Prisma.pendaftarSelect;

/** Data di luar relasi Prisma `pendaftar`, diambil terpisah di repository. */
type Tambahan = {
   wali: Prisma.wali_pendaftarGetPayload<{ select: typeof selectWali }> | null;
   status_berkas: StatusVerifikasiPendaftar;
};
export type BarisLaporan = Prisma.pendaftarGetPayload<{ select: typeof selectLaporan }> & Tambahan;
export type Kebutuhan = keyof BarisLaporan;

export type Kolom = {
   kunci: string;
   label: string;
   lebar: number;
   /** Bagian data yang dibaca `nilai`; menentukan relasi yang ikut diambil. */
   butuh: readonly Kebutuhan[];
   nilai: (b: BarisLaporan) => string;
};

/** `nilai` hanya bisa membaca bagian yang disebut di `butuh`, sehingga relasi yang lupa diambil ketahuan saat typecheck. */
const kolom = <K extends Kebutuhan>(kunci: string, label: string, lebar: number, butuh: readonly K[], nilai: (b: Pick<BarisLaporan, K>) => string): Kolom => ({
   kunci,
   label,
   lebar,
   butuh,
   nilai,
});

const yaTidak = (v: "IYA" | "TIDAK" | null) => (v === null ? "" : v === "IYA" ? "Ya" : "Tidak");
const angka = (v: unknown) => (v === null || v === undefined ? "" : String(Number(v)));
/** Kolom waktu (UTC) menjadi tanggal WIB. */
const tanggalWib = (v: Date | string | null | undefined) => tanggalLaporan(DateHelper.toISODate(v));
const gabung = (bagian: (string | null | undefined)[]) => bagian.filter(Boolean).join("; ");

const LABEL_SUMBER = { PORTAL: "Portal PMB", ADMIN: "Admin PMB", IMPORT: "Import Excel", LAINNYA: "Lainnya" } as const;
const LABEL_VERIFIKASI = { MENUNGGU: "Menunggu", VALID: "Valid", TIDAK_VALID: "Tidak valid" } as const;
const LABEL_STATUS_BERKAS: Record<StatusVerifikasiPendaftar, string> = {
   BELUM_FINALISASI: "Belum finalisasi",
   PERLU_VERIFIKASI: "Perlu verifikasi",
   MENUNGGU_PERBAIKAN: "Menunggu perbaikan",
   TERVERIFIKASI: "Terverifikasi",
};

const kolomOrangTua = (sebutan: "Ayah" | "Ibu", relasi: "ayah_pendaftar" | "ibu_pendaftar"): Kolom[] => {
   const k = sebutan.toLowerCase();
   return [
      kolom(`${k}_nama`, `Nama ${sebutan}`, 30, [relasi], (b) => b[relasi]?.nama ?? ""),
      kolom(`${k}_nik`, `NIK ${sebutan}`, 20, [relasi], (b) => b[relasi]?.nik ?? ""),
      kolom(`${k}_tanggal_lahir`, `Tanggal Lahir ${sebutan}`, 18, [relasi], (b) => tanggalLaporan(b[relasi]?.tanggal_lahir)),
      kolom(`${k}_pendidikan`, `Pendidikan ${sebutan}`, 18, [relasi], (b) => b[relasi]?.jenjang_pend.nama ?? ""),
      kolom(`${k}_pekerjaan`, `Pekerjaan ${sebutan}`, 24, [relasi], (b) => b[relasi]?.pekerjaan.nama ?? ""),
      kolom(`${k}_penghasilan`, `Penghasilan ${sebutan}`, 28, [relasi], (b) => b[relasi]?.penghasilan.nama ?? ""),
      kolom(`${k}_kebutuhan_khusus`, `Kebutuhan Khusus ${sebutan}`, 24, [relasi], (b) => b[relasi]?.kebutuhan_khusus?.nama ?? ""),
   ];
};

const kolomTagihan = (jenis: "FORMULIR" | "DAFTAR_ULANG", awalan: string, sebutan: string): Kolom[] => {
   const cari = (b: Pick<BarisLaporan, "tagihan_pendaftar">) => b.tagihan_pendaftar.find((t) => t.jenis === jenis);
   return [
      kolom(`${awalan}_nomor`, `Nomor Tagihan ${sebutan}`, 24, ["tagihan_pendaftar"], (b) => cari(b)?.nomor_tagihan ?? ""),
      kolom(`${awalan}_nominal`, `Nominal Tagihan ${sebutan}`, 22, ["tagihan_pendaftar"], (b) => angka(cari(b)?.nominal)),
      kolom(`${awalan}_batas_bayar`, `Batas Bayar ${sebutan}`, 18, ["tagihan_pendaftar"], (b) => tanggalLaporan(cari(b)?.batas_bayar)),
      kolom(`${awalan}_lunas`, `Tanggal Lunas ${sebutan}`, 18, ["tagihan_pendaftar"], (b) => tanggalWib(cari(b)?.lunas_pada)),
   ];
};

/** Urutan kelompok dan kolom di sini adalah urutan di dialog dan di Excel. */
export const GRUP_KOLOM: { grup: string; kolom: Kolom[] }[] = [
   {
      grup: "Pendaftar",
      kolom: [
         kolom("kode_pendaftar", "Kode Pendaftar", 18, ["kode_pendaftar"], (b) => b.kode_pendaftar),
         kolom("nama", "Nama", 36, ["nama_mahasiswa"], (b) => b.nama_mahasiswa),
      ],
   },
   {
      grup: "Periode Pendaftaran",
      kolom: [
         kolom("periode", "Periode", 20, ["periode_pendaftaran"], (b) => b.periode_pendaftaran.periode.nama),
         kolom("jalur", "Jalur Pendaftaran", 24, ["periode_pendaftaran"], (b) => b.periode_pendaftaran.jalur_pendaftaran.nama),
         kolom("gelombang", "Gelombang", 18, ["periode_pendaftaran"], (b) => b.periode_pendaftaran.gelombang.nama),
         kolom("sistem_kuliah", "Sistem Kuliah", 18, ["periode_pendaftaran"], (b) => b.periode_pendaftaran.sistem_kuliah.nama),
         kolom("jenis_pendaftaran", "Jenis Pendaftaran", 22, ["periode_pendaftaran"], (b) => b.periode_pendaftaran.jalur_pendaftaran.jenis_pendaftaran.nama),
         kolom("jenis_program", "Jenis Program", 20, ["jenis_program_periode_pendaftaran"], (b) => b.jenis_program_periode_pendaftaran.jenis_program.nama),
      ],
   },
   {
      grup: "Program Studi",
      kolom: [
         kolom("pilihan_prodi", "Pilihan Program Studi", 60, ["pilihan_prodi_pendaftar"], (b) =>
            gabung(b.pilihan_prodi_pendaftar.map((p) => `${Number(p.pilihan_ke)}. ${namaProdi(p.program_studi)}`)),
         ),
         kolom("prodi_lulus", "Program Studi Lulus", 32, ["pilihan_prodi_pendaftar"], (b) => {
            const lulus = b.pilihan_prodi_pendaftar.find((p) => p.status_lulus === "DITERIMA");
            return lulus ? namaProdi(lulus.program_studi) : "";
         }),
      ],
   },
   {
      grup: "Biodata dan Identitas",
      kolom: [
         kolom("jenis_kelamin", "Jenis Kelamin", 14, ["jenis_kelamin"], (b) => (b.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan")),
         kolom("nik", "NIK", 20, ["nik"], (b) => b.nik),
         kolom("nisn", "NISN", 14, ["nisn"], (b) => b.nisn),
         kolom("nomor_kk", "Nomor KK", 20, ["nomor_kk"], (b) => b.nomor_kk),
         kolom("npwp", "NPWP", 20, ["npwp"], (b) => b.npwp ?? ""),
         kolom("tempat_lahir", "Tempat Lahir", 20, ["tempat_lahir"], (b) => b.tempat_lahir),
         kolom("tanggal_lahir", "Tanggal Lahir", 14, ["tanggal_lahir"], (b) => tanggalLaporan(b.tanggal_lahir)),
         kolom("agama", "Agama", 12, ["agama"], (b) => b.agama.nama ?? ""),
         kolom("kewarganegaraan", "Kewarganegaraan", 18, ["negara"], (b) => b.negara.nama ?? ""),
         kolom("suku", "Suku", 16, ["suku"], (b) => b.suku?.nama ?? ""),
         kolom("golongan_darah", "Golongan Darah", 15, ["golongan_darah"], (b) => (b.golongan_darah === "TIDAK_TAHU" ? "Tidak tahu" : (b.golongan_darah ?? ""))),
         kolom("tinggi_badan", "Tinggi Badan (cm)", 17, ["tinggi_badan"], (b) => angka(b.tinggi_badan)),
         kolom("berat_badan", "Berat Badan (kg)", 16, ["berat_badan"], (b) => angka(b.berat_badan)),
         kolom("jas_almamater", "Ukuran Jas Almamater", 20, ["jas_almamater"], (b) => b.jas_almamater.nama),
         kolom("kebutuhan_khusus", "Kebutuhan Khusus", 28, ["kebutuhan_khusus_pendaftar"], (b) =>
            gabung(b.kebutuhan_khusus_pendaftar.map((k) => k.kebutuhan_khusus.nama)),
         ),
         kolom("penerima_kps", "Penerima KPS", 14, ["penerima_kps"], (b) => yaTidak(b.penerima_kps)),
         kolom("nomor_kps", "Nomor KPS", 20, ["nomor_kps"], (b) => b.nomor_kps ?? ""),
      ],
   },
   {
      grup: "Kontak",
      kolom: [
         kolom("handphone", "Handphone", 16, ["handphone", "telepon"], (b) => b.handphone || b.telepon || ""),
         kolom("email", "Email", 30, ["email"], (b) => b.email),
         kolom("telepon", "Telepon", 16, ["telepon"], (b) => b.telepon ?? ""),
      ],
   },
   {
      grup: "Domisili",
      kolom: [
         kolom("alamat", "Alamat", 48, ["jalan", "dusun", "rt", "rw", "kelurahan"], (b) => alamatLaporan(b)),
         kolom("kecamatan", "Kecamatan", 22, ["wilayah"], (b) => b.wilayah.nama ?? ""),
         kolom("kabupaten", "Kabupaten/Kota", 24, ["wilayah"], (b) => b.wilayah.wilayah?.nama ?? ""),
         kolom("provinsi", "Provinsi", 24, ["wilayah"], (b) => b.wilayah.wilayah?.wilayah?.nama ?? ""),
         // Kode pos disimpan sebagai angka; nol di depan dikembalikan.
         kolom("kode_pos", "Kode Pos", 10, ["kode_pos"], (b) => String(b.kode_pos).padStart(5, "0")),
         kolom("jenis_tinggal", "Jenis Tinggal", 20, ["jenis_tinggal"], (b) => b.jenis_tinggal.nama ?? ""),
         kolom("alat_transportasi", "Alat Transportasi", 24, ["alat_transportasi"], (b) => b.alat_transportasi.nama ?? ""),
      ],
   },
   {
      grup: "Status Pendaftaran",
      kolom: [
         kolom("tanggal_daftar", "Tanggal Daftar", 14, ["tanggal_daftar"], (b) => tanggalLaporan(b.tanggal_daftar)),
         kolom("sumber", "Sumber Pendaftaran", 20, ["sumber"], (b) => LABEL_SUMBER[b.sumber]),
         kolom("akun", "Akun", 12, ["aktif"], (b) => (b.aktif === "IYA" ? "Aktif" : "Tidak aktif")),
         kolom("bayar_formulir", "Sudah Bayar Formulir", 20, ["status_bayar_formulir"], (b) => yaTidak(b.status_bayar_formulir)),
         kolom("finalisasi", "Sudah Finalisasi", 16, ["finalisasi_data"], (b) => yaTidak(b.finalisasi_data)),
         kolom("dihubungi", "Sudah Dihubungi", 16, ["sudah_dihubungi"], (b) => yaTidak(b.sudah_dihubungi)),
         kolom("status_berkas", "Status Berkas", 20, ["status_berkas"], (b) => LABEL_STATUS_BERKAS[b.status_berkas]),
      ],
   },
   {
      grup: "Daftar Ulang",
      kolom: [
         kolom("tanggal_daftar_ulang", "Tanggal Daftar Ulang", 20, ["daftar_ulang_pendaftar"], (b) => tanggalWib(b.daftar_ulang_pendaftar?.lunas_pada)),
         kolom("tanggal_konfirmasi", "Tanggal Konfirmasi Daftar Ulang", 30, ["daftar_ulang_pendaftar"], (b) =>
            tanggalWib(b.daftar_ulang_pendaftar?.dikonfirmasi_pada),
         ),
         kolom("nim", "NIM", 18, ["daftar_ulang_pendaftar"], (b) => b.daftar_ulang_pendaftar?.nim ?? ""),
         kolom("catatan_pembayaran", "Catatan Pembayaran Daftar Ulang", 32, ["daftar_ulang_pendaftar"], (b) => b.daftar_ulang_pendaftar?.catatan_pembayaran ?? ""),
         kolom("nim_batal", "NIM Dibatalkan", 18, ["pembatalan_nim_pendaftar"], (b) => b.pembatalan_nim_pendaftar?.nim ?? ""),
         kolom("tanggal_batal", "Tanggal Pembatalan NIM", 24, ["pembatalan_nim_pendaftar"], (b) => tanggalWib(b.pembatalan_nim_pendaftar?.dibatalkan_pada)),
         kolom("alasan_batal", "Alasan Pembatalan NIM", 32, ["pembatalan_nim_pendaftar"], (b) => b.pembatalan_nim_pendaftar?.alasan ?? ""),
      ],
   },
   {
      grup: "Pendidikan Asal",
      kolom: [
         kolom("asal_sekolah", "Asal Sekolah/PT", 36, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.sekolah?.nama ?? b.pendidikan_pendaftar?.all_pt?.nama ?? ""),
         kolom("jenis_institusi", "Jenis Institusi", 20, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.jenis_institusi.nama ?? ""),
         kolom("jenjang_asal", "Jenjang Asal", 14, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.jenjang_pend.nama ?? ""),
         kolom("jurusan_asal", "Jurusan/Prodi Asal", 26, ["pendidikan_pendaftar"], (b) =>
            b.pendidikan_pendaftar?.nama_jurusan || b.pendidikan_pendaftar?.all_prodi?.nama_program_studi || "",
         ),
         kolom("tahun_lulus", "Tahun Lulus", 12, ["pendidikan_pendaftar"], (b) => angka(b.pendidikan_pendaftar?.tahun_lulus)),
         kolom("nilai_un", "Nilai UN", 10, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.nilai_un ?? ""),
         kolom("nim_asal", "NIM Asal", 18, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.nim ?? ""),
         kolom("ipk_asal", "IPK Asal", 10, ["pendidikan_pendaftar"], (b) => angka(b.pendidikan_pendaftar?.ipk)),
         kolom("sks_asal", "SKS Asal", 10, ["pendidikan_pendaftar"], (b) => angka(b.pendidikan_pendaftar?.sks)),
         kolom("kecamatan_asal", "Kecamatan Sekolah/PT", 24, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.wilayah.nama ?? ""),
         kolom("kabupaten_asal", "Kabupaten/Kota Sekolah/PT", 26, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.wilayah.wilayah?.nama ?? ""),
         kolom("provinsi_asal", "Provinsi Sekolah/PT", 24, ["pendidikan_pendaftar"], (b) => b.pendidikan_pendaftar?.wilayah.wilayah?.wilayah?.nama ?? ""),
      ],
   },
   { grup: "Ayah", kolom: kolomOrangTua("Ayah", "ayah_pendaftar") },
   { grup: "Ibu", kolom: kolomOrangTua("Ibu", "ibu_pendaftar") },
   {
      grup: "Wali",
      kolom: [
         kolom("wali_nama", "Nama Wali", 30, ["wali"], (b) => b.wali?.nama ?? ""),
         kolom("wali_tanggal_lahir", "Tanggal Lahir Wali", 18, ["wali"], (b) => tanggalLaporan(b.wali?.tanggal_lahir)),
         kolom("wali_pendidikan", "Pendidikan Wali", 18, ["wali"], (b) => b.wali?.jenjang_pend?.nama ?? ""),
         kolom("wali_pekerjaan", "Pekerjaan Wali", 24, ["wali"], (b) => b.wali?.pekerjaan?.nama ?? ""),
         kolom("wali_penghasilan", "Penghasilan Wali", 28, ["wali"], (b) => b.wali?.penghasilan?.nama ?? ""),
      ],
   },
   {
      grup: "Seleksi dan Berkas",
      kolom: [
         kolom("nilai_seleksi", "Nilai Seleksi", 40, ["nilai_seleksi_pendaftar"], (b) =>
            gabung(
               b.nilai_seleksi_pendaftar.map(
                  (n) =>
                     `${n.jadwal_seleksi_pendaftaran.seleksi_pendaftaran.jenis_seleksi.nama}: ${n.hadir === "TIDAK" ? "tidak hadir" : angka(n.nilai) || "belum dinilai"}`,
               ),
            ),
         ),
         kolom("ruang_seleksi", "Ruang Seleksi", 40, ["peserta_ruang_seleksi"], (b) =>
            gabung(
               b.peserta_ruang_seleksi.map(
                  ({ ruang_jadwal_seleksi: r }) =>
                     `${r.jadwal_seleksi_pendaftaran.seleksi_pendaftaran.jenis_seleksi.nama}: ${r.ruang_kuliah.nama || r.ruang_kuliah.kode}`,
               ),
            ),
         ),
         kolom("berkas", "Berkas Persyaratan", 60, ["berkas_pendaftar"], (b) =>
            gabung(b.berkas_pendaftar.map((x) => `${x.syarat_pendaftaran.syarat_seleksi.nama}: ${LABEL_VERIFIKASI[x.status_verifikasi]}`)),
         ),
         kolom("verifikasi_foto", "Verifikasi Pas Foto", 20, ["status_verifikasi_foto"], (b) =>
            b.status_verifikasi_foto ? LABEL_VERIFIKASI[b.status_verifikasi_foto] : "Belum ada",
         ),
         kolom("nomor_ujian_nasional", "Nomor Ujian Jalur Nasional", 26, ["peserta_lulus_nasional"], (b) => b.peserta_lulus_nasional?.nomor_ujian ?? ""),
      ],
   },
   {
      grup: "Tagihan",
      kolom: [...kolomTagihan("FORMULIR", "tagihan_formulir", "Formulir"), ...kolomTagihan("DAFTAR_ULANG", "tagihan_daftar_ulang", "Daftar Ulang")],
   },
];

const SEMUA_KOLOM = GRUP_KOLOM.flatMap((g) => g.kolom);

/** Kolom bawaan; sama dengan kolom tabel di halaman, tanpa foto. */
export const KOLOM_BAWAAN: readonly string[] = [
   "kode_pendaftar",
   "nama",
   "periode",
   "jalur",
   "gelombang",
   "sistem_kuliah",
   "pilihan_prodi",
   "prodi_lulus",
   "jenis_kelamin",
   "nik",
   "nisn",
   "handphone",
   "email",
   "alamat",
   "kecamatan",
   "kabupaten",
   "provinsi",
   "tanggal_daftar",
   "tanggal_daftar_ulang",
];

/** Kolom terpilih dalam urutan katalog; `null` bila ada kunci yang tidak dikenal. Kosong = kolom bawaan. */
export const pilihKolom = (kunci: string[]): Kolom[] | null => {
   const dipilih = new Set(kunci.length ? kunci : KOLOM_BAWAAN);
   const hasil = SEMUA_KOLOM.filter((k) => dipilih.has(k.kunci));
   return hasil.length === dipilih.size ? hasil : null;
};

/** Potongan `select` yang dibutuhkan kolom terpilih saja. */
export const selectUntuk = (kolomDipilih: Kolom[]): Prisma.pendaftarSelect => {
   const butuh = new Set<string>(kolomDipilih.flatMap((k) => k.butuh));
   return Object.fromEntries(Object.entries(selectLaporan).filter(([kunci]) => butuh.has(kunci)));
};
