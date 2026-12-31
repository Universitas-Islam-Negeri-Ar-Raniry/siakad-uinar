import { kunciNama } from "./kelulusan";

export type SevimaTugasAkhir = {
   id_tugas_akhir: string | number;
   nim: string;
   id_jenis_tugas_akhir: string | null;
   judul: string | null;
   judul_en: string | null;
   topik: string | null;
   topik_en: string | null;
   tanggal_pengajuan: string | null;
   tanggal_mulai: string | null;
   tanggal_selesai: string | null;
   abstrak: string | null;
   dosen_pembimbing: string | null;
   tanggal_sk: string | null;
   no_sk: string | null;
   id_periode_selesai: string | null;
   id_status: string | null;
   nama_tahap: string | null;
};

export type SevimaUjianTugasAkhir = {
   id_tugas_akhir: string | number;
   tanggal_ujian: string | null;
   waktu_mulai_ujian: string | null;
   waktu_selesai_ujian: string | null;
   tahap: string | null;
   is_ujian_mengulang: string | null;
   is_daring: string | null;
   url_daring: string | null;
   id_ruang: string | null;
   dosen_penguji: string | null;
};

export type DosenTa = { ke: number; nip: string | null; nama: string };

export type UjianTa = {
   tanggal: Date | null;
   jam_mulai: string;
   jam_selesai: string;
   tahap: string | null;
   mengulang: boolean;
   daring: boolean;
   url: string | null;
   kode_ruang: string;
   penguji: DosenTa[];
};

export type TugasAkhir = {
   nim: string;
   id_jenis: number;
   judul: string;
   judul_en: string | null;
   topik: string;
   topik_en: string | null;
   tanggal_pengajuan: Date;
   tanggal_mulai: Date;
   tanggal_selesai: Date | null;
   abstrak: string | null;
   tanggal_sk: Date | null;
   nomor_sk: string | null;
   id_periode_selesai: number | null;
   aktif: boolean;
   tahap: string;
   pembimbing: DosenTa[];
   ujian: UjianTa[];
};

/** Jenis TA Sevima ke `jenis_aktivitas_mahasiswa` PDDikti. */
const JENIS: Record<string, number> = { S: 22, T: 2, I: 3, D: 4 };

const TOPIK_KOSONG = "-";
export const TAHAP_SIDANG = "Sidang Skripsi";
const TAHAP_AWAL = "Pengerjaan Skripsi";
const TAHAP_AKHIR = "Lulus Skripsi";

const URUTAN_TAHAP = [
   "Pelaksanaan Skripsi",
   TAHAP_AWAL,
   "Seminar Hasil",
   "Ujian Skripsi",
   TAHAP_SIDANG,
   "Revisi Skripsi",
   TAHAP_AKHIR,
   "Lulus Tesis",
   "Lulus Disertasi",
].map(kunciNama);

export const urutanTahap = (nama: string) => {
   const posisi = URUTAN_TAHAP.indexOf(kunciNama(nama));
   return (posisi === -1 ? URUTAN_TAHAP.length : posisi) + 1;
};

export const tahapUjian = (nama: string | null) => /sidang|ujian|seminar/i.test(nama ?? "");

const isi = (nilai: string | number | null | undefined) => String(nilai ?? "").trim() || null;

const tanggal = (nilai: string | null) => {
   const hasil = new Date(isi(nilai)?.slice(0, 10) ?? "");
   return Number.isNaN(hasil.getTime()) ? null : hasil;
};

/** Memecah "1. NIP - Nama | 2. NIP - Nama". */
export const pecahDosen = (daftar: string | null): DosenTa[] =>
   (daftar ?? "").split(" | ").flatMap((bagian, index) => {
      const [, nomor, sisa] = /^\s*(?:(\d{1,2})\.\s)?(.*)$/s.exec(bagian) as RegExpExecArray;
      const [, nip, nama] = /^\s*(\S*)\s*-\s+(.+)$/s.exec(sisa) ?? [null, "", sisa];
      return isi(nama) ? [{ ke: Number(nomor) || index + 1, nip: isi(nip), nama: nama.trim() }] : [];
   });

