/** Satu baris endpoint `kelas` Sevima, digabung dengan `id` barisnya. */
export type SevimaKelas = {
   id: number | string;
   id_periode: string;
   id_kurikulum: string;
   kode_mata_kuliah: string;
   id_program_studi: string;
   nama_kelas: string;
   sistem_kuliah: string;
   daya_tampung: string;
   tanggal_mulai: string | null;
   tanggal_selesai: string | null;
   is_mbkm: string;
   is_deleted: string;
   relation?: {
      "dosen-pengajar"?: { nip: string | null; nama: string | null }[] | null;
      peserta?: { id_program_studi: string }[] | null;
   } | null;
};

export type MatakuliahKurikulum = {
   id_program_studi: string;
   id_matakuliah: string;
   id_kurikulum_prodi: string;
   id_tahun_kurikulum: string;
};

export type ReferensiKelas = {
   matakuliah: Map<string, MatakuliahKurikulum>;
   prodi: Map<string, string>;
   sistemKuliah: Map<string, string>;
   id_metode_pembelajaran: string;
};

export type KelasBaru = {
   kelas: MatakuliahKurikulum & {
      id_sevima: string;
      id_periode: number;
      nama: string;
      id_sistem_kuliah: string;
      kapasitas: number;
      tanggal_mulai?: Date;
      tanggal_selesai?: Date;
      is_mbkm: "IYA" | "TIDAK";
   };
   dosen: { nip: string; nama: string | null }[];
   /** Hanya prodi mahasiswa pesertanya; prodi pemilik kelas tidak ikut bila tidak ada mahasiswanya. */
   id_prodi_sebaran: string[];
};

export const kunciMatakuliah = (kodeProdi: string, tahun: number, kodeMatakuliah: string) => `${kodeProdi}:${tahun}:${kodeMatakuliah}`;

const tanggal = (nilai: string | null) => (nilai ? new Date(nilai) : undefined);

/** Memetakan kelas Sevima. Kelas yang mata kuliah atau sistem kuliahnya belum ada di SIAKAD dilewati dan disebut. */
export const petakanKelas = (data: SevimaKelas[], referensi: ReferensiKelas) => {
   const baru: KelasBaru[] = [];
   const tidakDikenal = new Set<string>();

   for (const item of data) {
      if (item.is_deleted === "1") continue;

      const matakuliah = referensi.matakuliah.get(
         kunciMatakuliah(item.id_program_studi, Number(item.id_kurikulum), item.kode_mata_kuliah.trim()),
      );
      const id_sistem_kuliah = referensi.sistemKuliah.get(item.sistem_kuliah);
      if (!matakuliah)
         tidakDikenal.add(`mata kuliah ${item.kode_mata_kuliah} kurikulum ${item.id_kurikulum} prodi ${item.id_program_studi}`);
      if (!id_sistem_kuliah) tidakDikenal.add(`sistem kuliah ${item.sistem_kuliah || "kosong"}`);
      if (!matakuliah || !id_sistem_kuliah) continue;

      const dosen = new Map<string, string | null>();
      for (const { nip, nama } of item.relation?.["dosen-pengajar"] ?? []) {
         if (nip) dosen.set(nip, nama);
      }

      const sebaran = new Set<string>();
      for (const { id_program_studi } of item.relation?.peserta ?? []) {
         const idProdi = referensi.prodi.get(id_program_studi);
         if (idProdi) sebaran.add(idProdi);
         else tidakDikenal.add(`prodi ${id_program_studi}`);
      }

      baru.push({
         kelas: {
            ...matakuliah,
            id_sevima: String(item.id),
            id_periode: Number(item.id_periode),
            nama: item.nama_kelas,
            id_sistem_kuliah,
            kapasitas: Number(item.daya_tampung) || 0,
            tanggal_mulai: tanggal(item.tanggal_mulai),
            tanggal_selesai: tanggal(item.tanggal_selesai),
            is_mbkm: item.is_mbkm === "1" ? "IYA" : "TIDAK",
         },
         dosen: [...dosen].map(([nip, nama]) => ({ nip, nama })),
         id_prodi_sebaran: [...sebaran],
      });
   }

   return { baru, tidakDikenal: [...tidakDikenal] };
};
