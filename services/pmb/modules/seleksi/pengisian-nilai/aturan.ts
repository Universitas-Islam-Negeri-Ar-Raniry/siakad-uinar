/** Aturan murni progres pengisian nilai per jadwal seleksi. */

export const STATUS_PENGISIAN = ["BELUM_LENGKAP", "LENGKAP", "TANPA_PESERTA", "TERKUNCI"] as const;
export type StatusPengisian = (typeof STATUS_PENGISIAN)[number];

export const LABEL_STATUS_PENGISIAN: Record<StatusPengisian, string> = {
   BELUM_LENGKAP: "Belum lengkap",
   LENGKAP: "Lengkap",
   TANPA_PESERTA: "Tanpa peserta",
   TERKUNCI: "Terkunci",
};

/** `nilai_terisi` = baris hadir dengan nilai terisi; peserta tanpa baris nilai dianggap hadir. */
export type HitunganJadwal = { bernilai: boolean; terkunci: boolean; peserta: number; tidak_hadir: number; nilai_terisi: number };
export type Progres = { peserta: number; dinilai: number; tidak_hadir: number; belum_diisi: number; persen: number; status: StatusPengisian };

export type FilterPengisian = {
   id_periode_pendaftaran?: string;
   id_jenis_program_periode_pendaftaran?: string;
   id_jenis_seleksi?: string;
   status?: StatusPengisian;
   search?: string;
};
export type QueryPengisian = { [K in keyof FilterPengisian]?: string };

export type RingkasanPengisian = { jadwal: number; belum_lengkap: number; lengkap: number; tanpa_peserta: number; terkunci: number };

/** TTL cache daftar dan ringkasan (detik). Perubahan status verifikasi tidak menghapus cache ini. */
export const TTL_PENGISIAN = 60;

/** Ikut dihapus lewat `POLA_CACHE_KELULUSAN` (simpan/impor nilai, penetapan kelulusan). */
export const POLA_CACHE_PENGISIAN = "GET:/seleksi/pengisian-nilai*";

/**
 * Rumus sama dengan ringkasan `getNilaiService`. Tahapan kehadiran saja: peserta hadir dianggap terisi.
 * Status: terkunci, lalu tanpa peserta, lalu belum lengkap, selain itu lengkap.
 */
export const hitungProgres = (h: HitunganJadwal): Progres => {
   const dinilai = h.bernilai ? h.nilai_terisi : h.peserta - h.tidak_hadir;
   const belum_diisi = h.peserta - dinilai - h.tidak_hadir;
   const persen = h.peserta ? Math.round(((dinilai + h.tidak_hadir) / h.peserta) * 100) : 0;
   let status: StatusPengisian = "LENGKAP";
   if (h.terkunci) status = "TERKUNCI";
   else if (h.peserta === 0) status = "TANPA_PESERTA";
   else if (belum_diisi > 0) status = "BELUM_LENGKAP";
   return { peserta: h.peserta, dinilai, tidak_hadir: h.tidak_hadir, belum_diisi, persen, status };
};

const adalahStatus = (s: string): s is StatusPengisian => (STATUS_PENGISIAN as readonly string[]).includes(s);

/** Query string mengirim "" saat filter belum dipilih. */
export const filterDariQuery = (q: QueryPengisian): FilterPengisian => {
   const search = q.search?.trim();
   return {
      ...(q.id_periode_pendaftaran ? { id_periode_pendaftaran: q.id_periode_pendaftaran } : {}),
      ...(q.id_jenis_program_periode_pendaftaran ? { id_jenis_program_periode_pendaftaran: q.id_jenis_program_periode_pendaftaran } : {}),
      ...(q.id_jenis_seleksi ? { id_jenis_seleksi: q.id_jenis_seleksi } : {}),
      ...(q.status && adalahStatus(q.status) ? { status: q.status } : {}),
      ...(search ? { search } : {}),
   };
};

/** Status dihitung di memori, jadi disaring dulu sebelum dipotong per halaman. */
export const saringDanPotong = <T extends { progres: Progres }>(rows: T[], status: StatusPengisian | undefined, halaman: { take: number; skip: number }) => {
   const tersaring = status ? rows.filter((r) => r.progres.status === status) : rows;
   return { data: tersaring.slice(halaman.skip, halaman.skip + halaman.take), total: tersaring.length };
};

export const ringkasPengisian = (status: StatusPengisian[]): RingkasanPengisian => {
   const jumlah = (s: StatusPengisian) => status.filter((x) => x === s).length;
   return { jadwal: status.length, belum_lengkap: jumlah("BELUM_LENGKAP"), lengkap: jumlah("LENGKAP"), tanpa_peserta: jumlah("TANPA_PESERTA"), terkunci: jumlah("TERKUNCI") };
};