const petakanUjian = (data: SevimaUjianTugasAkhir[]) => {
   const perTugasAkhir = new Map<string, UjianTa[]>();
   for (const item of data) {
      // Ruang wajib di SIAKAD, dan penguji harus terikat ke jadwal sidang.
      const kode_ruang = isi(item.id_ruang);
      if (!kode_ruang) continue;

      const kunci = String(item.id_tugas_akhir);
      const penguji = new Map(pecahDosen(item.dosen_penguji).map((dosen) => [dosen.nip ?? dosen.nama, dosen]));
      perTugasAkhir.set(kunci, [
         ...(perTugasAkhir.get(kunci) ?? []),
         {
            tanggal: tanggal(item.tanggal_ujian),
            jam_mulai: isi(item.waktu_mulai_ujian)?.slice(0, 5) ?? "",
            jam_selesai: isi(item.waktu_selesai_ujian)?.slice(0, 5) ?? "",
            tahap: isi(item.tahap),
            mengulang: item.is_ujian_mengulang === "1",
            daring: item.is_daring === "1",
            url: isi(item.url_daring),
            kode_ruang,
            penguji: [...penguji.values()],
         },
      ]);
   }

   return perTugasAkhir;
};

/** SIAKAD hanya menyimpan satu TA per mahasiswa di sini: yang selesai diutamakan, lalu yang paling baru dimulai. */
const lebihBaik = (a: TugasAkhir, b: TugasAkhir) => (a.aktif === b.aktif ? a.tanggal_mulai > b.tanggal_mulai : b.aktif);

export const petakanTugasAkhir = (data: SevimaTugasAkhir[], ujian: SevimaUjianTugasAkhir[]) => {
   const ujianPer = petakanUjian(ujian);
   const perNim = new Map<string, TugasAkhir>();
   let tidakLengkap = 0;
   let ganda = 0;

   for (const item of data) {
      const nim = isi(item.nim);
      const judul = isi(item.judul);
      const tanggal_pengajuan = tanggal(item.tanggal_pengajuan);
      const tanggal_mulai = tanggal(item.tanggal_mulai);
      const id_jenis = JENIS[item.id_jenis_tugas_akhir ?? ""];
      if (!nim || !judul || !tanggal_pengajuan || !tanggal_mulai || !id_jenis) {
         tidakLengkap++;
         continue;
      }

      const aktif = item.id_status !== "S";
      const ini: TugasAkhir = {
         nim,
         id_jenis,
         judul,
         judul_en: isi(item.judul_en),
         topik: isi(item.topik) ?? TOPIK_KOSONG,
         topik_en: isi(item.topik_en),
         tanggal_pengajuan,
         tanggal_mulai,
         tanggal_selesai: tanggal(item.tanggal_selesai),
         abstrak: isi(item.abstrak),
         tanggal_sk: tanggal(item.tanggal_sk),
         nomor_sk: isi(item.no_sk),
         // Sevima mengisi periode selesai juga untuk TA yang masih berjalan.
         id_periode_selesai: aktif ? null : Number(item.id_periode_selesai) || null,
         aktif,
         tahap: isi(item.nama_tahap) ?? (aktif ? TAHAP_AWAL : TAHAP_AKHIR),
         pembimbing: pecahDosen(item.dosen_pembimbing),
         ujian: ujianPer.get(String(item.id_tugas_akhir)) ?? [],
      };

      const ada = perNim.get(nim);
      if (ada) ganda++;
      if (!ada || lebihBaik(ini, ada)) perNim.set(nim, ini);
   }

   return { tugasAkhir: [...perNim.values()], tidakLengkap, ganda };
};
