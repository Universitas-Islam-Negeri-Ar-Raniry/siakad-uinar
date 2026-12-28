import type { iya_tidak, jenis_golongan_darah, JenisKelamin, Prisma } from "../../../../../generated/prisma/client";

export type StatusGenerate = "BELUM_DAFTAR_ULANG" | "MENUNGGU_PEMBAYARAN" | "SIAP" | "SUDAH";

export const STATUS_GENERATE: StatusGenerate[] = ["BELUM_DAFTAR_ULANG", "MENUNGGU_PEMBAYARAN", "SIAP", "SUDAH"];

/** Universitas Islam Negeri Ar-Raniry; sama dengan nilai di portal mahasiswa SIAKAD akademik. */
export const ID_PERGURUAN_TINGGI = "395e7c45-e1ce-488c-a18c-002b72a84071";

/** Generate mengubah daftar halaman ini dan daftar mahasiswa SIAKAD akademik (Redis sama). */
export const POLA_CACHE_GENERATE = ["GET:/kelulusan/generate-mahasiswa*", "GET:/portal/mahasiswa*"] as const;

/** Opsi form memuat kurikulum milik SIAKAD akademik yang tidak menghapus cache PMB, jadi disimpan singkat (detik). */
export const TTL_FORM_OPTIONS = 60;

export type PilihanBiodata = { aksi: "LAMA"; id: string } | { aksi: "BARU" } | { aksi: "GAGAL"; pesan: string };

/**
 * Biodata lama dipakai bila NIK sudah ada. Biodata baru ditolak bila NISN-nya sudah dipakai mahasiswa lain (NIK berbeda),
 * karena SIAKAD akademik menolak menyimpan mahasiswa dengan NISN ganda. `nisnDipakaiNim`: null bila NISN bebas,
 * NIM terakhir pemakainya, atau "" bila pemakainya belum punya riwayat.
 */
export const pilihBiodata = (p: { idLama: string | null; nisnDipakaiNim: string | null }): PilihanBiodata => {
   if (p.idLama !== null) return { aksi: "LAMA", id: p.idLama };
   if (p.nisnDipakaiNim === null) return { aksi: "BARU" };
   return {
      aksi: "GAGAL",
      pesan: `NISN sudah dipakai mahasiswa lain (NIM ${p.nisnDipakaiNim || "-"}) dengan NIK berbeda. Periksa NIK/NISN pendaftar.`,
   };
};

export const statusGenerate = (r: {
   daftar_ulang: { lunas_pada: Date | string | null; nim: string | null } | null;
   sudah_mahasiswa: boolean;
}): StatusGenerate => {
   if (r.sudah_mahasiswa) return "SUDAH";
   if (!r.daftar_ulang) return "BELUM_DAFTAR_ULANG";
   if (!r.daftar_ulang.lunas_pada || !r.daftar_ulang.nim) return "MENUNGGU_PEMBAYARAN";
   return "SIAP";
};

/** Periode dan prodi opsional untuk daftar; generate tetap wajib keduanya. */
export type FilterGenerate = { id_periode_pendaftaran?: string; id_program_studi?: string; search?: string; status?: StatusGenerate | "" };

/** Query string mengirim "" saat filter belum dipilih. */
export const cakupanDariQuery = (q: {
   id_periode_pendaftaran?: string;
   id_program_studi?: string;
}): Pick<FilterGenerate, "id_periode_pendaftaran" | "id_program_studi"> => ({
   ...(q.id_periode_pendaftaran ? { id_periode_pendaftaran: q.id_periode_pendaftaran } : {}),
   ...(q.id_program_studi ? { id_program_studi: q.id_program_studi } : {}),
});

export type Ringkasan = { diterima: number; belum_daftar_ulang: number; menunggu_pembayaran: number; siap: number; sudah: number };

/** `lunas_ber_nim` mencakup yang sudah jadi mahasiswa; siap = sisanya. */
export const ringkasanDariHitungan = (h: Omit<Ringkasan, "siap"> & { lunas_ber_nim: number }): Ringkasan => ({
   diterima: h.diterima,
   belum_daftar_ulang: h.belum_daftar_ulang,
   menunggu_pembayaran: h.menunggu_pembayaran,
   siap: Math.max(0, h.lunas_ber_nim - h.sudah),
   sudah: h.sudah,
});

