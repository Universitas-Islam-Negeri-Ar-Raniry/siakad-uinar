export type ProdiKelulusan = { id_program_studi: string; nama: string; kuota: number | null; diterima: number };

export type UsulanKelulusan = {
   id_pendaftar: string;
   kode: string;
   nama: string;
   nilai_akhir: number | null;
   peringkat: number | null;
   id_program_studi: string | null;
   alasan: string | null;
   pilihan: { pilihan_ke: number; id_program_studi: string; nama: string }[];
   keputusan_tersimpan: string | null;
   cadangan: boolean;
   rekomendasi: string | null;
};

export type DataKelulusan = {
   jenis_program: string;
   ditetapkan: { pada: string; oleh: string | null } | null;
   terkunci: boolean;
   tanggal_pengumuman: string | null;
   bobot_total: number;
   belum_termasuk_penetapan: number;
   nilai_berubah_sesudah_penetapan: number;
   prodi: ProdiKelulusan[];
   usulan: UsulanKelulusan[];
};

export type Keputusan = { id_program_studi: string | null; cadangan: boolean };

/** Keputusan awal: hasil tersimpan bila sudah ditetapkan, selain itu rekomendasi panitia lalu usulan sistem. */
export const keputusanAwal = (data: DataKelulusan, u: UsulanKelulusan, pakaiUsulan: boolean): Keputusan =>
   data.ditetapkan && !pakaiUsulan ? { id_program_studi: u.keputusan_tersimpan, cadangan: u.cadangan } : { id_program_studi: u.rekomendasi ?? u.id_program_studi, cadangan: false };

/** Prodi yang keputusannya melebihi kuota (rekomendasi panitia tidak dibatasi kuota). */
export const prodiMelebihiKuota = (prodi: ProdiKelulusan[], terima: Map<string, number>): string[] =>
   prodi.filter((p) => p.kuota !== null && (terima.get(p.id_program_studi) ?? 0) > p.kuota).map((p) => p.nama);