/**
 * Pendaftar aktif yang diterima (di prodi/periode bila dipilih). `nimTerdaftar` = NIM daftar ulang cakupan ini yang sudah ada
 * di `riwayat_pendidikan` (tidak ada relasi Prisma, jadi status SIAP/SUDAH difilter lewat daftar NIM).
 */
export const bangunWhereGenerate = (f: FilterGenerate, nimTerdaftar: string[]): Prisma.pendaftarWhereInput => {
   const where: Prisma.pendaftarWhereInput = {
      ...(f.id_periode_pendaftaran ? { id_periode_pendaftaran: f.id_periode_pendaftaran } : {}),
      aktif: "IYA",
      // NIM yang dibatalkan tidak pernah di-generate, walau pendaftarnya aktif lagi.
      pembatalan_nim_pendaftar: null,
      pilihan_prodi_pendaftar: {
         some: { ...(f.id_program_studi ? { id_program_studi: f.id_program_studi } : {}), status_lulus: "DITERIMA" },
      },
   };

   const search = f.search?.trim();
   if (search) {
      where.OR = [
         { nama_mahasiswa: { contains: search, mode: "insensitive" } },
         { kode_pendaftar: { contains: search, mode: "insensitive" } },
         { nik: { contains: search, mode: "insensitive" } },
         { daftar_ulang_pendaftar: { nim: { contains: search } } },
      ];
   }

   if (f.status === "BELUM_DAFTAR_ULANG") where.daftar_ulang_pendaftar = null;
   else if (f.status === "MENUNGGU_PEMBAYARAN") where.daftar_ulang_pendaftar = { OR: [{ lunas_pada: null }, { nim: null }] };
   else if (f.status === "SIAP") where.daftar_ulang_pendaftar = { lunas_pada: { not: null }, nim: { not: null, notIn: nimTerdaftar } };
   else if (f.status === "SUDAH") where.daftar_ulang_pendaftar = { nim: { in: nimTerdaftar } };

   return where;
};

export const URUTAN_GENERATE: Prisma.pendaftarOrderByWithRelationInput[] = [{ nama_mahasiswa: "asc" }, { id: "asc" }];

export const PESAN_DI_LUAR_CAKUPAN = "Pendaftar tidak termasuk penerimaan program studi pada periode ini.";
export const PESAN_BELUM_LUNAS = "Daftar ulang belum lunas atau NIM belum terbit.";

type Target = { id: string; kode: string };

/** Pisahkan permintaan generate menjadi yang diproses, yang sudah jadi mahasiswa, dan yang ditolak beserta alasannya. */
export const pilahTargetGenerate = (
   diminta: string[] | undefined,
   baris: { id: string; kode: string; status: StatusGenerate }[],
): { proses: Target[]; sudah: number; gagal: { kode: string; pesan: string }[] } => {
   if (!diminta) return { proses: baris.filter((b) => b.status === "SIAP").map(({ id, kode }) => ({ id, kode })), sudah: 0, gagal: [] };

   const byId = new Map(baris.map((b) => [b.id, b]));
   const proses: Target[] = [];
   const gagal: { kode: string; pesan: string }[] = [];
   let sudah = 0;

   for (const id of new Set(diminta)) {
      const b = byId.get(id);
      if (!b) gagal.push({ kode: id, pesan: PESAN_DI_LUAR_CAKUPAN });
      else if (b.status === "SIAP") proses.push({ id: b.id, kode: b.kode });
      else if (b.status === "SUDAH") sudah++;
      else if (b.status === "MENUNGGU_PEMBAYARAN") gagal.push({ kode: b.kode, pesan: PESAN_BELUM_LUNAS });
      else gagal.push({ kode: b.kode, pesan: "Belum melakukan daftar ulang." });
   }

   return { proses, sudah, gagal };
};

export type SumberBiodata = {
   nama_mahasiswa: string;
   jenis_kelamin: JenisKelamin;
   tempat_lahir: string;
   tanggal_lahir: Date;
   id_agama: number;
   nik: string;
   nisn: string;
   npwp: string | null;
   id_negara: string;
   jalan: string;
   dusun: string;
   rt: string | null;
   rw: string | null;
   kelurahan: string | null;
   kode_pos: number;
   id_wilayah: string;
   id_jenis_tinggal: number;
   id_alat_transportasi: number;
   telepon: string | null;
   handphone: string | null;
   email: string;
   penerima_kps: iya_tidak | null;
   nomor_kps: string | null;
   id_suku: string | null;
   berat_badan: number | null;
   tinggi_badan: number | null;
   golongan_darah: jenis_golongan_darah | null;
   nomor_kk: string;
   id_jas_almamater: number;
   kebutuhan_khusus_pendaftar: { id_kebutuhan_khusus: number }[];
};

export const petaBiodataMahasiswa = (p: SumberBiodata, user: string, now: Date): Prisma.mahasiswaUncheckedCreateInput => {
   const { kebutuhan_khusus_pendaftar, ...biodata } = p;
   const kebutuhan = kebutuhan_khusus_pendaftar.map((k) => k.id_kebutuhan_khusus);
   return {
      ...biodata,
      id_kebutuhan_khusus: kebutuhan.length ? Math.min(...kebutuhan) : null,
      create_at: now,
      user_modified: user,
   };
};

export type SumberRiwayat = {
   id_mahasiswa: string;
   nim: string;
   id_prodi: string;
   id_tahun_kurikulum: string;
   id_kurikulum_prodi: string;
   tanggal_daftar: Date;
   periode: {
      id_periode: number;
      id_sistem_kuliah: string;
      id_jalur_pendaftaran: number;
      jalur: { id_jalur_masuk: number; id_jenis_pendaftaran: number };
   };
   biaya_daftar_ulang: number | null;
   asal: { id_all_pt: string | null; id_all_prodi: string | null } | null;
};

export const petaRiwayatPendidikan = (s: SumberRiwayat, user: string, now: Date): Prisma.riwayat_pendidikanUncheckedCreateInput => ({
   id_mahasiswa: s.id_mahasiswa,
   nim: s.nim,
   id_prodi: s.id_prodi,
   id_periode_masuk: s.periode.id_periode,
   // id_periode = tahun + semester (20261), angkatan = tahunnya saja
   angkatan: Number(String(s.periode.id_periode).slice(0, -1)),
   tanggal_daftar: s.tanggal_daftar,
   id_perguruan_tinggi: ID_PERGURUAN_TINGGI,
   id_status_mahasiswa: "A",
   id_pembiayaan: 1,
   biaya_masuk: s.biaya_daftar_ulang ?? 0,
   id_jalur_pendaftaran: s.periode.id_jalur_pendaftaran,
   id_jalur_masuk: s.periode.jalur.id_jalur_masuk,
   id_jenis_pendaftaran: s.periode.jalur.id_jenis_pendaftaran,
   id_sistem_kuliah: s.periode.id_sistem_kuliah,
   id_tahun_kurikulum: s.id_tahun_kurikulum,
   id_kurikulum_prodi: s.id_kurikulum_prodi,
   id_perguruan_tinggi_asal: s.asal?.id_all_pt ?? null,
   id_prodi_asal: s.asal?.id_all_prodi ?? null,
   id_bidang_minat: null,
   sks_diakui: null,
   id_registrasi_mahasiswa: null,
   create_at: now,
   user_modified: user,
});

export type HasilGenerate =
   { status: "DIBUAT"; nim: string; biodata: "BARU" | "LAMA" } | { status: "SUDAH" } | { status: "GAGAL"; pesan: string };

/**
 * Proses generate berurutan; galat satu pendaftar dicatat tanpa menghentikan yang lain. P2002 (NIM sudah ada di
 * riwayat_pendidikan karena proses lain) dihitung sudah.
 */
export const prosesGenerateMassal = async (
   daftar: Target[],
   proses: (id: string) => Promise<HasilGenerate>,
): Promise<{
   dibuat: { kode: string; nim: string; biodata: "BARU" | "LAMA" }[];
   sudah: number;
   gagal: { kode: string; pesan: string }[];
}> => {
   const dibuat: { kode: string; nim: string; biodata: "BARU" | "LAMA" }[] = [];
   const gagal: { kode: string; pesan: string }[] = [];
   let sudah = 0;
   for (const { id, kode } of daftar) {
      try {
         const h = await proses(id);
         if (h.status === "DIBUAT") dibuat.push({ kode, nim: h.nim, biodata: h.biodata });
         else if (h.status === "SUDAH") sudah++;
         else gagal.push({ kode, pesan: h.pesan });
      } catch (error) {
         if ((error as { code?: string } | null)?.code === "P2002") sudah++;
         else gagal.push({ kode, pesan: "Gagal diproses. Coba generate lagi." });
      }
   }
   return { dibuat, sudah, gagal };
};
